import React, { useEffect, useMemo, useState } from "react";
import {
    Plus, Search, Users, GraduationCap, Pencil, Trash2,
    X, RefreshCw, UserRound, BookOpen, CalendarDays
} from "lucide-react";
import { apiRequest } from "../services/api";
import FormField from "../components/FormField.jsx";

const emptyForm = {
    first_name: "",
    second_name: "",
    admission_number: "",
    gender: "",
    date_of_birth: "",
    class_id: "",
    parent_name: "",
    parent_phone: "",
    admission_date: new Date().toISOString().slice(0, 10),
    status: "active"
};


const gradeNameMap = {
    "Playgroup": "Playgroup - PG",
    "PG": "Playgroup - PG",
    "PP1": "PP1",
    "PP2": "PP2"
};

function getClassDisplayName(item) {
    const raw = String(item.level || item.name || "").trim();
    const grade = raw.match(/Grade\\s*(\\d+)/i);
    let label = grade
        ? `GRD${grade[1]}`
        : (gradeNameMap[raw] || raw);

    if (item.stream && !raw.includes(item.stream)) {
        label += ` - ${item.stream}`;
    }

    return label;
}

export default function Students() {
    const [students, setStudents] = useState([]);
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [createdAdmissionNumber, setCreatedAdmissionNumber] = useState("");

    async function loadData() {
        setLoading(true);
        setError("");

        try {
            const [studentResult, classResult] = await Promise.all([
                apiRequest("/students"),
                apiRequest("/classes")
            ]);

            setStudents(studentResult.data || []);
            setClasses(classResult.data || []);
        } catch (err) {
            setError(err.message || "Unable to load student records.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, []);

    const classNames = useMemo(() => {
        return Object.fromEntries(
            classes.map(item => [
                item.id,
                `${item.name}${item.stream ? " - " + item.stream : ""}`
            ])
        );
    }, [classes]);

    const filteredStudents = students.filter(student => {
        const text = [
            student.first_name,
            student.second_name,
            student.admission_number,
            student.parent_name,
            classNames[student.class_id] || ""
        ].join(" ").toLowerCase();

        return text.includes(search.toLowerCase());
    });

    function updateField(event) {
        const { name, value } = event.target;
        setForm(previous => ({ ...previous, [name]: value }));
    }

    function openNewForm() {
        setCreatedAdmissionNumber("");
        setEditingId(null);
        setForm({ ...emptyForm });
        setMessage("");
        setError("");
        setShowForm(true);
    }

    function openEditForm(student) {
        setCreatedAdmissionNumber("");
        setEditingId(student.id);
        setForm({
            first_name: student.first_name || "",
            second_name: student.second_name || "",
            admission_number: student.admission_number || "",
            gender: student.gender || "",
            date_of_birth: student.date_of_birth
                ? String(student.date_of_birth).slice(0, 10) : "",
            class_id: student.class_id || "",
            parent_name: student.parent_name || "",
            parent_phone: student.parent_phone || "",
            admission_date: student.admission_date
                ? String(student.admission_date).slice(0, 10) : "",
            status: student.status || "active"
        });
        setMessage("");
        setError("");
        setShowForm(true);
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setSaving(true);
        setError("");
        setMessage("");

        const payload = {
            ...form,
            class_id: form.class_id ? Number(form.class_id) : null
        };

        try {
            if (editingId) {
                await apiRequest(`/students/${editingId}`, {
                    method: "PUT",
                    body: JSON.stringify(payload)
                });
                setMessage("Student record updated successfully.");
            } else {
                const result = await apiRequest("/students", {
                    method: "POST",
                    body: JSON.stringify(payload)
                });
                setCreatedAdmissionNumber(result.data?.admission_number || "");
                        setMessage("Student registered successfully. Admission number generated.");
            }

            setShowForm(false);
            setForm({ ...emptyForm });
            setEditingId(null);
            await loadData();
        } catch (err) {
            setError(err.message || "Unable to save student.");
        } finally {
            setSaving(false);
        }
    }

    async function deleteStudent(student) {
        const confirmed = window.confirm(
            `Delete ${student.first_name} ${student.second_name} (${student.admission_number})? This action cannot be undone.`
        );

        if (!confirmed) return;

        setError("");
        setMessage("");

        try {
            await apiRequest(`/students/${student.id}`, {
                method: "DELETE"
            });
            setMessage("Student record deleted successfully.");
            await loadData();
        } catch (err) {
            setError(err.message || "Unable to delete student.");
        }
    }

    return (
        <div className="students-page">
            <div className="students-heading">
                <div>
                    <span className="students-eyebrow">STUDENT MANAGEMENT</span>
                    <h1>Students</h1>
                    <p>Register and manage your school's student records.</p>
                </div>

                <button className="student-primary-btn" onClick={openNewForm}>
                    <Plus size={18} />
                    Add Student
                </button>
            </div>

            <div className="student-summary">
                <div className="student-summary-icon">
                    <GraduationCap size={23} />
                </div>
                <div>
                    <span>Total registered students</span>
                    <strong>{students.length}</strong>
                </div>
                <div className="student-summary-end">
                    <Users size={20} />
                </div>
            </div>

            {message && <div className="student-message success">{message}</div>}
            {error && <div className="student-message error">{error}</div>}

            {createdAdmissionNumber && (
                <section className="student-admission-success">
                    <div>
                        <span>STUDENT ADMISSION NUMBER</span>
                        <strong>{createdAdmissionNumber}</strong>
                        <p>This number has been permanently assigned to the student.</p>
                    </div>
                </section>
            )}

            {showForm && (
                <section className="student-form-panel">
                    <div className="student-form-heading">
                        <div>
                            <h2>{editingId ? "Edit Student" : "Register New Student"}</h2>
                            <p>Enter the student's information below.</p>
                        </div>
                        <button
                            className="student-close-btn"
                            type="button"
                            onClick={() => setShowForm(false)}
                            aria-label="Close form"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="student-form-section-title">
                            <UserRound size={17} /> Personal Information
                        </div>

                        <div className="student-form-grid">
                            <FormField label="First Name" value={form.first_name}>
                                <input
                                    name="first_name"
                                    value={form.first_name}
                                    onChange={updateField}
                                    placeholder=" "
                                    required
                                />
                            </FormField>

                            <FormField label="Second Name" value={form.second_name}>
                                <input
                                    name="second_name"
                                    value={form.second_name}
                                    onChange={updateField}
                                    placeholder=" "
                                    required
                                />
                            </FormField>

                            <FormField
                                label="Admission Number"
                                value={editingId ? form.admission_number : "Assigned automatically"}
                            >
                                <input
                                    value={editingId
                                        ? form.admission_number
                                        : "Assigned automatically"}
                                    placeholder=" "
                                    readOnly
                                    aria-readonly="true"
                                    title="Admission numbers are generated automatically by the system"
                                />
                            </FormField>

                            <FormField label="Gender" value={form.gender}>
                                <select
                                    name="gender"
                                    value={form.gender}
                                    onChange={updateField}
                                    required
                                >
                                    <option value="">Select gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </FormField>

                            <FormField label="Date of Birth" value={form.date_of_birth}>
                                <input
                                    type="date"
                                    name="date_of_birth"
                                    value={form.date_of_birth}
                                    onChange={updateField}
                                />
                            </FormField>

                            <FormField label="Admission Date" value={form.admission_date}>
                                <input
                                    type="date"
                                    name="admission_date"
                                    value={form.admission_date}
                                    onChange={updateField}
                                />
                            </FormField>
                        </div>

                        <div className="student-form-section-title">
                            <BookOpen size={17} /> Class Assignment
                        </div>

                        <div className="student-form-grid">
                            <FormField label="Select Class" value={form.class_id}>
                                <select
                                    name="class_id"
                                    value={form.class_id}
                                    onChange={updateField}
                                >
                                    <option value="">Select a class</option>
                                    {classes.map(item => (
                                        <option key={item.id} value={item.id}>
                                            {item.name}
                                            {item.stream ? ` - ${item.stream}` : ""}
                                        </option>
                                    ))}
                                </select>
                                {classes.length === 0 && (
                                    <small>No classes found. Create a class first.</small>
                                )}
                            </FormField>

                            <FormField label="Student Status" value={form.status}>
                                <select
                                    name="status"
                                    value={form.status}
                                    onChange={updateField}
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                    <option value="graduated">Graduated</option>
                                    <option value="transferred">Transferred</option>
                                </select>
                            </FormField>
                        </div>

                        <div className="student-form-section-title">
                            <Users size={17} /> Parent / Guardian Information
                        </div>

                        <div className="student-form-grid">
                            <FormField label="Parent / Guardian Name" value={form.parent_name}>
                                <input
                                    name="parent_name"
                                    value={form.parent_name}
                                    onChange={updateField}
                                    placeholder=" "
                                />
                            </FormField>

                            <FormField label="Parent / Guardian Phone" value={form.parent_phone}>
                                <input
                                    type="tel"
                                    name="parent_phone"
                                    value={form.parent_phone}
                                    onChange={updateField}
                                    placeholder=" "
                                />
                            </FormField>
                        </div>

                        <div className="student-form-actions">
                            <button
                                type="button"
                                className="student-cancel-btn"
                                onClick={() => setShowForm(false)}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="student-primary-btn"
                                disabled={saving}
                            >
                                {saving ? "Saving..." : editingId ? "Save Changes" : "Register Student"}
                            </button>
                        </div>
                    </form>
                </section>
            )}

            <section className="student-records-panel">
                <div className="student-records-heading">
                    <div>
                        <h2>Student Records</h2>
                        <p>{filteredStudents.length} records found</p>
                    </div>

                    <button
                        className="student-refresh-btn"
                        onClick={loadData}
                        title="Refresh records"
                    >
                        <RefreshCw size={17} />
                    </button>
                </div>

                <div className="student-search">
                    <Search size={18} />
                    <input
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                        placeholder=" "
                    />
                </div>

                {loading ? (
                    <div className="student-empty">
                        <RefreshCw size={24} />
                        <p>Loading student records...</p>
                    </div>
                ) : filteredStudents.length === 0 ? (
                    <div className="student-empty">
                        <GraduationCap size={32} />
                        <strong>No students found</strong>
                        <p>
                            {search
                                ? "Try another search."
                                : "Register your first student using the Add Student button."}
                        </p>
                    </div>
                ) : (
                    <div className="student-table-wrap">
                        <table className="student-table">
                            <thead>
                                <tr>
                                    <th>Student</th>
                                    <th>Admission No.</th>
                                    <th>Class</th>
                                    <th>Gender</th>
                                    <th>Parent / Guardian</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredStudents.map(student => (
                                    <tr key={student.id}>
                                        <td>
                                            <div className="student-name-cell">
                                                <div className="student-avatar">
                                                    {student.first_name?.charAt(0)}
                                                </div>
                                                <strong>
                                                    {student.first_name} {student.second_name}
                                                </strong>
                                            </div>
                                        </td>
                                        <td>{student.admission_number}</td>
                                        <td>{classNames[student.class_id] || "Unassigned"}</td>
                                        <td>{student.gender}</td>
                                        <td>
                                            {student.parent_name || "—"}
                                            {student.parent_phone && (
                                                <small className="student-phone">
                                                    {student.parent_phone}
                                                </small>
                                            )}
                                        </td>
                                        <td>
                                            <span className={`student-status ${student.status}`}>
                                                {student.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="student-row-actions">
                                                <button
                                                    onClick={() => openEditForm(student)}
                                                    title="Edit student"
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button
                                                    className="delete"
                                                    onClick={() => deleteStudent(student)}
                                                    title="Delete student"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}
