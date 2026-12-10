import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const pool = mysql.createPool({
    socketPath: "/run/mysqld/mysqld.sock",
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 2
});

const teachers = [
    ["Daniel", "Kamau", "Male", "Mathematics"],
    ["Grace", "Wanjiku", "Female", "English"],
    ["Peter", "Otieno", "Male", "Kiswahili"],
    ["Mary", "Njeri", "Female", "Science"],
    ["James", "Mwangi", "Male", "Social Studies"],
    ["Faith", "Achieng", "Female", "Creative Arts"],
    ["Brian", "Kiptoo", "Male", "Physical Education"],
    ["Esther", "Muthoni", "Female", "Agriculture"],
    ["Samuel", "Maina", "Male", "ICT"],
    ["Lucy", "Atieno", "Female", "Religious"]
];

const parents = [
    ["John", "Kamau", "Farmer"],
    ["Mary", "Wanjiku", "Teacher"],
    ["Peter", "Otieno", "Accountant"],
    ["Grace", "Njeri", "Nurse"],
    ["James", "Mwangi", "Business Owner"],
    ["Faith", "Achieng", "Administrator"],
    ["David", "Kiptoo", "Driver"],
    ["Esther", "Muthoni", "Shop Owner"],
    ["Samuel", "Maina", "Engineer"],
    ["Lucy", "Atieno", "Tailor"],
    ["Joseph", "Kimani", "Farmer"],
    ["Ruth", "Chebet", "Entrepreneur"],
    ["Michael", "Omondi", "Mechanic"],
    ["Janet", "Wairimu", "Accountant"],
    ["Patrick", "Mutua", "Security Officer"]
];

const students = [
    ["Brian", "Kamau", "Male"],
    ["Faith", "Wanjiku", "Female"],
    ["Kevin", "Otieno", "Male"],
    ["Sharon", "Njeri", "Female"],
    ["David", "Mwangi", "Male"],
    ["Mercy", "Achieng", "Female"],
    ["Ian", "Kiptoo", "Male"],
    ["Ann", "Muthoni", "Female"],
    ["Mark", "Maina", "Male"],
    ["Joy", "Atieno", "Female"],
    ["Eric", "Kimani", "Male"],
    ["Diana", "Chebet", "Female"],
    ["Collins", "Omondi", "Male"],
    ["Sheila", "Wairimu", "Female"],
    ["Victor", "Mutua", "Male"],
    ["Alice", "Kamau", "Female"],
    ["Dennis", "Wanjiku", "Male"],
    ["Naomi", "Otieno", "Female"],
    ["George", "Njeri", "Male"],
    ["Angela", "Mwangi", "Female"],
    ["Felix", "Achieng", "Male"],
    ["Cynthia", "Kiptoo", "Female"],
    ["Edwin", "Muthoni", "Male"],
    ["Beatrice", "Maina", "Female"],
    ["Allan", "Atieno", "Male"],
    ["Stella", "Kimani", "Female"],
    ["Martin", "Chebet", "Male"],
    ["Violet", "Omondi", "Female"],
    ["Oscar", "Wairimu", "Male"],
    ["Linda", "Mutua", "Female"]
];

const subjects = [
    ["English", "ENG"],
    ["Kiswahili", "KIS"],
    ["Mathematics", "MAT"],
    ["Science and Technology", "SCI"],
    ["Social Studies", "SST"],
    ["Religious Education", "CRE"],
    ["Agriculture", "AGR"],
    ["Creative Arts", "ART"],
    ["Physical Education", "PE"],
    ["ICT", "ICT"],
    ["Life Skills", "LFS"],
    ["Environmental Activities", "ENV"]
];

