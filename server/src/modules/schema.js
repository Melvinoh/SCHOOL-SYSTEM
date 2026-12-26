
import pool from "../config/database.js";
import { initializeFinanceSchema } from "./financeSchema.js";

const permissions = [
    ["view_students", "View student records"],
    ["edit_students", "Edit student records"],
    ["view_teachers", "View teacher records"],
    ["create_teachers", "Create teacher records"],
    ["edit_teachers", "Edit teacher records"],
    ["delete_teachers", "Delete teacher records"],
    ["view_parents", "View parent records"],
    ["edit_parents", "Edit parent records"],
    ["view_staff", "View staff records"],
    ["create_staff", "Create staff records"],
    ["edit_staff", "Edit staff records"],
    ["delete_staff", "Delete staff records"],
    ["view_administrators", "View administrator records"],
    ["edit_administrators", "Edit administrator records"],
    ["view_classes", "View classes"],
    ["create_classes", "Create classes"],
    ["edit_classes", "Edit classes"],
    ["delete_classes", "Delete classes"],
    ["view_subjects", "View subjects"],
    ["create_subjects", "Create subjects"],
    ["edit_subjects", "Edit subjects"],
    ["delete_subjects", "Delete subjects"],
    ["view_attendance", "View attendance"],
    ["create_attendance", "Record attendance"],
    ["edit_attendance", "Edit attendance"],
    ["delete_attendance", "Delete attendance"],
    ["view_examinations", "View examinations"],
    ["create_examinations", "Create examinations"],
    ["edit_examinations", "Edit examinations"],
    ["delete_examinations", "Delete examinations"],
    ["view_fees", "View fees and payments"],
    ["create_fees", "Create fee invoices"],
    ["edit_fees", "Edit fee records"],
    ["delete_fees", "Delete fee records"],
    ["view_reports", "View school reports"],
    ["view_communication", "View communications"],
    ["create_communication", "Create communications"],
    ["edit_communication", "Edit communications"],
    ["delete_communication", "Delete communications"],
    ["view_academic_calendar", "View academic calendar"],
    ["manage_academic_calendar", "Manage academic years and terms"],
    ["manage_student_promotions", "Manage student promotion decisions"],
    ["view_timetable", "View school timetable"],
    ["create_timetable", "Create timetable lessons"],
    ["edit_timetable", "Edit timetable lessons"],
    ["delete_timetable", "Delete timetable lessons"],
    ["manage_permissions", "Manage administrator permissions"],
];

