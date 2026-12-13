import React, { useEffect, useMemo, useState } from "react";
import {
    Users, GraduationCap, BriefcaseBusiness, Plus, Search,
    RefreshCw, Pencil, Trash2, X, Mail, Phone,
    CheckCircle2, AlertCircle, Filter
} from "lucide-react";
import { apiRequest } from "../services/api";
import "../styles/staffs.css";

const emptyTeacher = {
    first_name: "", second_name: "", email: "", phone: "",
    gender: "", specialization: "", status: "active"
};

const emptyStaff = {
    first_name: "", second_name: "", email: "", phone: "",
    job_title: "", department: "", employment_date: "", status: "active"
};

function initials(person) {
    return `${person.first_name?.[0] || ""}${person.second_name?.[0] || ""}`.toUpperCase() || "S";
}

function Field({ label, name, value, onChange, type = "text", required = false, options }) {
    return (
        <label className="staff-field">
            <span>{label}{required ? " *" : ""}</span>
            {options ? (
                <select name={name} value={value || ""} onChange={onChange} required={required}>
                    <option value="">Select {label}</option>
                    {options.map(item => (
                        <option key={item.value} value={item.value}>{item.label}</option>
                    ))}
                </select>
            ) : (
                <input
                    name={name}
                    type={type}
                    value={value || ""}
                    onChange={onChange}
                    required={required}
                    placeholder={`Enter ${label.toLowerCase()}`}
                />
            )}
        </label>
    );
}

function responseRows(result) {
    if (Array.isArray(result)) return result;
    if (Array.isArray(result?.data)) return result.data;
    if (Array.isArray(result?.data?.data)) return result.data.data;
    if (Array.isArray(result?.teachers)) return result.teachers;
    if (Array.isArray(result?.staff)) return result.staff;
    return [];
}

