import pool from "../config/database.js";

// =====================================================
// HELPERS
// =====================================================

function normalizeAmount(value) {
    const amount = String(value ?? "").trim();

    if (!/^\d+(\.\d{1,2})?$/.test(amount)) {
        return null;
    }

    const [whole, decimal = ""] = amount.split(".");
    return Number(whole) * 100 + Number(decimal.padEnd(2, "0"));
}

function formatMoney(cents) {
    return (cents / 100).toFixed(2);
}

function parseMpesaDate(value) {
    const date = String(value ?? "").trim();

    if (!/^\d{14}$/.test(date)) {
        return null;
    }

    const year = date.slice(0, 4);
    const month = date.slice(4, 6);
    const day = date.slice(6, 8);
    const hour = date.slice(8, 10);
    const minute = date.slice(10, 12);
    const second = date.slice(12, 14);

    const parsed = new Date(
        `${year}-${month}-${day}T${hour}:${minute}:${second}`
    );

    if (Number.isNaN(parsed.getTime())) {
        return null;
    }

    return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}

function callbackResponse(res, code, description) {
    return res.status(200).json({
        ResultCode: code,
        ResultDesc: description
    });
}

function getPayload(req) {
    const payload = req.body;

    if (
        !payload ||
        typeof payload !== "object" ||
        Array.isArray(payload)
    ) {
        return null;
    }

    return payload;
}

function validateCallbackPayload(payload) {
    const configuredShortcode = String(
        process.env.MPESA_SHORTCODE || ""
    ).trim();

    if (!configuredShortcode) {
        throw new Error("MPESA_SHORTCODE is not configured.");
    }

    const receivedShortcode = String(
        payload.BusinessShortCode ?? ""
    ).trim();

    if (receivedShortcode !== configuredShortcode) {
        const error = new Error("Unexpected M-Pesa Paybill number.");
        error.statusCode = 400;
        throw error;
    }

    const transactionId = String(
        payload.TransID ?? ""
    ).trim();

    if (
        !transactionId ||
        transactionId.length > 40 ||
        !/^[A-Za-z0-9]+$/.test(transactionId)
    ) {
        const error = new Error("Invalid M-Pesa transaction ID.");
        error.statusCode = 400;
        throw error;
    }

    const amountCents = normalizeAmount(payload.TransAmount);

    if (!amountCents || amountCents <= 0) {
        const error = new Error("Invalid payment amount.");
        error.statusCode = 400;
        throw error;
    }

    return {
        transactionId,
        amountCents,
        admissionNumber: String(
            payload.BillRefNumber ?? ""
        ).trim().slice(0, 80),
        phoneNumber: String(
            payload.MSISDN ?? ""
        ).trim().slice(0, 20) || null,
        transactionType: String(
            payload.TransactionType ?? ""
        ).trim().slice(0, 100) || null,
        paidAt: parseMpesaDate(payload.TransTime)
    };
}

// =====================================================
// C2B VALIDATION CALLBACK
// =====================================================

export async function validateMpesaPayment(req, res) {
    try {
        const payload = getPayload(req);

        if (!payload) {
            return callbackResponse(
                res,
                1,
                "Invalid request."
            );
        }

        validateCallbackPayload(payload);

        /*
         * We deliberately do not reject an unknown admission number.
         * The confirmation callback must be allowed to record it as
         * unmatched so that the school can investigate it.
         */

        return callbackResponse(
            res,
            0,
            "Accepted."
        );
    } catch (error) {
        console.error(
            "M-Pesa validation error:",
            error.message
        );

        return callbackResponse(
            res,
            1,
            "Payment validation failed."
        );
    }
}

// =====================================================
// C2B CONFIRMATION CALLBACK
// =====================================================

