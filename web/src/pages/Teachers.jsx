
import React, { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../services/api";
import "../styles/Teachers.css";

const emptyForm = {
    first_name: "",
    second_name: "",
    email: "",
    phone: "",
    gender: "",
    specialization: "",
    status: "active"
};

const createEmptyTeacher = () => ({ ...emptyForm });

function initials(teacher) {
    return `${teacher.first_name?.[0] || ""}${teacher.second_name?.[0] || ""}`
        .toUpperCase() || "T";
}

function TeacherField({
    label,
    name,
    value,
    onChange,
    type = "text",
    options,
    required = false
}) {
    return (
        <label className="tm-field" htmlFor={name}>
            <span>{label}{required && <i>*</i>}</span>

            {options ? (
                <select
                    id={name}
                    name={name}
                    value={value}
                    onChange={onChange}
                    required={required}
                >
                    <option value="">Select {label.toLowerCase()}</option>
                    {options.map(option => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            ) : (
                <input
                    id={name}
                    type={type}
                    name={name}
                    value={value}
                    onChange={onChange}
                    placeholder={`Enter ${label.toLowerCase()}`}
                    required={required}
                />
            )}
        </label>
    );
}

function TeacherFormFields({ form, onChange, prefix }) {
    return (
        <>
            <div className="tm-form-section">
                <div className="tm-form-section-title">
                    <span className="tm-step-icon">01</span>
                    <div>
                        <strong>Personal information</strong>
                        <small>Basic teacher identification details.</small>
                    </div>
                </div>

                <div className="tm-fields-grid">
                    <TeacherField
                        label="First name"
                        name={`${prefix}-first_name`}
                        value={form.first_name}
                        onChange={event => onChange("first_name", event.target.value)}
                        required
                    />

                    <TeacherField
                        label="Second name"
                        name={`${prefix}-second_name`}
                        value={form.second_name}
                        onChange={event => onChange("second_name", event.target.value)}
                        required
                    />

                    <TeacherField
                        label="Gender"
                        name={`${prefix}-gender`}
                        value={form.gender}
                        onChange={event => onChange("gender", event.target.value)}
                        options={[
                            { value: "Male", label: "Male" },
                            { value: "Female", label: "Female" },
                            { value: "Other", label: "Other" }
                        ]}
                    />
                </div>
            </div>

            <div className="tm-form-section">
                <div className="tm-form-section-title">
                    <span className="tm-step-icon">02</span>
                    <div>
                        <strong>Contact information</strong>
                        <small>Teacher contact and communication details.</small>
                    </div>
                </div>

                <div className="tm-fields-grid">
                    <TeacherField
                        label="Email address"
                        name={`${prefix}-email`}
                        type="email"
                        value={form.email}
                        onChange={event => onChange("email", event.target.value)}
                    />

                    <TeacherField
                        label="Phone number"
                        name={`${prefix}-phone`}
                        value={form.phone}
                        onChange={event => onChange("phone", event.target.value)}
                    />
                </div>
            </div>

            <div className="tm-form-section">
                <div className="tm-form-section-title">
                    <span className="tm-step-icon">03</span>
                    <div>
                        <strong>Employment information</strong>
                        <small>Teaching area and employment status.</small>
                    </div>
                </div>

                <div className="tm-fields-grid">
                    <TeacherField
                        label="Specialization / subject"
                        name={`${prefix}-specialization`}
                        value={form.specialization}
                        onChange={event => onChange("specialization", event.target.value)}
                    />

                    <TeacherField
                        label="Employment status"
                        name={`${prefix}-status`}
                        value={form.status}
                        onChange={event => onChange("status", event.target.value)}
                        options={[
                            { value: "active", label: "Active" },
                            { value: "inactive", label: "Inactive" }
                        ]}
                    />
                </div>
            </div>
        </>
    );
}

export default function Teachers() {
    const [form, setForm] = useState(emptyForm);
    const [bulkTeachers, setBulkTeachers] = useState([
        createEmptyTeacher(),
        createEmptyTeacher()
    ]);

    const [mode, setMode] = useState("single");
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("success");
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");
    const [createdTeacherNumber, setCreatedTeacherNumber] = useState("");
    const [createdBatch, setCreatedBatch] = useState([]);

    const loadTeachers = async () => {
        try {
            const result = await apiRequest("/teachers");
            setTeachers(Array.isArray(result.data) ? result.data : []);
        } catch (error) {
            setMessage(error.message || "Unable to load teachers.");
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTeachers();
    }, []);

    const updateSingle = event => {
        setForm(current => ({
            ...current,
            [event.target.name]: event.target.value
        }));
    };

    const updateBulkTeacher = (index, field, value) => {
        setBulkTeachers(current =>
            current.map((teacher, rowIndex) =>
                rowIndex === index
                    ? { ...teacher, [field]: value }
                    : teacher
            )
        );
    };

    const addBulkTeacher = () => {
        if (bulkTeachers.length >= 100) {
            setMessage("You can register a maximum of 100 teachers per batch.");
            setMessageType("error");
            return;
        }

        setBulkTeachers(current => [...current, createEmptyTeacher()]);
        setMessage("");
    };

    const removeBulkTeacher = index => {
        if (bulkTeachers.length <= 1) return;

        setBulkTeachers(current =>
            current.filter((_, rowIndex) => rowIndex !== index)
        );
    };

    const resetResults = () => {
        setMessage("");
        setCreatedTeacherNumber("");
        setCreatedBatch([]);
    };

    const submitSingle = async event => {
        event.preventDefault();
        setSaving(true);
        resetResults();

        try {
            const result = await apiRequest("/teachers", {
                method: "POST",
                body: JSON.stringify(form)
            });

            setCreatedTeacherNumber(result.data?.employee_number || "");
            setForm(emptyForm);
            setMessage("Teacher registered successfully.");
            setMessageType("success");

            await loadTeachers();
        } catch (error) {
            setMessage(error.message || "Teacher registration failed.");
            setMessageType("error");
        } finally {
            setSaving(false);
        }
    };

    const submitBulk = async event => {
        event.preventDefault();
        setSaving(true);
        resetResults();

        try {
            const payload = {
                teachers: bulkTeachers.map(teacher => ({
                    first_name: teacher.first_name.trim(),
                    second_name: teacher.second_name.trim(),
                    email: teacher.email.trim(),
                    phone: teacher.phone.trim(),
                    gender: teacher.gender,
                    specialization: teacher.specialization.trim(),
                    status: teacher.status
                }))
            };

            const result = await apiRequest("/teachers/bulk", {
                method: "POST",
                body: JSON.stringify(payload)
            });

            const created = result.data?.created || [];

            setCreatedBatch(created);
            setBulkTeachers([
                createEmptyTeacher(),
                createEmptyTeacher()
            ]);

            setMessage(
                result.message ||
                `${created.length} teachers registered successfully.`
            );
            setMessageType("success");

            await loadTeachers();
        } catch (error) {
            setMessage(error.message || "Bulk teacher registration failed.");
            setMessageType("error");
        } finally {
            setSaving(false);
        }
    };

    const activeCount = teachers.filter(
        teacher => (teacher.status || "active").toLowerCase() === "active"
    ).length;

    const inactiveCount = teachers.length - activeCount;

    const specializationCount = new Set(
        teachers.map(teacher => teacher.specialization).filter(Boolean)
    ).size;

    const filteredTeachers = useMemo(() => {
        const term = search.trim().toLowerCase();

        return teachers.filter(teacher => {
            const status = (teacher.status || "active").toLowerCase();
            const matchesFilter = filter === "all" || status === filter;

            const searchable = [
                teacher.first_name,
                teacher.second_name,
                teacher.email,
                teacher.phone,
                teacher.employee_number,
                teacher.specialization
            ].join(" ").toLowerCase();

            return matchesFilter && searchable.includes(term);
        });
    }, [teachers, search, filter]);

    return (
        <main className="tm-page">

            <section className="tm-hero">
                <div className="tm-hero-content">
                    <span className="tm-school-tag">PCEA ACADEMY</span>
                    <h1>Teachers Management</h1>
                    <p>
                        Manage your teaching workforce, staff records and administration numbers.
                    </p>
                </div>
            </section>

            <section className="tm-stats">
                <article className="tm-stat-card">
                    <div className="tm-stat-icon tm-stat-blue">♟</div>
                    <div>
                        <span>Total Teachers</span>
                        <strong>{loading ? "—" : teachers.length}</strong>
                        <small>All registered teachers</small>
                    </div>
                </article>

                <article className="tm-stat-card">
                    <div className="tm-stat-icon tm-stat-green">✓</div>
                    <div>
                        <span>Active Teachers</span>
                        <strong>{loading ? "—" : activeCount}</strong>
                        <small>Currently active</small>
                    </div>
                </article>

                <article className="tm-stat-card">
                    <div className="tm-stat-icon tm-stat-orange">Ⅱ</div>
                    <div>
                        <span>Inactive Teachers</span>
                        <strong>{loading ? "—" : inactiveCount}</strong>
                        <small>Inactive staff records</small>
                    </div>
                </article>

                <article className="tm-stat-card">
                    <div className="tm-stat-icon tm-stat-purple">▤</div>
                    <div>
                        <span>Specializations</span>
                        <strong>{loading ? "—" : specializationCount}</strong>
                        <small>Different subject areas</small>
                    </div>
                </article>
            </section>

            <section className="tm-registration-layout">

                <div className="tm-registration-panel">
                    <div className="tm-panel-heading">
                        <div className="tm-heading-copy">
                            <span className="tm-eyebrow">TEACHER ONBOARDING</span>
                            <h2>
                                {mode === "single"
                                    ? "Add teaching staff"
                                    : "Bulk teacher creation"}
                            </h2>
                            <p>
                                {mode === "single"
                                    ? "Register one teacher and add their details to the school system."
                                    : "Register multiple teachers together in one submission."}
                            </p>
                        </div>

                        <div className="tm-creation-switch">
                            <button
                                type="button"
                                className={mode === "single" ? "active" : ""}
                                onClick={() => {
                                    setMode("single");
                                    resetResults();
                                }}
                            >
                                <span>＋</span> Single creation
                            </button>

                            <button
                                type="button"
                                className={mode === "bulk" ? "active" : ""}
                                onClick={() => {
                                    setMode("bulk");
                                    resetResults();
                                }}
                            >
                                <span>▦</span> Bulk creation
                            </button>
                        </div>
                    </div>

                    {message && (
                        <div className={`tm-alert ${messageType}`} role="status">
                            {message}
                        </div>
                    )}

                    {mode === "single" ? (
                        <form className="tm-form" onSubmit={submitSingle}>
                            <TeacherFormFields
                                form={form}
                                prefix="single"
                                onChange={(field, value) =>
                                    setForm(current => ({
                                        ...current,
                                        [field]: value
                                    }))
                                }
                            />

                            {createdTeacherNumber && (
                                <div className="tm-created-number">
                                    <div>
                                        <small>TEACHER ADMINISTRATION NUMBER</small>
                                        <strong>{createdTeacherNumber}</strong>
                                        <span>
                                            Keep this administration number for your school records.
                                        </span>
                                    </div>
                                </div>
                            )}

                            <div className="tm-form-actions">
                                <button
                                    type="button"
                                    className="tm-secondary-button"
                                    onClick={() => {
                                        setForm(emptyForm);
                                        resetResults();
                                    }}
                                >
                                    Clear form
                                </button>

                                <button
                                    type="submit"
                                    className="tm-primary-button"
                                    disabled={saving}
                                >
                                    {saving ? "Registering..." : "Register teacher →"}
                                </button>
                            </div>
                        </form>
                    ) : (
                        <form className="tm-form tm-bulk-form" onSubmit={submitBulk}>
                            <div className="tm-bulk-intro">
                                <div>
                                    <strong>Teacher batch registration</strong>
                                    <p>
                                        Complete the same teacher details for each person.
                                        All entries will be submitted together.
                                    </p>
                                </div>

                                <span className="tm-bulk-counter">
                                    {bulkTeachers.length} / 100 teachers
                                </span>
                            </div>

                            {bulkTeachers.map((teacher, index) => (
                                <div className="tm-bulk-entry" key={index}>
                                    <div className="tm-bulk-entry-heading">
                                        <div className="tm-bulk-entry-title">
                                            <span className="tm-bulk-number">
                                                {String(index + 1).padStart(2, "0")}
                                            </span>
                                            <div>
                                                <strong>Teacher {index + 1}</strong>
                                                <small>Teacher registration details</small>
                                            </div>
                                        </div>

                                        {bulkTeachers.length > 1 && (
                                            <button
                                                type="button"
                                                className="tm-remove-entry"
                                                onClick={() => removeBulkTeacher(index)}
                                            >
                                                − Remove
                                            </button>
                                        )}
                                    </div>

                                    <TeacherFormFields
                                        form={teacher}
                                        prefix={`bulk-${index}`}
                                        onChange={(field, value) =>
                                            updateBulkTeacher(index, field, value)
                                        }
                                    />
                                </div>
                            ))}

                            <button
                                type="button"
                                className="tm-add-entry"
                                onClick={addBulkTeacher}
                                disabled={bulkTeachers.length >= 100 || saving}
                            >
                                <span>＋</span> Add another teacher
                            </button>

                            {createdBatch.length > 0 && (
                                <div className="tm-bulk-results">
                                    <div className="tm-bulk-results-heading">
                                        <div>
                                            <strong>Registration completed</strong>
                                            <small>
                                                {createdBatch.length} teacher administration numbers generated.
                                            </small>
                                        </div>
                                    </div>

                                    <div className="tm-bulk-number-list">
                                        {createdBatch.map(teacher => (
                                            <div key={teacher.id}>
                                                <span>
                                                    {teacher.first_name} {teacher.second_name}
                                                </span>
                                                <strong>
                                                    {teacher.employee_number || "Not assigned"}
                                                </strong>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="tm-form-actions">
                                <button
                                    type="button"
                                    className="tm-secondary-button"
                                    onClick={() => {
                                        setBulkTeachers([
                                            createEmptyTeacher(),
                                            createEmptyTeacher()
                                        ]);
                                        resetResults();
                                    }}
                                    disabled={saving}
                                >
                                    Clear entries
                                </button>

                                <button
                                    type="submit"
                                    className="tm-primary-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Registering batch..."
                                        : `Register ${bulkTeachers.length} teachers →`}
                                </button>
                            </div>
                        </form>
                    )}
                </div>

                <aside className="tm-security-card">
                    <div className="tm-security-shield">✓</div>
                    <h3>Secure Registration</h3>
                    <p>
                        All teacher records are securely managed and protected by PCEA Academy.
                    </p>
                    <div className="tm-security-illustration" aria-hidden="true">
                        <div className="tm-shield-large">✓</div>
                    </div>
                    <div className="tm-security-footer">
                        <span>●</span> Protected school records
                    </div>
                </aside>

            </section>

            <section className="tm-directory">
                <div className="tm-directory-heading">
                    <div>
                        <span className="tm-eyebrow">PEOPLE DIRECTORY</span>
                        <h2>Teaching Staff</h2>
                        <p>Search and manage teachers registered in PCEA Academy.</p>
                    </div>

                    <span className="tm-record-count">
                        {teachers.length} {teachers.length === 1 ? "teacher" : "teachers"}
                    </span>
                </div>

                <div className="tm-directory-toolbar">
                    <label className="tm-search-box">
                        <span>⌕</span>
                        <input
                            value={search}
                            onChange={event => setSearch(event.target.value)}
                            placeholder="Search name, number, subject..."
                            aria-label="Search teachers"
                        />
                    </label>

                    <select
                        className="tm-filter-select"
                        value={filter}
                        onChange={event => setFilter(event.target.value)}
                        aria-label="Filter teachers by status"
                    >
                        <option value="all">All statuses</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>

                    <button
                        className="tm-refresh-button"
                        type="button"
                        onClick={loadTeachers}
                        disabled={loading}
                    >
                        ↻ Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="tm-empty-state">
                        <span className="tm-loading-spinner" />
                        <strong>Loading teaching staff...</strong>
                        <p>Please wait while teacher records are retrieved.</p>
                    </div>
                ) : filteredTeachers.length === 0 ? (
                    <div className="tm-empty-state">
                        <div className="tm-empty-icon">♟</div>
                        <strong>
                            {teachers.length
                                ? "No matching teachers"
                                : "No teachers registered yet"}
                        </strong>
                        <p>
                            {teachers.length
                                ? "Try a different search term or status filter."
                                : "Register your first teacher to populate the staff directory."}
                        </p>
                    </div>
                ) : (
                    <div className="tm-staff-grid">
                        {filteredTeachers.map(teacher => {
                            const isActive =
                                (teacher.status || "active").toLowerCase() === "active";

                            return (
                                <article className="tm-staff-card" key={teacher.id}>
                                    <div className="tm-staff-card-top">
                                        <div className="tm-avatar">
                                            {initials(teacher)}
                                        </div>

                                        <span className={`tm-status ${isActive ? "active" : "inactive"}`}>
                                            <i />
                                            {isActive ? "Active" : "Inactive"}
                                        </span>
                                    </div>

                                    <h3>
                                        {teacher.first_name} {teacher.second_name}
                                    </h3>

                                    <p className="tm-staff-specialization">
                                        {teacher.specialization || "Specialization not provided"}
                                    </p>

                                    <div className="tm-staff-divider" />

                                    <div className="tm-staff-detail">
                                        <span className="tm-detail-icon">▣</span>
                                        <div>
                                            <small>Administration number</small>
                                            <strong>
                                                {teacher.employee_number || "Not assigned"}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="tm-staff-detail">
                                        <span className="tm-detail-icon">☎</span>
                                        <div>
                                            <small>Phone number</small>
                                            <strong>{teacher.phone || "Not provided"}</strong>
                                        </div>
                                    </div>

                                    <div className="tm-staff-detail">
                                        <span className="tm-detail-icon">✉</span>
                                        <div>
                                            <small>Email address</small>
                                            <strong>{teacher.email || "Not provided"}</strong>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>

        </main>
    );
}
