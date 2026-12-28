
import { Router } from "express";
import pool from "../config/database.js";

const router = Router();

// =====================================================
// STANDARD SAFARICOM RESPONSE
// =====================================================

function callbackResponse(res) {
    return res.status(200).json({
        ResultCode: 0,
        ResultDesc: "Accepted"
    });
}

// =====================================================
// DATE VALIDATION
// Safaricom format: YYYYMMDDHHmmss
// =====================================================

function parseMpesaDate(value) {
    const input = String(value || "");

    if (!/^\d{14}$/.test(input)) {
        return null;
    }

    const year = Number(input.slice(0, 4));
    const month = Number(input.slice(4, 6));
    const day = Number(input.slice(6, 8));
    const hour = Number(input.slice(8, 10));
    const minute = Number(input.slice(10, 12));
    const second = Number(input.slice(12, 14));

    const date = new Date(Date.UTC(
        year,
        month - 1,
        day,
        hour,
        minute,
        second
    ));

    if (
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day ||
        date.getUTCHours() !== hour ||
        date.getUTCMinutes() !== minute ||
        date.getUTCSeconds() !== second
    ) {
        return null;
    }

    return (
        `${input.slice(0, 4)}-${input.slice(4, 6)}-${input.slice(6, 8)} ` +
        `${input.slice(8, 10)}:${input.slice(10, 12)}:${input.slice(12, 14)}`
    );
}

// =====================================================
// MONEY HELPERS
// Use integer cents to avoid floating-point errors.
// =====================================================

function moneyToCents(value) {
    const input = String(value ?? "").trim();

    if (!/^\d+(\.\d{1,2})?$/.test(input)) {
        return null;
    }

    const [whole, decimal = ""] = input.split(".");

    const cents =
        Number(whole) * 100 +
        Number(decimal.padEnd(2, "0"));

    if (!Number.isSafeInteger(cents) || cents <= 0) {
        return null;
    }

    return cents;
}

function centsToMoney(cents) {
    return (cents / 100).toFixed(2);
}

// =====================================================
// CALLBACK PAYLOAD VALIDATION
// =====================================================

function validatePayload(body) {
    const transactionId = String(
        body.TransID || ""
    ).trim();

    const admissionNumber = String(
        body.BillRefNumber || ""
    ).trim();

    const shortcode = String(
        body.BusinessShortCode || ""
    ).trim();

    const amountCents = moneyToCents(
        body.TransAmount
    );

    const paidAt = parseMpesaDate(
        body.TransTime
    );

    const configuredShortcode = String(
        process.env.MPESA_SHORTCODE || ""
    ).trim();

    if (
        !transactionId ||
        !/^[a-zA-Z0-9]{1,40}$/.test(transactionId)
    ) {
        return { valid: false };
    }

    if (
        !admissionNumber ||
        admissionNumber.length > 80
    ) {
        return { valid: false };
    }

    if (
        !configuredShortcode ||
        shortcode !== configuredShortcode
    ) {
        return { valid: false };
    }

    if (
        amountCents === null ||
        !paidAt
    ) {
        return { valid: false };
    }

    return {
        valid: true,
        transactionId,
        admissionNumber,
        amountCents,
        paidAt
    };
}

// =====================================================
// VALIDATION CALLBACK
// =====================================================

router.post("/validation", (req, res) => {
    const result = validatePayload(
        req.body || {}
    );

    if (!result.valid) {
        return res.status(200).json({
            ResultCode: 1,
            ResultDesc: "Invalid payment details"
        });
    }

    return callbackResponse(res);
});

// =====================================================
// CONFIRMATION CALLBACK
// =====================================================