export default function Staffs({ darkMode = true }) {
    const [teachers, setTeachers] = useState([]);
    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [formType, setFormType] = useState("teacher");
    const [form, setForm] = useState({ ...emptyTeacher });
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    async function loadRecords() {
        setLoading(true);
        setError("");

        try {
            const [teacherResult, staffResult] = await Promise.all([
                apiRequest("/teachers"),
                apiRequest("/staff")
            ]);

            setTeachers(responseRows(teacherResult));
            setStaff(responseRows(staffResult));
        } catch (err) {
            setError(err.message || "Could not load staff records.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadRecords();
    }, []);

    const records = useMemo(() => [
        ...teachers.map(person => ({ ...person, recordType: "teacher" })),
        ...staff.map(person => ({ ...person, recordType: "staff" }))
    ], [teachers, staff]);

    const activeCount = records.filter(
        person => String(person.status || "active").toLowerCase() === "active"
    ).length;

    const filtered = useMemo(() => {
        const query = search.toLowerCase().trim();

        return records.filter(person => {
            const typeMatches = typeFilter === "all" || person.recordType === typeFilter;
            const statusMatches = statusFilter === "all" ||
                String(person.status || "active").toLowerCase() === statusFilter;

            const searchable = [
                person.first_name, person.second_name, person.email,
                person.phone, person.employee_number, person.specialization,
                person.job_title, person.department
            ].join(" ").toLowerCase();

            return typeMatches && statusMatches && searchable.includes(query);
        });
    }, [records, search, typeFilter, statusFilter]);

    function openCreate(type) {
        setEditing(null);
        setFormType(type);
        setForm(type === "teacher" ? { ...emptyTeacher } : { ...emptyStaff });
        setShowForm(true);
        setError("");
        setNotice("");
    }

    function openEdit(person) {
        setEditing(person);
        setFormType(person.recordType);

        if (person.recordType === "teacher") {
            setForm({
                first_name: person.first_name || "",
                second_name: person.second_name || "",
                email: person.email || "",
                phone: person.phone || "",
                gender: person.gender || "",
                specialization: person.specialization || "",
                status: person.status || "active"
            });
        } else {
            setForm({
                first_name: person.first_name || "",
                second_name: person.second_name || "",
                email: person.email || "",
                phone: person.phone || "",
                job_title: person.job_title || "",
                department: person.department || "",
                employment_date: person.employment_date
                    ? String(person.employment_date).slice(0, 10) : "",
                status: person.status || "active"
            });
        }

        setShowForm(true);
        setError("");
        setNotice("");
    }

    function updateField(event) {
        const { name, value } = event.target;
        setForm(current => ({ ...current, [name]: value }));
    }

    async function submitForm(event) {
        event.preventDefault();
        setSaving(true);
        setError("");
        setNotice("");

        const endpoint = formType === "teacher" ? "/teachers" : "/staff";

        try {
            if (editing) {
                await apiRequest(`${endpoint}/${editing.id}`, {
                    method: "PUT",
                    body: JSON.stringify(form)
                });
                setNotice("Staff record updated successfully.");
                setShowForm(false);
            } else {
                const result = await apiRequest(endpoint, {
                    method: "POST",
                    body: JSON.stringify(form)
                });

                const employeeNumber = result?.data?.employee_number ||
                    result?.employee_number;

                setNotice(
                    formType === "teacher" && employeeNumber
                        ? `Teacher created. Administration number: ${employeeNumber}`
                        : "New staff record created successfully."
                );

                setForm(formType === "teacher" ? { ...emptyTeacher } : { ...emptyStaff });
            }

            await loadRecords();
        } catch (err) {
            setError(err.message || "Could not save this record.");
        } finally {
            setSaving(false);
        }
    }

    async function deleteRecord(person) {
        const name = `${person.first_name || ""} ${person.second_name || ""}`.trim();

        if (!window.confirm(`Delete ${name} from the staff directory?`)) return;

        const endpoint = person.recordType === "teacher" ? "/teachers" : "/staff";

        try {
            setError("");
            setNotice("");

            await apiRequest(`${endpoint}/${person.id}`, {
                method: "DELETE"
            });

            setNotice(`${name} was deleted successfully.`);
            await loadRecords();
        } catch (err) {
            setError(err.message || "Could not delete this record.");
        }
    }

    return (
        <main className={`staffs-page ${darkMode ? "staffs-dark" : "staffs-light"}`}>
            <header className="staffs-hero">
                <div>
                    <span className="staffs-eyebrow">PCEA ACADEMY / PEOPLE MANAGEMENT</span>
                    <h1>Staff Directory</h1>
                    <p>Manage teachers and non-teaching employees from one place.</p>
                    <div className="staffs-hero-meta">
                        <span><Users size={15} /> {records.length} registered people</span>
                        <span><CheckCircle2 size={15} /> {activeCount} active members</span>
                    </div>
                </div>

                <div className="staffs-hero-actions">
                    <button className="staffs-primary" onClick={() => openCreate("teacher")}>
                        <Plus size={17} /> Add teacher
                    </button>
                    <button className="staffs-secondary" onClick={() => openCreate("staff")}>
                        <Plus size={17} /> Add staff
                    </button>
                </div>
            </header>

            <section className="staffs-stats">
                <article><Users /><span>Total people</span><strong>{records.length}</strong></article>
                <article><GraduationCap /><span>Teachers</span><strong>{teachers.length}</strong></article>
                <article><BriefcaseBusiness /><span>Non-teaching staff</span><strong>{staff.length}</strong></article>
                <article><CheckCircle2 /><span>Active members</span><strong>{activeCount}</strong></article>
            </section>

            {notice && <div className="staffs-notice success"><CheckCircle2 size={17} />{notice}<button onClick={() => setNotice("")}><X size={16} /></button></div>}
            {error && <div className="staffs-notice error"><AlertCircle size={17} />{error}<button onClick={() => setError("")}><X size={16} /></button></div>}

            <section className="staffs-directory">
                <div className="staffs-heading">
                    <div>
                        <span className="staffs-label">PEOPLE & EMPLOYMENT</span>
                        <h2>All staff members</h2>
                        <p>Search, review, edit and manage school employees.</p>
                    </div>
                    <button className="staffs-refresh" onClick={loadRecords} disabled={loading}>
                        <RefreshCw size={16} /> Refresh
                    </button>
                </div>

                <div className="staffs-toolbar">
                    <label className="staffs-search">
                        <Search size={17} />
                        <input
                            value={search}
                            onChange={event => setSearch(event.target.value)}
                            placeholder="Search name, email, phone or department..."
                        />
                    </label>

                    <label className="staffs-select">
                        <Filter size={15} />
                        <select value={typeFilter} onChange={event => setTypeFilter(event.target.value)}>
                            <option value="all">All categories</option>
                            <option value="teacher">Teachers</option>
                            <option value="staff">Non-teaching staff</option>
                        </select>
                    </label>

                    <label className="staffs-select">
                        <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>
                            <option value="all">All statuses</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </label>
                </div>

                <div className="staffs-count">Showing {filtered.length} of {records.length} people</div>

                {loading ? (
                    <div className="staffs-empty"><RefreshCw className="staffs-spin" /><strong>Loading records...</strong></div>
                ) : filtered.length === 0 ? (
                    <div className="staffs-empty">
                        <Users size={30} />
                        <strong>No staff records found</strong>
                        <p>Try another search or add a new employee.</p>
                    </div>
                ) : (
                    <div className="staffs-table-wrap">
                        <table className="staffs-table">
                            <thead>
                                <tr>
                                    <th>PERSON</th>
                                    <th>ROLE / DEPARTMENT</th>
                                    <th>CONTACT</th>
                                    <th>TYPE</th>
                                    <th>STATUS</th>
                                    <th>ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(person => {
                                    const teacher = person.recordType === "teacher";
                                    const active = String(person.status || "active").toLowerCase() === "active";

                                    return (
                                        <tr key={`${person.recordType}-${person.id}`}>
                                            <td>
                                                <div className="staffs-person">
                                                    <div className={`staffs-avatar ${teacher ? "teacher" : "employee"}`}>
                                                        {initials(person)}
                                                    </div>
                                                    <div>
                                                        <strong>{person.first_name} {person.second_name}</strong>
                                                        <small>{person.employee_number || `ID #${person.id}`}</small>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <strong>{teacher ? (person.specialization || "Teacher") : (person.job_title || "Employee")}</strong>
                                                <small className="staffs-subtext">{teacher ? "Teaching department" : (person.department || "General department")}</small>
                                            </td>
                                            <td>
                                                <div className="staffs-contact">
                                                    <span><Mail size={13} />{person.email || "No email"}</span>
                                                    <span><Phone size={13} />{person.phone || "No phone"}</span>
                                                </div>
                                            </td>
                                            <td><span className={`staffs-type ${teacher ? "teacher" : "employee"}`}>{teacher ? "Teacher" : "Staff"}</span></td>
                                            <td><span className={`staffs-status ${active ? "active" : "inactive"}`}>{active ? "Active" : "Inactive"}</span></td>
                                            <td>
                                                <div className="staffs-actions">
                                                    <button title="Edit" onClick={() => openEdit(person)}><Pencil size={16} /></button>
                                                    <button title="Delete" className="delete" onClick={() => deleteRecord(person)}><Trash2 size={16} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {showForm && (
                <div className="staffs-overlay" onMouseDown={event => {
                    if (event.target === event.currentTarget && !saving) setShowForm(false);
                }}>
                    <section className="staffs-modal">
                        <header>
                            <div>
                                <span className="staffs-label">{editing ? "UPDATE RECORD" : "NEW REGISTRATION"}</span>
                                <h2>{editing ? "Edit employee" : "Add employee"}</h2>
                                <p>Enter the employee's details below.</p>
                            </div>
                            <button type="button" onClick={() => setShowForm(false)} disabled={saving}><X /></button>
                        </header>

                        {!editing && (
                            <div className="staffs-type-picker">
                                <button type="button" className={formType === "teacher" ? "selected" : ""} onClick={() => { setFormType("teacher"); setForm({ ...emptyTeacher }); }}>
                                    <GraduationCap /> Teacher
                                </button>
                                <button type="button" className={formType === "staff" ? "selected" : ""} onClick={() => { setFormType("staff"); setForm({ ...emptyStaff }); }}>
                                    <BriefcaseBusiness /> Non-teaching staff
                                </button>
                            </div>
                        )}

                        <form onSubmit={submitForm}>
                            <div className="staffs-form-grid">
                                <Field label="First name" name="first_name" value={form.first_name} onChange={updateField} required />
                                <Field label="Second name" name="second_name" value={form.second_name} onChange={updateField} required />
                                <Field label="Email address" name="email" type="email" value={form.email} onChange={updateField} />
                                <Field label="Phone number" name="phone" value={form.phone} onChange={updateField} />

                                {formType === "teacher" ? (
                                    <>
                                        <Field label="Gender" name="gender" value={form.gender} onChange={updateField} options={[
                                            { value: "Male", label: "Male" },
                                            { value: "Female", label: "Female" },
                                            { value: "Other", label: "Other" }
                                        ]} />
                                        <Field label="Specialization / subject" name="specialization" value={form.specialization} onChange={updateField} />
                                    </>
                                ) : (
                                    <>
                                        <Field label="Job title" name="job_title" value={form.job_title} onChange={updateField} required />
                                        <Field label="Department" name="department" value={form.department} onChange={updateField} />
                                        <Field label="Employment date" name="employment_date" type="date" value={form.employment_date} onChange={updateField} />
                                    </>
                                )}

                                <Field label="Status" name="status" value={form.status} onChange={updateField} options={[
                                    { value: "active", label: "Active" },
                                    { value: "inactive", label: "Inactive" }
                                ]} />
                            </div>

                            {error && <div className="staffs-form-error"><AlertCircle size={16} />{error}</div>}

                            <footer>
                                <button type="button" className="staffs-cancel" onClick={() => setShowForm(false)} disabled={saving}>Cancel</button>
                                <button type="submit" className="staffs-submit" disabled={saving}>
                                    {saving ? "Saving..." : editing ? "Save changes" : "Create employee"}
                                </button>
                            </footer>
                        </form>
                    </section>
                </div>
            )}
        </main>
    );
}