export async function confirmMpesaPayment(req, res) {
    const payload = getPayload(req);

    if (!payload) {
        return callbackResponse(
            res,
            1,
            "Invalid callback payload."
        );
    }

    let payment;

    try {
        payment = validateCallbackPayload(payload);
    } catch (error) {
        console.error(
            "M-Pesa callback rejected:",
            error.message
        );

        return callbackResponse(
            res,
            1,
            "Invalid payment notification."
        );
    }

    const connection = await pool.getConnection();

    let transactionStarted = false;

    try {
        await connection.beginTransaction();
        transactionStarted = true;

        // -------------------------------------------------
        // 1. CHECK WHETHER THIS TRANSACTION WAS ALREADY USED
        // -------------------------------------------------

        const [existing] = await connection.execute(
            `SELECT id
             FROM mpesa_transactions
             WHERE transaction_id = ?
             LIMIT 1`,
            [payment.transactionId]
        );

        if (existing.length) {
            await connection.rollback();
            transactionStarted = false;

            return callbackResponse(
                res,
                0,
                "Transaction already processed."
            );
        }

        // -------------------------------------------------
        // 2. FIND THE STUDENT USING THE ADMISSION NUMBER
        // -------------------------------------------------

        let student = null;

        if (payment.admissionNumber) {
            const [students] = await connection.execute(
                `SELECT id, admission_number
                 FROM students
                 WHERE admission_number = ?
                 LIMIT 1
                 FOR UPDATE`,
                [payment.admissionNumber]
            );

            student = students[0] || null;
        }

        // -------------------------------------------------
        // 3. RECORD THE ORIGINAL M-PESA TRANSACTION
        // -------------------------------------------------

        const initialStatus = student
            ? "unallocated"
            : "unmatched";

        const [transactionResult] = await connection.execute(
            `INSERT INTO mpesa_transactions (
                transaction_id,
                transaction_type,
                admission_number,
                student_id,
                phone_number,
                amount,
                remaining_amount,
                paid_at,
                status,
                raw_payload
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                payment.transactionId,
                payment.transactionType,
                payment.admissionNumber,
                student ? student.id : null,
                payment.phoneNumber,
                formatMoney(payment.amountCents),
                formatMoney(payment.amountCents),
                payment.paidAt,
                initialStatus,
                JSON.stringify(payload)
            ]
        );

        // -------------------------------------------------
        // 4. UNMATCHED PAYMENT
        // -------------------------------------------------

        if (!student) {
            await connection.commit();
            transactionStarted = false;

            console.log(
                `Unmatched M-Pesa payment recorded: ${payment.transactionId}`
            );

            return callbackResponse(
                res,
                0,
                "Payment received and awaiting student identification."
            );
        }

        // -------------------------------------------------
        // 5. GET THE STUDENT'S OUTSTANDING INVOICES
        // -------------------------------------------------

        const [invoices] = await connection.execute(
            `SELECT
                id,
                amount,
                due_date,
                created_at
             FROM fee_invoices
             WHERE student_id = ?
               AND status IN ('unpaid', 'partial')
             ORDER BY
                due_date IS NULL ASC,
                due_date ASC,
                created_at ASC,
                id ASC
             FOR UPDATE`,
            [student.id]
        );

        let remainingCents = payment.amountCents;
        let allocatedCents = 0;

        // -------------------------------------------------
        // 6. ALLOCATE MONEY TO OUTSTANDING INVOICES
        // -------------------------------------------------

        for (const invoice of invoices) {
            if (remainingCents <= 0) {
                break;
            }

            const invoiceCents = normalizeAmount(
                invoice.amount
            );

            if (invoiceCents === null || invoiceCents <= 0) {
                continue;
            }

            const [previousPayments] = await connection.execute(
                `SELECT COALESCE(SUM(amount), 0) AS paid
                 FROM fee_payments
                 WHERE invoice_id = ?`,
                [invoice.id]
            );

            const alreadyPaidCents = normalizeAmount(
                previousPayments[0].paid
            ) ?? 0;

            const outstandingCents = Math.max(
                0,
                invoiceCents - alreadyPaidCents
            );

            if (outstandingCents <= 0) {
                await connection.execute(
                    `UPDATE fee_invoices
                     SET status = 'paid'
                     WHERE id = ?`,
                    [invoice.id]
                );

                continue;
            }

            const allocationCents = Math.min(
                remainingCents,
                outstandingCents
            );

            // Record the allocated payment.
            await connection.execute(
                `INSERT INTO fee_payments (
                    invoice_id,
                    student_id,
                    amount,
                    payment_method,
                    transaction_reference,
                    paid_at,
                    received_by
                ) VALUES (?, ?, ?, 'M-Pesa', ?, ?, NULL)`,
                [
                    invoice.id,
                    student.id,
                    formatMoney(allocationCents),
                    `MPESA-${payment.transactionId}`,
                    payment.paidAt
                ]
            );

            remainingCents -= allocationCents;
            allocatedCents += allocationCents;

            const newPaidCents =
                alreadyPaidCents + allocationCents;

            const newStatus =
                newPaidCents >= invoiceCents
                    ? "paid"
                    : "partial";

            await connection.execute(
                `UPDATE fee_invoices
                 SET status = ?
                 WHERE id = ?`,
                [newStatus, invoice.id]
            );
        }

        // -------------------------------------------------
        // 7. DETERMINE THE TRANSACTION STATUS
        // -------------------------------------------------

        let transactionStatus;

        if (remainingCents === 0) {
            transactionStatus = "allocated";
        } else if (allocatedCents > 0) {
            transactionStatus = "partially_allocated";
        } else {
            transactionStatus = "unallocated";
        }

        // -------------------------------------------------
        // 8. UPDATE M-PESA TRANSACTION
        // -------------------------------------------------

        await connection.execute(
            `UPDATE mpesa_transactions
             SET remaining_amount = ?,
                 status = ?
             WHERE id = ?`,
            [
                formatMoney(remainingCents),
                transactionStatus,
                transactionResult.insertId
            ]
        );

        // -------------------------------------------------
        // 9. GENERATE ONE RECEIPT FOR THE FULL TRANSACTION
        // -------------------------------------------------

        const receiptNumber =
            `MPR-${payment.transactionId}`;

        await connection.execute(
            `INSERT INTO fee_receipts (
                receipt_number,
                transaction_id,
                student_id,
                admission_number,
                amount,
                payment_method,
                issued_at
            ) VALUES (?, ?, ?, ?, ?, 'M-Pesa', COALESCE(?, NOW()))`,
            [
                receiptNumber,
                payment.transactionId,
                student.id,
                student.admission_number,
                formatMoney(payment.amountCents),
                payment.paidAt
            ]
        );

        // -------------------------------------------------
        // 10. COMMIT EVERYTHING
        // -------------------------------------------------

        await connection.commit();
        transactionStarted = false;

        console.log(
            `M-Pesa payment processed: ${payment.transactionId}`
        );

        return callbackResponse(
            res,
            0,
            "Payment successfully recorded."
        );

    } catch (error) {
        if (transactionStarted) {
            await connection.rollback();
            transactionStarted = false;
        }

        // A duplicate transaction can happen if Safaricom
        // retries a callback while another request is processing.
        if (error.code === "ER_DUP_ENTRY") {
            return callbackResponse(
                res,
                0,
                "Transaction already processed."
            );
        }

        console.error(
            "M-Pesa confirmation processing failed:",
            error.message
        );

        return res.status(500).json({
            ResultCode: 1,
            ResultDesc: "Payment processing temporarily failed."
        });

    } finally {
        connection.release();
    }
}