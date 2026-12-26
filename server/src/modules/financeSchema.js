import pool from "../config/database.js";

export async function initializeFinanceSchema() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS mpesa_transactions (
            id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            transaction_id VARCHAR(40) NOT NULL,
            transaction_type VARCHAR(100) DEFAULT NULL,
            admission_number VARCHAR(80) NOT NULL,
            student_id BIGINT UNSIGNED DEFAULT NULL,
            phone_number VARCHAR(20) DEFAULT NULL,
            amount DECIMAL(12,2) NOT NULL,
            remaining_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
            paid_at DATETIME DEFAULT NULL,
            status ENUM(
                'unmatched',
                'unallocated',
                'partially_allocated',
                'allocated'
            ) NOT NULL DEFAULT 'unmatched',
            raw_payload JSON DEFAULT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                ON UPDATE CURRENT_TIMESTAMP,
            UNIQUE KEY unique_mpesa_transaction (transaction_id),
            INDEX idx_mpesa_admission (admission_number),
            INDEX idx_mpesa_student (student_id),
            INDEX idx_mpesa_status (status),
            CONSTRAINT fk_mpesa_student
                FOREIGN KEY (student_id)
                REFERENCES students(id)
                ON DELETE SET NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    await pool.query(`
        CREATE TABLE IF NOT EXISTS fee_receipts (
            id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            receipt_number VARCHAR(80) NOT NULL,
            transaction_id VARCHAR(40) NOT NULL,
            student_id BIGINT UNSIGNED NOT NULL,
            admission_number VARCHAR(80) NOT NULL,
            amount DECIMAL(12,2) NOT NULL,
            payment_method VARCHAR(40) NOT NULL DEFAULT 'M-Pesa',
            issued_at DATETIME NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE KEY unique_receipt_number (receipt_number),
            UNIQUE KEY unique_receipt_transaction (transaction_id),
            INDEX idx_receipt_student (student_id),
            CONSTRAINT fk_receipt_student
                FOREIGN KEY (student_id)
                REFERENCES students(id)
                ON DELETE RESTRICT
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
}