async function seed() {
    const connection = await pool.getConnection();

    try {
        console.log("Checking database before inserting demo data...");

        const tables = [
            "school_classes", "subjects", "teachers", "parents",
            "staff", "students", "attendance", "examinations",
            "exam_results", "fee_invoices", "fee_payments"
        ];

        for (const table of tables) {
            const [rows] = await connection.query(
                `SELECT COUNT(*) AS total FROM ${table}`
            );

            if (Number(rows[0].total) !== 0) {
                throw new Error(
                    `Table ${table} is not empty. No data was inserted.`
                );
            }
        }

        await connection.beginTransaction();

        // 1. Classes
        const classIds = [];

        for (let grade = 1; grade <= 4; grade++) {
            for (const stream of ["A", "B"]) {
                const [result] = await connection.execute(
                    `INSERT INTO school_classes
                    (name, level, stream, capacity)
                    VALUES (?, ?, ?, ?)`,
                    [`Grade ${grade} ${stream}`, `Grade ${grade}`, stream, 40]
                );

                classIds.push(result.insertId);
            }
        }

        // 2. Subjects
        const subjectIds = [];

        for (const [name, code] of subjects) {
            const [result] = await connection.execute(
                `INSERT INTO subjects (name, subject_code, description)
                 VALUES (?, ?, ?)`,
                [name, code, `Demo subject: ${name}`]
            );

            subjectIds.push(result.insertId);
        }

        // 3. Teachers
        for (let i = 0; i < teachers.length; i++) {
            const [first, second, gender, specialization] = teachers[i];

            await connection.execute(
                `INSERT INTO teachers
                (first_name, second_name, email, phone, gender,
                 employee_number, specialization)
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    first, second,
                    `demo.teacher${i + 1}@example.com`,
                    `07120000${String(i + 1).padStart(2, "0")}`,
                    gender,
                    `DEMO-T-${String(i + 1).padStart(3, "0")}`,
                    specialization
                ]
            );
        }

        // 4. Parents
        const parentIds = [];

        for (let i = 0; i < parents.length; i++) {
            const [first, second, occupation] = parents[i];

            const [result] = await connection.execute(
                `INSERT INTO parents
                (first_name, second_name, email, phone, occupation, address)
                VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    first, second,
                    `demo.parent${i + 1}@example.com`,
                    `07230000${String(i + 1).padStart(2, "0")}`,
                    occupation,
                    "Nairobi, Kenya"
                ]
            );

            parentIds.push(result.insertId);
        }

        // 5. Non-teaching staff
        const staff = [
            ["Robert", "Kimani", "School Secretary", "Administration"],
            ["Susan", "Chebet", "Accountant", "Finance"],
            ["Charles", "Mutua", "School Nurse", "Health"],
            ["Agnes", "Wairimu", "Librarian", "Library"],
            ["Paul", "Omondi", "Security Officer", "Security"]
        ];

        for (let i = 0; i < staff.length; i++) {
            const [first, second, title, department] = staff[i];

            await connection.execute(
                `INSERT INTO staff
                (first_name, second_name, email, phone, job_title,
                 department, employment_date)
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    first, second,
                    `demo.staff${i + 1}@example.com`,
                    `07340000${String(i + 1).padStart(2, "0")}`,
                    title, department, "2026-01-05"
                ]
            );
        }

        // 6. Students
        const studentIds = [];

        for (let i = 0; i < students.length; i++) {
            const [first, second, gender] = students[i];
            const parentIndex = i % parentIds.length;
            const parent = parents[parentIndex];

            const [result] = await connection.execute(
                `INSERT INTO students
                (first_name, second_name, admission_number, gender,
                 date_of_birth, class_id, parent_name, parent_phone,
                 admission_date)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    first, second,
                    `DEMO-2026-${String(i + 1).padStart(3, "0")}`,
                    gender,
                    `${2013 + (i % 4)}-${String((i % 12) + 1).padStart(2, "0")}-15`,
                    classIds[i % classIds.length],
                    `${parent[0]} ${parent[1]}`,
                    `07230000${String(parentIndex + 1).padStart(2, "0")}`,
                    "2026-01-05"
                ]
            );

            studentIds.push(result.insertId);
        }

        // 7. Attendance: five sample school days
        const attendanceDates = [
            "2026-11-30",
            "2026-12-01",
            "2026-12-02",
            "2026-12-03",
            "2026-12-04"
        ];

        const attendanceStatuses = [
            "present", "present", "present", "late", "absent"
        ];

        for (let i = 0; i < studentIds.length; i++) {
            for (let d = 0; d < attendanceDates.length; d++) {
                await connection.execute(
                    `INSERT INTO attendance
                    (student_id, class_id, attendance_date, status, remarks, marked_by)
                    VALUES (?, ?, ?, ?, ?, ?)`,
                    [
                        studentIds[i],
                        classIds[i % classIds.length],
                        attendanceDates[d],
                        attendanceStatuses[(i + d) % attendanceStatuses.length],
                        "Demo attendance record",
                        4
                    ]
                );
            }
        }

        // 8. Examinations
        const examIds = [];

        for (const exam of [
            ["Term 2 Midterm Assessment", "Midterm", "Term 2"],
            ["Term 3 End Term Assessment", "End Term", "Term 3"]
        ]) {
            const [result] = await connection.execute(
                `INSERT INTO examinations
                (name, examination_type, term, academic_year,
                 start_date, end_date, status)
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    exam[0], exam[1], exam[2], "2026",
                    "2026-06-08", "2026-06-12", "completed"
                ]
            );

            examIds.push(result.insertId);
        }

        // 9. Examination results: six subjects per student per exam
        for (let e = 0; e < examIds.length; e++) {
            for (let i = 0; i < studentIds.length; i++) {
                for (let s = 0; s < 6; s++) {
                    const score = 45 + ((i * 7 + s * 5 + e * 9) % 51);

                    const grade =
                        score >= 80 ? "A" :
                        score >= 70 ? "B" :
                        score >= 60 ? "C" :
                        score >= 50 ? "D" : "E";

                    await connection.execute(
                        `INSERT INTO exam_results
                        (examination_id, student_id, subject_id,
                         score, maximum_score, grade, remarks)
                        VALUES (?, ?, ?, ?, ?, ?, ?)`,
                        [
                            examIds[e],
                            studentIds[i],
                            subjectIds[s],
                            score,
                            100,
                            grade,
                            "Demo examination result"
                        ]
                    );
                }
            }
        }

        // 10. Fee invoices and sample payments
        for (let i = 0; i < studentIds.length; i++) {
            const status =
                i < 10 ? "paid" :
                i < 15 ? "partial" : "unpaid";

            const invoiceNumber =
                `DEMO-INV-2026-${String(i + 1).padStart(4, "0")}`;

            const [invoice] = await connection.execute(
                `INSERT INTO fee_invoices
                (student_id, invoice_number, term, academic_year,
                 description, amount, due_date, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    studentIds[i],
                    invoiceNumber,
                    "Term 3",
                    "2026",
                    "Demo school fees",
                    30000,
                    "2026-12-15",
                    status
                ]
            );

            if (i < 15) {
                await connection.execute(
                    `INSERT INTO fee_payments
                    (invoice_id, student_id, amount, payment_method,
                     transaction_reference, paid_at, received_by)
                    VALUES (?, ?, ?, ?, ?, NOW(), ?)`,
                    [
                        invoice.insertId,
                        studentIds[i],
                        i < 10 ? 30000 : 12000,
                        "M-Pesa (DEMO)",
                        `DEMO-MPESA-${String(i + 1).padStart(5, "0")}`,
                        4
                    ]
                );
            }
        }

        await connection.commit();

        console.log("");
        console.log("SUCCESS: Demo data inserted!");
        console.log("Classes: 8");
        console.log("Subjects: 12");
        console.log("Teachers: 10");
        console.log("Parents: 15");
        console.log("Staff: 5");
        console.log("Students: 30");
        console.log("Attendance records: 150");
        console.log("Examinations: 2");
        console.log("Examination results: 360");
        console.log("Fee invoices: 30");
        console.log("Fee payments: 15");
        console.log("");
        console.log("Your administrator account was not changed.");

    } catch (error) {
        await connection.rollback();
        console.error("SEED FAILED:", error.message);
        console.error("All changes in this run have been rolled back.");
        process.exitCode = 1;
    } finally {
        connection.release();
        await pool.end();
    }
}

seed();