router.post("/confirmation", async (req, res) => {
    const body = req.body || {};

    const validation = validatePayload(body);

    if (!validation.valid) {
        console.error(
            "Rejected invalid payment callback."
        );

        return res.status(200).json({
            ResultCode: 1,
            ResultDesc: "Invalid payment notification"
        });
    }

    const {
        transactionId,
        admissionNumber,
        amountCents,
        paidAt
    } = validation;

    let connection;

    try {
        connection = await pool.getConnection();

        await connection.beginTransaction();

        // -------------------------------------------------
        // 1. RECORD TRANSACTION
        // Unique transaction ID prevents duplicate payment.
        // -------------------------------------------------

        try {
            await connection.execute(
                `INSERT INTO mpesa_transactions (
                    transaction_id,
                    transaction_type,
                    admission_number,
                    phone_number,
                    amount,
                    remaining_amount,
                    paid_at,
                    status,
                    raw_payload
                ) VALUES (?, ?, ?, ?, ?, ?, ?, 'unmatched', ?)`,
                [
                    transactionId,
                    body.TransactionType || null,
                    admissionNumber,
                    body.MSISDN
                        ? String(body.MSISDN)
                        : null,
                    centsToMoney(amountCents),
                    centsToMoney(amountCents),
                    paidAt,
                    JSON.stringify(body)
                ]
            );

        } catch (error) {
            if (error.code === "ER_DUP_ENTRY") {
                await connection.rollback();

                console.log(
                    `Duplicate payment ignored: ${transactionId}`
                );

                return callbackResponse(res);
            }

            throw error;
        }

        // -------------------------------------------------
        // 2. FIND STUDENT
        // -------------------------------------------------

        const [students] = await connection.execute(
            `SELECT id, admission_number
             FROM students
             WHERE admission_number = ?
             LIMIT 1
             FOR UPDATE`,
            [admissionNumber]
        );

        if (!students.length) {
            await connection.execute(
                `UPDATE mpesa_transactions
                 SET status = 'unmatched',
                     remaining_amount = ?
                 WHERE transaction_id = ?`,
                [
                    centsToMoney(amountCents),
                    transactionId
                ]
            );

            await connection.commit();

            console.log(
                `Unmatched payment stored: ${transactionId}`
            );

            return callbackResponse(res);
        }

        const student = students[0];

        // -------------------------------------------------
        // 3. FIND AND LOCK OUTSTANDING INVOICES
        // Oldest due invoices are paid first.
        // -------------------------------------------------

        const [invoices] = await connection.execute(
            `SELECT id, amount, status
             FROM fee_invoices
             WHERE student_id = ?
               AND status IN ('unpaid', 'partial')
             ORDER BY
                 CASE
                     WHEN due_date IS NULL THEN 1
                     ELSE 0
                 END,
                 due_date ASC,
                 id ASC
             FOR UPDATE`,
            [student.id]
        );

        let remainingCents = amountCents;
        let allocatedCents = 0;

        // -------------------------------------------------
        // 4. ALLOCATE PAYMENT
        // -------------------------------------------------

        for (const invoice of invoices) {
            if (remainingCents <= 0) {
                break;
            }

            const [paymentTotals] = await connection.execute(
                `SELECT COALESCE(SUM(amount), 0) AS paid
                 FROM fee_payments
                 WHERE invoice_id = ?`,
                [invoice.id]
            );

            const invoiceCents = Math.round(
                Number(invoice.amount) * 100
            );

            const paidCents = Math.round(
                Number(paymentTotals[0].paid) * 100
            );

            const outstandingCents = Math.max(
                0,
                invoiceCents - paidCents
            );

            if (outstandingCents <= 0) {
                continue;
            }

            const allocationCents = Math.min(
                remainingCents,
                outstandingCents
            );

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
                    centsToMoney(allocationCents),
                    transactionId,
                    paidAt
                ]
            );

            const newPaidCents =
                paidCents + allocationCents;

            const newStatus =
                newPaidCents >= invoiceCents
                    ? "paid"
                    : "partial";

            await connection.execute(
                `UPDATE fee_invoices
                 SET status = ?
                 WHERE id = ?`,
                [
                    newStatus,
                    invoice.id
                ]
            );

            allocatedCents += allocationCents;
            remainingCents -= allocationCents;
        }

        // -------------------------------------------------
        // 5. DETERMINE TRANSACTION STATUS
        // -------------------------------------------------

        let status = "unallocated";

        if (
            allocatedCents > 0 &&
            remainingCents === 0
        ) {
            status = "allocated";

        } else if (allocatedCents > 0) {
            status = "partially_allocated";
        }

        await connection.execute(
            `UPDATE mpesa_transactions
             SET student_id = ?,
                 remaining_amount = ?,
                 status = ?
             WHERE transaction_id = ?`,
            [
                student.id,
                centsToMoney(remainingCents),
                status,
                transactionId
            ]
        );

        // -------------------------------------------------
        // 6. ISSUE RECEIPT
        // One receipt per Safaricom transaction.
        // -------------------------------------------------

        const year = paidAt.slice(0, 4);

        const receiptNumber =
            `PCEA-${year}-${transactionId}`;

        await connection.execute(
            `INSERT INTO fee_receipts (
                receipt_number,
                transaction_id,
                student_id,
                admission_number,
                amount,
                payment_method,
                issued_at
            ) VALUES (?, ?, ?, ?, ?, 'M-Pesa', ?)`,
            [
                receiptNumber,
                transactionId,
                student.id,
                student.admission_number,
                centsToMoney(amountCents),
                paidAt
            ]
        );

        // -------------------------------------------------
        // 7. COMMIT TRANSACTION
        // -------------------------------------------------

        await connection.commit();

        console.log("-------------------------------------");
        console.log("PAYMENT SUCCESSFULLY RECORDED");
        console.log("-------------------------------------");
        console.log(`Transaction: ${transactionId}`);
        console.log(`Admission: ${admissionNumber}`);
        console.log(`Amount: KES ${centsToMoney(amountCents)}`);
        console.log(`Allocated: KES ${centsToMoney(allocatedCents)}`);
        console.log(`Remaining: KES ${centsToMoney(remainingCents)}`);
        console.log(`Status: ${status}`);
        console.log(`Receipt: ${receiptNumber}`);
        console.log("-------------------------------------");

        return callbackResponse(res);

    } catch (error) {
        if (connection) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error(
                    "Payment rollback error:",
                    rollbackError
                );
            }
        }

        console.error(
            "Payment confirmation error:",
            error
        );

        return res.status(500).json({
            ResultCode: 1,
            ResultDesc: "Payment could not be processed"
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
});

export default router;
