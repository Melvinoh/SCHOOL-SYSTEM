import React, { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../services/api";

const emptyForm = {
    first_name: "",
    second_name: "",
    email: "",
    phone: "",
    gender: "",
    specialization: "",
    status: "active"
};

function TeacherField({ label, name, value, onChange, type = "text", options }) {
    return (
        <div className="teacher-field">
            <label htmlFor={`teacher-${name}`}>{label}</label>
            {options ? (
                <select id={`teacher-${name}`} name={name} value={value} onChange={onChange}>
                    <option value="">Select {label.toLowerCase()}</option>
                    {options.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                </select>
            ) : (
                <input
                    id={`teacher-${name}`}
                    type={type}
                    name={name}
                    value={value}
                    onChange={onChange}
                    placeholder={`Enter ${label.toLowerCase()}`}
                />
            )}
        </div>
    );
}

function initials(teacher) {
    return `${teacher.first_name?.[0] || ""}${teacher.second_name?.[0] || ""}`.toUpperCase() || "T";
}

export default function Teachers() {
    const [form, setForm] = useState(emptyForm);
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("success");
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");
    const [formOpen, setFormOpen] = useState(true);
    const [createdTeacherNumber, setCreatedTeacherNumber] = useState("");
    const [copyMessage, setCopyMessage] = useState("");

    const loadTeachers = async () => {
        try {
            const result = await apiRequest("/teachers");
            setTeachers(Array.isArray(result.data) ? result.data : []);
        } catch (error) {
            setMessage(error.message);
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTeachers();
    }, []);

    const update = event => {
        setForm(current => ({ ...current, [event.target.name]: event.target.value }));
    };

    const submit = async event => {
        event.preventDefault();
        setSaving(true);
        setMessage("");

        try {
            const result = await apiRequest("/teachers", {
                method: "POST",
                body: JSON.stringify(form)
            });
            setCreatedTeacherNumber(result.data?.employee_number || "");
            setCopyMessage("");
            setForm(emptyForm);
            setMessage("Teacher registered successfully.");
            setMessageType("success");
            await loadTeachers();
        } catch (error) {
            setMessage(error.message);
            setMessageType("error");
        } finally {
            setSaving(false);
        }
    };

    const copyTeacherNumber = async () => {
        if (!createdTeacherNumber) return;

        try {
            await navigator.clipboard.writeText(createdTeacherNumber);
            setCopyMessage("Administration number copied.");
        } catch {
            setCopyMessage("Copy is unavailable in this browser. Please select the number and copy it.");
        }
    };

    const activeCount = teachers.filter(t => (t.status || "active").toLowerCase() === "active").length;
    const inactiveCount = teachers.length - activeCount;
    const subjectCount = new Set(teachers.map(t => t.specialization).filter(Boolean)).size;

    const filteredTeachers = useMemo(() => {
        const term = search.trim().toLowerCase();
        return teachers.filter(teacher => {
            const status = (teacher.status || "active").toLowerCase();
            const matchesFilter = filter === "all" || status === filter;
            const searchable = [
                teacher.first_name, teacher.second_name, teacher.email,
                teacher.phone, teacher.employee_number, teacher.specialization
            ].join(" ").toLowerCase();
            return matchesFilter && searchable.includes(term);
        });
    }, [teachers, search, filter]);

    return (
        <main className="teacher-page">
            <section className="teacher-hero">
                <div>
                    <div className="teacher-breadcrumb">PCEA ACADEMY <span>/</span> STAFF MANAGEMENT</div>
                    <h1>Teachers</h1>
                    <p>Manage your teaching staff, their information and employment details.</p>
                </div>
                <button className="teacher-primary-button" type="button" onClick={() => setFormOpen(!formOpen)}>
                    <span>{formOpen ? "−" : "+"}</span> {formOpen ? "Close registration" : "Add new teacher"}
                </button>
            </section>

            <section className="teacher-stat-grid">
                <article className="teacher-stat-card">
                    <div className="teacher-stat-icon green">♙</div>
                    <div><span>Total teachers</span><strong>{loading ? "—" : teachers.length}</strong><small>Registered staff members</small></div>
                </article>
                <article className="teacher-stat-card">
                    <div className="teacher-stat-icon mint">✓</div>
                    <div><span>Active teachers</span><strong>{loading ? "—" : activeCount}</strong><small>Currently active</small></div>
                </article>
                <article className="teacher-stat-card">
                    <div className="teacher-stat-icon amber">Ⅱ</div>
                    <div><span>Inactive teachers</span><strong>{loading ? "—" : inactiveCount}</strong><small>Not currently active</small></div>
                </article>
                <article className="teacher-stat-card">
                    <div className="teacher-stat-icon blue">▤</div>
                    <div><span>Specializations</span><strong>{loading ? "—" : subjectCount}</strong><small>Different subject areas</small></div>
                </article>
            </section>

            {formOpen && (
                <section className="teacher-registration">
                    <div className="teacher-section-heading">
                        <div className="teacher-section-symbol">＋</div>
                        <div>
                            <h2>Register a teacher</h2>
                            <p>Complete the information below to add a staff member.</p>
                        </div>
                    </div>

                    {message && (
                        <div className={`teacher-alert ${messageType}`} role="status">{message}</div>
                    )}

                    {createdTeacherNumber && (
                        <div className="teacher-number-success">
                            <div>
                                <span className="teacher-number-caption">TEACHER ADMINISTRATION NUMBER</span>
                                <strong>{createdTeacherNumber}</strong>
                                <small>Copy this number and give it to the teacher.</small>
                                {copyMessage && <small>{copyMessage}</small>}
                            </div>
                            <button type="button" onClick={copyTeacherNumber}>
                                {copyMessage === "Administration number copied."
                                    ? "✓ Copied"
                                    : "Copy code"}
                            </button>
                        </div>
                    )}

                    <form onSubmit={submit}>
                        <div className="teacher-form-block">
                            <div className="teacher-form-title"><span>01</span><div><h3>Personal information</h3><p>Basic details identifying the teacher.</p></div></div>
                            <div className="teacher-fields-grid">
                                <TeacherField label="First name" name="first_name" value={form.first_name} onChange={update} />
                                <TeacherField label="Second name" name="second_name" value={form.second_name} onChange={update} />
                                <TeacherField label="Gender" name="gender" value={form.gender} onChange={update} options={[{value:"Male",label:"Male"},{value:"Female",label:"Female"},{value:"Other",label:"Other"}]} />
                            </div>
                        </div>

                        <div className="teacher-form-block">
                            <div className="teacher-form-title"><span>02</span><div><h3>Contact information</h3><p>How the school can reach this teacher.</p></div></div>
                            <div className="teacher-fields-grid">
                                <TeacherField label="Email address" name="email" type="email" value={form.email} onChange={update} />
                                <TeacherField label="Phone number" name="phone" value={form.phone} onChange={update} />
                            </div>
                        </div>

                        <div className="teacher-form-block">
                            <div className="teacher-form-title"><span>03</span><div><h3>Employment information</h3><p>Teaching area and current employment status.</p></div></div>
                            <div className="teacher-fields-grid">
                                <TeacherField label="Specialization / subject" name="specialization" value={form.specialization} onChange={update} />
                                <TeacherField label="Employment status" name="status" value={form.status} onChange={update} options={[{value:"active",label:"Active"},{value:"inactive",label:"Inactive"}]} />
                            </div>
                        </div>

                        <div className="teacher-form-footer">
                            <button type="button" className="teacher-secondary-button" onClick={() => {setForm(emptyForm); setMessage("");}}>Clear form</button>
                            <button type="submit" className="teacher-primary-button" disabled={saving}>
                                {saving ? "Saving teacher..." : "Save teacher  →"}
                            </button>
                        </div>
                    </form>
                </section>
            )}

            <section className="teacher-directory">
                <div className="teacher-directory-heading">
                    <div>
                        <h2>Teaching staff directory</h2>
                        <p>View and find teachers registered in your school.</p>
                    </div>
                    <span className="teacher-total-pill">{teachers.length} staff members</span>
                </div>

                <div className="teacher-toolbar">
                    <div className="teacher-search">
                        <span>⌕</span>
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, employee number, subject..." />
                    </div>
                    <select aria-label="Filter teachers by status" value={filter} onChange={e => setFilter(e.target.value)}>
                        <option value="all">All teachers</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </div>

                {loading ? (
                    <div className="teacher-empty-state">Loading teaching staff...</div>
                ) : filteredTeachers.length === 0 ? (
                    <div className="teacher-empty-state">
                        <div className="teacher-empty-icon">♙</div>
                        <h3>{teachers.length ? "No matching teachers" : "No teachers registered yet"}</h3>
                        <p>{teachers.length ? "Try another search or change the status filter." : "Add your first teacher using the registration form above."}</p>
                        {!teachers.length && <button className="teacher-text-button" onClick={() => setFormOpen(true)} type="button">Register a teacher →</button>}
                    </div>
                ) : (
                    <div className="teacher-staff-grid">
                        {filteredTeachers.map(teacher => (
                            <article className="teacher-staff-card" key={teacher.id}>
                                <div className="teacher-staff-top">
                                    <div className="teacher-staff-avatar">{initials(teacher)}</div>
                                    <span className={`teacher-status-pill ${(teacher.status || "active").toLowerCase() === "active" ? "active" : "inactive"}`}>
                                        {(teacher.status || "active").toLowerCase() === "active" ? "Active" : "Inactive"}
                                    </span>
                                </div>
                                <h3>{teacher.first_name} {teacher.second_name}</h3>
                                <p className="teacher-staff-role">{teacher.specialization || "Specialization not provided"}</p>
                                <div className="teacher-staff-details">
                                    <div><span>Administration no.</span><strong>{teacher.employee_number || "Not assigned"}</strong></div>
                                    <div><span>Phone</span><strong>{teacher.phone || "Not provided"}</strong></div>
                                    <div><span>Email</span><strong>{teacher.email || "Not provided"}</strong></div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}
