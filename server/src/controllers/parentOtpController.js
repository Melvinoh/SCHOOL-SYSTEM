import crypto from "crypto";
import jwt from "jsonwebtoken";
import pool from "../config/database.js";

function normalizePhone(phone) {
    let value = String(phone || "").replace(/[^\d+]/g, "");
    if (value.startsWith("0")) value = "+254" + value.slice(1);
    else if (value.startsWith("254")) value = "+" + value;
    else if (!value.startsWith("+")) value = "+" + value;
    return value;
}

function maskPhone(phone) {
    return phone.length > 6
        ? phone.slice(0, 6) + "****" + phone.slice(-2)
        : "your registered phone";
}

function otpHash(challengeId, otp) {
    return crypto
        .createHmac("sha256", process.env.JWT_SECRET)
        .update(`${challengeId}:${otp}`)
        .digest("hex");
}

async function sendOtpSms(phone, otp) {
    const username = process.env.AT_USERNAME;
    const apiKey = process.env.AT_API_KEY;

    const message =
        `PCEA Academy verification code: ${otp}. ` +
        `This code expires in 5 minutes. Do not share it.`;

    // Development mode: print OTP in the server terminal.
    if (!username || !apiKey) {
        if (process.env.NODE_ENV === "production") {
            throw new Error("SMS service is not configured.");
        }

        console.log("\n================================");
        console.log("PCEA ACADEMY DEVELOPMENT OTP");
        console.log("Phone:", phone);
        console.log("OTP:", otp);
        console.log("================================\n");
        return;
    }

    const body = new URLSearchParams({
        username,
        to: phone,
        message
    });

    if (process.env.AT_SENDER_ID) {
        body.set("from", process.env.AT_SENDER_ID);
    }

    const response = await fetch(
        "https://api.africastalking.com/version1/messaging",
        {
            method: "POST",
            headers: {
                apiKey,
                Accept: "application/json",
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body
        }
    );

    const result = await response.text();

    if (!response.ok) {
        console.error("Africa's Talking error:", result);
        throw new Error("SMS delivery failed. Please try again.");
    }
}

export async function requestParentOtp(req, res, next) {
    try {
        const code = String(req.body.parentCode || "").trim();

        if (!/^\d{4}$/.test(code)) {
            return res.status(400).json({
                success: false,
                message: "Enter your 4-digit parent code."
            });
        }

        const [parents] = await pool.execute(
            `SELECT id, first_name, second_name, phone
             FROM parents
             WHERE parent_code = ? AND status = 'active'
             LIMIT 1`,
            [code]
        );

        if (!parents.length) {
            return res.status(401).json({
                success: false,
                message: "Invalid parent code or inactive account."
            });
        }

        const parent = parents[0];
        const phone = normalizePhone(parent.phone);

        if (!parent.phone || phone.length < 12) {
            return res.status(400).json({
                success: false,
                message: "No valid phone number is registered. Contact the school."
            });
        }

        const [limits] = await pool.execute(
            `SELECT COUNT(*) AS total
             FROM parent_login_otps
             WHERE parent_id = ?
             AND created_at >= DATE_SUB(NOW(), INTERVAL 15 MINUTE)`,
            [parent.id]
        );

        if (Number(limits[0].total) >= 5) {
            return res.status(429).json({
                success: false,
                message: "Too many OTP requests. Try again after 15 minutes."
            });
        }

        const otp = String(crypto.randomInt(100000, 1000000));
        const challengeId = crypto.randomUUID();

        await pool.execute(
            `INSERT INTO parent_login_otps
             (challenge_id, parent_id, otp_hash, expires_at)
             VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 5 MINUTE))`,
            [challengeId, parent.id, otpHash(challengeId, otp)]
        );

        try {
            await sendOtpSms(phone, otp);
        } catch (error) {
            await pool.execute(
                "DELETE FROM parent_login_otps WHERE challenge_id = ?",
                [challengeId]
            );
            throw error;
        }

        return res.json({
            success: true,
            message: "Verification code sent.",
            data: {
                challengeId,
                maskedPhone: maskPhone(phone),
                expiresInSeconds: 300
            }
        });
    } catch (error) {
        next(error);
    }
}

export async function verifyParentOtp(req, res, next) {
    let connection;

    try {
        const challengeId = String(req.body.challengeId || "").trim();
        const otp = String(req.body.otp || "").trim();

        if (!/^[0-9a-f-]{36}$/i.test(challengeId) || !/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid 6-digit OTP."
            });
        }

        connection = await pool.getConnection();
        await connection.beginTransaction();

        const [records] = await connection.execute(
            `SELECT id, parent_id, otp_hash, attempts
             FROM parent_login_otps
             WHERE challenge_id = ?
             AND consumed_at IS NULL
             AND expires_at > NOW()
             LIMIT 1
             FOR UPDATE`,
            [challengeId]
        );

        if (!records.length) {
            await connection.rollback();
            return res.status(401).json({
                success: false,
                message: "OTP expired or invalid. Request a new code."
            });
        }

        const record = records[0];

        if (Number(record.attempts) >= 5) {
            await connection.execute(
                "UPDATE parent_login_otps SET consumed_at = NOW() WHERE id = ?",
                [record.id]
            );
            await connection.commit();

            return res.status(429).json({
                success: false,
                message: "Too many attempts. Request a new OTP."
            });
        }

        const expected = Buffer.from(record.otp_hash, "hex");
        const supplied = Buffer.from(otpHash(challengeId, otp), "hex");

        const valid =
            expected.length === supplied.length &&
            crypto.timingSafeEqual(expected, supplied);

        if (!valid) {
            const attempts = Number(record.attempts) + 1;

            await connection.execute(
                `UPDATE parent_login_otps
                 SET attempts = ?,
                     consumed_at = IF(? >= 5, NOW(), consumed_at)
                 WHERE id = ?`,
                [attempts, attempts, record.id]
            );

            await connection.commit();

            return res.status(401).json({
                success: false,
                message: attempts >= 5
                    ? "Too many attempts. Request a new OTP."
                    : `Incorrect OTP. ${5 - attempts} attempts remaining.`
            });
        }

        const [parents] = await connection.execute(
            `SELECT id, first_name, second_name, email, phone
             FROM parents
             WHERE id = ? AND status = 'active'
             LIMIT 1`,
            [record.parent_id]
        );

        if (!parents.length) {
            await connection.rollback();
            return res.status(401).json({
                success: false,
                message: "Parent account is inactive."
            });
        }

        await connection.execute(
            "UPDATE parent_login_otps SET consumed_at = NOW() WHERE id = ?",
            [record.id]
        );

        await connection.commit();

        const parent = parents[0];

        const token = jwt.sign(
            {
                parentId: parent.id,
                role: "parent",
                tokenType: "parent"
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "12h",
                issuer: "school-system",
                audience: "school-system-parent-app"
            }
        );

        return res.json({
            success: true,
            message: "Phone verified. Login successful.",
            data: {
                token,
                parent: {
                    id: parent.id,
                    firstName: parent.first_name,
                    secondName: parent.second_name,
                    email: parent.email,
                    phone: parent.phone
                }
            }
        });
    } catch (error) {
        if (connection) await connection.rollback();
        next(error);
    } finally {
        if (connection) connection.release();
    }
}