const tables = [
    `CREATE TABLE IF NOT EXISTS school_classes (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        level VARCHAR(100) NOT NULL,
        stream VARCHAR(50) DEFAULT NULL,
        capacity INT UNSIGNED DEFAULT NULL,
        status ENUM('active','inactive') NOT NULL DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS subjects (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        subject_code VARCHAR(50) DEFAULT NULL,
        description TEXT DEFAULT NULL,
        school_section ENUM('pre_primary','primary','jss')
            NOT NULL DEFAULT 'primary',
        status ENUM('active','inactive') NOT NULL DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS teachers (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT UNSIGNED DEFAULT NULL,
        first_name VARCHAR(100) NOT NULL,
        second_name VARCHAR(100) NOT NULL,
        email VARCHAR(255) DEFAULT NULL,
        phone VARCHAR(20) DEFAULT NULL,
        gender ENUM('Male','Female','Other') DEFAULT NULL,
        employee_number VARCHAR(80) DEFAULT NULL,
        specialization VARCHAR(150) DEFAULT NULL,
        status ENUM('active','inactive') NOT NULL DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_teacher_user (user_id),
        UNIQUE KEY unique_employee_number (employee_number),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS parents (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT UNSIGNED DEFAULT NULL,
        first_name VARCHAR(100) NOT NULL,
        second_name VARCHAR(100) NOT NULL,
        parent_code CHAR(4) DEFAULT NULL,
        email VARCHAR(255) DEFAULT NULL,
        phone VARCHAR(20) DEFAULT NULL,
        occupation VARCHAR(150) DEFAULT NULL,
        address VARCHAR(255) DEFAULT NULL,
        status ENUM('active','inactive') NOT NULL DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_parent_user (user_id),
        UNIQUE KEY unique_parent_code (parent_code),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS staff (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT UNSIGNED DEFAULT NULL,
        first_name VARCHAR(100) NOT NULL,
        second_name VARCHAR(100) NOT NULL,
        email VARCHAR(255) DEFAULT NULL,
        phone VARCHAR(20) DEFAULT NULL,
        job_title VARCHAR(150) NOT NULL,
        department VARCHAR(150) DEFAULT NULL,
        employment_date DATE DEFAULT NULL,
        status ENUM('active','inactive') NOT NULL DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_staff_user (user_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS students (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT UNSIGNED DEFAULT NULL,
        first_name VARCHAR(100) NOT NULL,
        second_name VARCHAR(100) NOT NULL,
        admission_number VARCHAR(80) NOT NULL,
        gender ENUM('Male','Female','Other') NOT NULL,
        date_of_birth DATE DEFAULT NULL,
        class_id BIGINT UNSIGNED DEFAULT NULL,
        parent_name VARCHAR(200) DEFAULT NULL,
        parent_phone VARCHAR(20) DEFAULT NULL,
        admission_date DATE DEFAULT NULL,
        status ENUM('active','inactive','graduated','transferred') NOT NULL DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_admission_number (admission_number),
        UNIQUE KEY unique_student_user (user_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (class_id) REFERENCES school_classes(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS attendance (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        student_id BIGINT UNSIGNED NOT NULL,
        class_id BIGINT UNSIGNED DEFAULT NULL,
        attendance_date DATE NOT NULL,
        status ENUM('present','absent','late','excused') NOT NULL,
        remarks VARCHAR(500) DEFAULT NULL,
        marked_by BIGINT UNSIGNED DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_student_attendance (student_id, attendance_date),
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
        FOREIGN KEY (class_id) REFERENCES school_classes(id) ON DELETE SET NULL,
        FOREIGN KEY (marked_by) REFERENCES users(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS examinations (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        examination_type VARCHAR(100) DEFAULT NULL,
        term VARCHAR(50) DEFAULT NULL,
        academic_year VARCHAR(20) NOT NULL,
        start_date DATE DEFAULT NULL,
        end_date DATE DEFAULT NULL,
        status ENUM('planned','ongoing','completed') NOT NULL DEFAULT 'planned',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS exam_results (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        examination_id BIGINT UNSIGNED NOT NULL,
        student_id BIGINT UNSIGNED NOT NULL,
        subject_id BIGINT UNSIGNED NOT NULL,
        score DECIMAL(8,2) NOT NULL,
        maximum_score DECIMAL(8,2) NOT NULL,
        grade VARCHAR(10) DEFAULT NULL,
        remarks VARCHAR(500) DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_exam_result (examination_id, student_id, subject_id),
        FOREIGN KEY (examination_id) REFERENCES examinations(id) ON DELETE CASCADE,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
        FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS fee_invoices (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        student_id BIGINT UNSIGNED NOT NULL,
        invoice_number VARCHAR(80) NOT NULL,
        term VARCHAR(50) DEFAULT NULL,
        academic_year VARCHAR(20) NOT NULL,
        description VARCHAR(255) DEFAULT NULL,
        amount DECIMAL(12,2) NOT NULL,
        due_date DATE DEFAULT NULL,
        status ENUM('unpaid','partial','paid','cancelled') NOT NULL DEFAULT 'unpaid',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_invoice_number (invoice_number),
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS fee_payments (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        invoice_id BIGINT UNSIGNED NOT NULL,
        student_id BIGINT UNSIGNED NOT NULL,
        amount DECIMAL(12,2) NOT NULL,
        payment_method VARCHAR(80) DEFAULT NULL,
        transaction_reference VARCHAR(150) DEFAULT NULL,
        paid_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        received_by BIGINT UNSIGNED DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (invoice_id) REFERENCES fee_invoices(id) ON DELETE RESTRICT,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE RESTRICT,
        FOREIGN KEY (received_by) REFERENCES users(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS communications (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        message TEXT NOT NULL,
        audience ENUM('all','students','parents','teachers','staff') NOT NULL DEFAULT 'all',
        status ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
        created_by BIGINT UNSIGNED DEFAULT NULL,
        published_at DATETIME DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS academic_years (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        year_label VARCHAR(20) NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        status ENUM('upcoming','open','closed') NOT NULL DEFAULT 'upcoming',
        closed_at DATETIME DEFAULT NULL,
        created_by BIGINT UNSIGNED DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_academic_year_label (year_label)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS academic_terms (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        academic_year_id BIGINT UNSIGNED NOT NULL,
        term_number TINYINT UNSIGNED NOT NULL,
        name VARCHAR(50) NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        status ENUM('planned','active','completed') NOT NULL DEFAULT 'planned',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_academic_term (academic_year_id, term_number),
        FOREIGN KEY (academic_year_id) REFERENCES academic_years(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS student_promotion_decisions (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        academic_year_id BIGINT UNSIGNED NOT NULL,
        student_id BIGINT UNSIGNED NOT NULL,
        decision ENUM('promote','repeat') NOT NULL,
        reason VARCHAR(500) DEFAULT NULL,
        decided_by BIGINT UNSIGNED DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_student_year_decision (academic_year_id, student_id),
        FOREIGN KEY (academic_year_id) REFERENCES academic_years(id) ON DELETE RESTRICT,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS student_promotion_history (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        academic_year_id BIGINT UNSIGNED NOT NULL,
        student_id BIGINT UNSIGNED NOT NULL,
        from_class_id BIGINT UNSIGNED DEFAULT NULL,
        to_class_id BIGINT UNSIGNED DEFAULT NULL,
        action ENUM('promoted','repeated','graduated') NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_student_year_promotion (academic_year_id, student_id),
        FOREIGN KEY (academic_year_id) REFERENCES academic_years(id) ON DELETE RESTRICT,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE RESTRICT,
        FOREIGN KEY (from_class_id) REFERENCES school_classes(id) ON DELETE SET NULL,
        FOREIGN KEY (to_class_id) REFERENCES school_classes(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS timetables (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        class_id BIGINT UNSIGNED NOT NULL,
        subject_id BIGINT UNSIGNED NOT NULL,
        teacher_id BIGINT UNSIGNED NOT NULL,
        day_of_week ENUM('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday') NOT NULL,
        start_time TIME NOT NULL,
        end_time TIME NOT NULL,
        room VARCHAR(100) DEFAULT NULL,
        academic_year VARCHAR(20) NOT NULL,
        term VARCHAR(50) NOT NULL,
        lesson_type VARCHAR(30) NOT NULL DEFAULT 'lesson',
        created_by BIGINT UNSIGNED DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_timetable_day (day_of_week),
        INDEX idx_timetable_year_term (academic_year, term),
        INDEX idx_timetable_class (class_id),
        INDEX idx_timetable_teacher (teacher_id),
        FOREIGN KEY (class_id) REFERENCES school_classes(id) ON DELETE CASCADE,
        FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
        FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS school_settings (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        setting_key VARCHAR(120) NOT NULL,
        setting_value TEXT DEFAULT NULL,
        updated_by BIGINT UNSIGNED DEFAULT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_setting_key (setting_key),
        FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS events (
        event_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(150) NOT NULL,
        description TEXT NOT NULL,
        location VARCHAR(255) NOT NULL,
        targetGroup VARCHAR(50) DEFAULT NULL,
        date DATE NOT NULL,
        time TIME DEFAULT NULL,
        expireyDate DATE DEFAULT NULL,
        fileUrl VARCHAR(512) DEFAULT NULL,
        createdBy BIGINT UNSIGNED DEFAULT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_events_date (date),
        INDEX idx_events_target_group (targetGroup),
        INDEX idx_events_created_by (createdBy),
        CONSTRAINT fk_events_created_by
            FOREIGN KEY (createdBy) REFERENCES users(id)
            ON DELETE SET NULL ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS Announcements (
        AnnouncementID BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(150) NOT NULL,
        description TEXT NOT NULL,
        targetGroup ENUM('all','students','parents','teachers','staff')
            NOT NULL DEFAULT 'all',
        Date DATE NOT NULL,
        Time TIME DEFAULT NULL,
        expireyDate DATE DEFAULT NULL,
        fileUrl VARCHAR(512) DEFAULT NULL,
        createdBy BIGINT UNSIGNED DEFAULT NULL,
        CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_announcements_date (Date),
        INDEX idx_announcements_target_group (targetGroup),
        INDEX idx_announcements_created_by (createdBy),
        CONSTRAINT fk_announcement_created_by
            FOREIGN KEY (createdBy) REFERENCES users(id)
            ON DELETE SET NULL ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
];

export async function initializeSchema() {
    // Create the main school tables first.
    for (const statement of tables) {
        await pool.query(statement);
    }

    // Initialize M-Pesa transactions and receipt tables.
    await initializeFinanceSchema();

    // Add school sections to existing subjects tables safely.
    const [subjectSectionColumn] = await pool.query(
        "SHOW COLUMNS FROM subjects LIKE 'school_section'"
    );

    if (!subjectSectionColumn.length) {
        await pool.query(`
            ALTER TABLE subjects
            ADD COLUMN school_section
            ENUM('pre_primary','primary','jss')
            NOT NULL DEFAULT 'primary'
        `);
    }

    // Add subject section index safely.
    const [subjectSectionIndex] = await pool.query(
        "SHOW INDEX FROM subjects WHERE Key_name = 'idx_subject_school_section'"
    );

    if (!subjectSectionIndex.length) {
        await pool.query(
            "ALTER TABLE subjects ADD INDEX idx_subject_school_section (school_section)"
        );
    }

    // Add parent codes safely to existing installations.
    const [parentCodeColumn] = await pool.query(
        "SHOW COLUMNS FROM parents LIKE 'parent_code'"
    );

    if (!parentCodeColumn.length) {
        await pool.query(
            "ALTER TABLE parents ADD COLUMN parent_code CHAR(4) DEFAULT NULL"
        );
    }

    const [parentCodeIndex] = await pool.query(
        "SHOW INDEX FROM parents WHERE Key_name = 'unique_parent_code'"
    );

    if (!parentCodeIndex.length) {
        await pool.query(
            "ALTER TABLE parents ADD UNIQUE KEY unique_parent_code (parent_code)"
        );
    }

    // Insert all available permissions.
    for (const [key, description] of permissions) {
        await pool.execute(
            `INSERT IGNORE INTO permissions (permission_key, description)
             VALUES (?, ?)`,
            [key, description]
        );
    }

    // The first administrator is the permanent Main Administrator.
    // Only this account receives every permission automatically.
    await pool.query(`
        INSERT IGNORE INTO user_permissions (user_id, permission_id, granted_at)
        SELECT main_admin.id, p.id, NOW()
        FROM (
            SELECT MIN(id) AS id
            FROM users
            WHERE role = 'admin'
        ) AS main_admin
        CROSS JOIN permissions p
        WHERE main_admin.id IS NOT NULL
    `);

    console.log("School modules, finance tables and permissions initialized.");
}
