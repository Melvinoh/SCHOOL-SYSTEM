
import pool from "../config/database.js";

class User {

    
    static async findByEmail(email) {
        const sql = `
            SELECT id, first_name, second_name, email,
                   phone, gender, role, account_status
            FROM users
            WHERE email = ?
            LIMIT 1
        `;

        const [rows] = await pool.execute(sql, [email]);

        return rows[0] || null;
    }

    
    static async findByPhone(phone) {
        const sql = `
            SELECT id
            FROM users
            WHERE phone = ?
            LIMIT 1
        `;

        const [rows] = await pool.execute(sql, [phone]);

        return rows[0] || null;
    }

    
    static async create(userData) {
        const sql = `
            INSERT INTO users (
                first_name,
                second_name,
                email,
                phone,
                gender,
                password_hash,
                role,
                account_status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [
            userData.firstName,
            userData.secondName,
            userData.email,
            userData.phone,
            userData.gender,
            userData.passwordHash,
            userData.role,
            "pending_verification"
        ];

        const [result] = await pool.execute(sql, values);

        return result.insertId;
    }

    
    static async findById(id) {
        const sql = `
            SELECT id, first_name, second_name, email,
                   phone, gender, role, account_status,
                   email_verified_at, created_at
            FROM users
            WHERE id = ?
            LIMIT 1
        `;

        const [rows] = await pool.execute(sql, [id]);

        return rows[0] || null;
    }
}

export default User;
