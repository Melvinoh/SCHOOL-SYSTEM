import { useCallback, useEffect, useMemo, useState } from "react";
import {
    BookOpen, Plus, Search, SlidersHorizontal, Pencil,
    Trash2, X, RefreshCw, GraduationCap, Layers,
    BookMarked, AlertCircle, CheckCircle2, ChevronDown
} from "lucide-react";
import { apiRequest } from "../services/api";
import "../styles/subjects.css";

const SECTIONS = [
    { id: "pre_primary", label: "Pre-Primary", short: "PP", color: "purple" },
    { id: "primary", label: "Primary", short: "PRI", color: "blue" },
    { id: "jss", label: "Junior Secondary", short: "JSS", color: "orange" }
];

const EMPTY_FORM = {
    name: "",
    subject_code: "",
    description: "",
    school_section: "primary",
    status: "active"
};

function getRows(response) {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.data?.data)) return response.data.data;
    if (Array.isArray(response?.subjects)) return response.subjects;
    return [];
}

export default function Subjects({ darkMode = true }) {
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");
    const [section, setSection] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const loadSubjects = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await apiRequest("/subjects?limit=200");
            setSubjects(getRows(response));
        } catch (err) {
            setError(err.message || "Unable to load subjects.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadSubjects();
    }, [loadSubjects]);

    const normalizedSubjects = useMemo(
        () => subjects.map(subject => ({
            ...subject,
            school_section: subject.school_section || "primary"
        })),
        [subjects]
    );

    const filteredSubjects = useMemo(() => {
        const term = search.trim().toLowerCase();

        return normalizedSubjects.filter(subject => {
            const matchesSection =
                section === "all" || subject.school_section === section;

            const matchesStatus =
                statusFilter === "all" || subject.status === statusFilter;

            const matchesSearch =
                !term ||
                String(subject.name || "").toLowerCase().includes(term) ||
                String(subject.subject_code || "").toLowerCase().includes(term) ||
                String(subject.description || "").toLowerCase().includes(term);

            return matchesSection && matchesStatus && matchesSearch;
        });
    }, [normalizedSubjects, section, statusFilter, search]);

    const counts = useMemo(() => ({
        all: normalizedSubjects.length,
        pre_primary: normalizedSubjects.filter(s => s.school_section === "pre_primary").length,
        primary: normalizedSubjects.filter(s => s.school_section === "primary").length,
        jss: normalizedSubjects.filter(s => s.school_section === "jss").length,
        active: normalizedSubjects.filter(s => s.status === "active").length
    }), [normalizedSubjects]);

    function openCreate() {
        setEditing(null);
        setForm({
            ...EMPTY_FORM,
            school_section: section === "all" ? "primary" : section
        });
        setError("");
        setSuccess("");
        setModalOpen(true);
    }

    function openEdit(subject) {
        setEditing(subject);
        setForm({
            name: subject.name || "",
            subject_code: subject.subject_code || "",
            description: subject.description || "",
            school_section: subject.school_section || "primary",
            status: subject.status || "active"
        });
        setError("");
        setSuccess("");
        setModalOpen(true);
    }

    function updateField(event) {
        const { name, value } = event.target;
        setForm(current => ({ ...current, [name]: value }));
    }

    async function submitForm(event) {
        event.preventDefault();
        setSaving(true);
        setError("");
        setSuccess("");

        const payload = {
            name: form.name.trim(),
            subject_code: form.subject_code.trim() || null,
            description: form.description.trim() || null,
            school_section: form.school_section,
            status: form.status
        };

        try {
            if (editing) {
                await apiRequest(`/subjects/${editing.id}`, {
                    method: "PUT",
                    body: JSON.stringify(payload)
                });
                setSuccess("Subject updated successfully.");
            } else {
                await apiRequest("/subjects", {
                    method: "POST",
                    body: JSON.stringify(payload)
                });
                setSuccess("Subject created successfully.");
            }

            setModalOpen(false);
            setEditing(null);
            setForm(EMPTY_FORM);
            await loadSubjects();
        } catch (err) {
            setError(err.message || "Unable to save subject.");
        } finally {
            setSaving(false);
        }
    }

    async function confirmDelete() {
        if (!deleteTarget) return;

        setSaving(true);
        setError("");

        try {
            await apiRequest(`/subjects/${deleteTarget.id}`, {
                method: "DELETE"
            });
            setDeleteTarget(null);
            await loadSubjects();
            setSuccess("Subject deleted successfully.");
        } catch (err) {
            setError(err.message || "Unable to delete subject.");
        } finally {
            setSaving(false);
        }
    }

    const currentSection = SECTIONS.find(item => item.id === section);

    return (
        <main className={`subjects-page ${darkMode ? "subjects-dark" : "subjects-light"}`}>
            <section className="subjects-hero">
                <div className="subjects-hero-overlay">
                    <div className="subjects-hero-content">
                        <span className="subjects-hero-eyebrow">
                            PCEA ACADEMY · ACADEMIC MANAGEMENT
                        </span>
                        <h1>Shape the future through learning.</h1>
                        <p>
                            Manage your school subjects across Pre-Primary,
                            Primary and Junior Secondary.
                        </p>
                    </div>

                    <div className="subjects-hero-actions">
                        <button
                            className="subjects-hero-refresh"
                            type="button"
                            onClick={loadSubjects}
                            title="Refresh subjects"
                            disabled={loading}
                        >
                            <RefreshCw size={17} className={loading ? "subjects-spin" : ""} />
                            <span>Refresh</span>
                        </button>

                        <button
                            className="subjects-hero-add"
                            type="button"
                            onClick={openCreate}
                        >
                            <Plus size={18} />
                            <span>Add subject</span>
                        </button>
                    </div>
                </div>
            </section>

            <section className="subjects-hero">
                <div className="subjects-hero-content">
                    <span className="subjects-hero-label">
                        PCEA ACADEMY  /  LEARNING & CURRICULUM
                    </span>
                    <h2>Building knowledge.<br />Shaping tomorrow.</h2>
                    <p>
                        Organise and manage your school's curriculum
                        across every stage of learning.
                    </p>
                    <div className="subjects-hero-tags">
                        <span>Pre-Primary</span>
                        <span>Primary</span>
                        <span>Junior Secondary</span>
                    </div>
                </div>
                <div className="subjects-hero-bottom">
                    <span>ACADEMIC EXCELLENCE</span>
                    <span>SUBJECT MANAGEMENT</span>
                </div>
            </section>


            {error && !modalOpen && (
                <div className="subjects-alert subjects-alert-error">
                    <AlertCircle size={17} />
                    <span>{error}</span>
                    <button type="button" onClick={() => setError("")}><X size={16} /></button>
                </div>
            )}

            {success && (
                <div className="subjects-alert subjects-alert-success">
                    <CheckCircle2 size={17} />
                    <span>{success}</span>
                    <button type="button" onClick={() => setSuccess("")}><X size={16} /></button>
                </div>
            )}

            <section className="subjects-stats">
                <article className="subjects-stat-card">
                    <div className="subjects-stat-icon stat-blue"><BookMarked size={20} /></div>
                    <div>
                        <span>Total subjects</span>
                        <strong>{counts.all}</strong>
                        <small>Across all sections</small>
                    </div>
                </article>

                <article className="subjects-stat-card">
                    <div className="subjects-stat-icon stat-purple"><GraduationCap size={20} /></div>
                    <div>
                        <span>School sections</span>
                        <strong>3</strong>
                        <small>Pre-Primary, Primary, JSS</small>
                    </div>
                </article>

                <article className="subjects-stat-card">
                    <div className="subjects-stat-icon stat-orange"><Layers size={20} /></div>
                    <div>
                        <span>Active subjects</span>
                        <strong>{counts.active}</strong>
                        <small>Currently available</small>
                    </div>
                </article>
            </section>

            <section className="subjects-content">
                <div className="subjects-section-heading">
                    <div>
                        <h2>School sections</h2>
                        <p>Select a section to view its subjects.</p>
                    </div>
                </div>

                <div className="subjects-tabs">
                    <button
                        type="button"
                        className={`subjects-tab ${section === "all" ? "selected" : ""}`}
                        onClick={() => setSection("all")}
                    >
                        <span className="tab-dot all-dot" />
                        All subjects
                        <span className="subjects-tab-count">{counts.all}</span>
                    </button>

                    {SECTIONS.map(item => (
                        <button
                            type="button"
                            key={item.id}
                            className={`subjects-tab ${section === item.id ? "selected" : ""}`}
                            onClick={() => setSection(item.id)}
                        >
                            <span className={`tab-dot ${item.color}-dot`} />
                            {item.label}
                            <span className="subjects-tab-count">{counts[item.id]}</span>
                        </button>
                    ))}
                </div>

                <div className="subjects-toolbar">
                    <div className="subjects-search">
                        <Search size={18} />
                        <input
                            type="search"
                            placeholder="Search subject name, code or description..."
                            value={search}
                            onChange={event => setSearch(event.target.value)}
                        />
                        {search && (
                            <button type="button" onClick={() => setSearch("")}>
                                <X size={15} />
                            </button>
                        )}
                    </div>

                    <label className="subjects-filter">
                        <SlidersHorizontal size={16} />
                        <select
                            value={statusFilter}
                            onChange={event => setStatusFilter(event.target.value)}
                        >
                            <option value="all">All statuses</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                        <ChevronDown size={14} />
                    </label>
                </div>

                <div className="subjects-results-heading">
                    <div>
                        <h3>
                            {section === "all" ? "All subjects" : currentSection?.label}
                        </h3>
                        <span>{filteredSubjects.length} subject{filteredSubjects.length === 1 ? "" : "s"} found</span>
                    </div>
                </div>

                {loading ? (
                    <div className="subjects-loading">
                        <RefreshCw size={25} className="subjects-spin" />
                        <span>Loading subjects...</span>
                    </div>
                ) : filteredSubjects.length === 0 ? (
                    <div className="subjects-empty">
                        <div className="subjects-empty-icon"><BookOpen size={30} /></div>
                        <h3>{search ? "No matching subjects" : "No subjects found"}</h3>
                        <p>
                            {search
                                ? "Try a different search term or change the filters."
                                : "Add a subject to begin building your school's curriculum."}
                        </p>
                        {!search && (
                            <button type="button" className="subjects-primary-button" onClick={openCreate}>
                                <Plus size={17} /> Add your first subject
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="subjects-grid">
                        {filteredSubjects.map(subject => {
                            const subjectSection = SECTIONS.find(
                                item => item.id === subject.school_section
                            ) || SECTIONS[1];

                            return (
                                <article className="subject-card" key={subject.id}>
                                    <div className="subject-card-top">
                                        <div className={`subject-card-icon ${subjectSection.color}`}>
                                            <BookOpen size={21} />
                                        </div>
                                        <div className="subject-card-actions">
                                            <button
                                                type="button"
                                                title="Edit subject"
                                                onClick={() => openEdit(subject)}
                                            >
                                                <Pencil size={16} />
                                            </button>
                                            <button
                                                type="button"
                                                title="Delete subject"
                                                className="subject-delete-button"
                                                onClick={() => setDeleteTarget(subject)}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="subject-card-body">
                                        <div className="subject-code">
                                            {subject.subject_code || "NO CODE"}
                                        </div>
                                        <h3>{subject.name}</h3>
                                        <p>{subject.description || "No description provided."}</p>
                                    </div>

                                    <div className="subject-card-footer">
                                        <span className={`subject-section-badge ${subjectSection.color}`}>
                                            {subjectSection.label}
                                        </span>
                                        <span className={`subject-status ${subject.status === "active" ? "is-active" : "is-inactive"}`}>
                                            <i />
                                            {subject.status || "active"}
                                        </span>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>

            {modalOpen && (
                <div className="subjects-modal-backdrop" onMouseDown={event => {
                    if (event.target === event.currentTarget) setModalOpen(false);
                }}>
                    <section className="subjects-modal" role="dialog" aria-modal="true">
                        <div className="subjects-modal-header">
                            <div>
                                <div className="subjects-modal-icon"><BookOpen size={20} /></div>
                                <div>
                                    <h2>{editing ? "Edit subject" : "Add new subject"}</h2>
                                    <p>{editing ? "Update the subject details below." : "Enter the details for the new subject."}</p>
                                </div>
                            </div>
                            <button type="button" onClick={() => setModalOpen(false)}><X size={20} /></button>
                        </div>

                        {error && (
                            <div className="subjects-alert subjects-alert-error">
                                <AlertCircle size={16} /> {error}
                            </div>
                        )}

                        <form onSubmit={submitForm}>
                            <div className="subjects-form-grid">
                                <label className="subjects-field subjects-field-full">
                                    <span>Subject name <b>*</b></span>
                                    <input
                                        name="name"
                                        value={form.name}
                                        onChange={updateField}
                                        placeholder="e.g. Mathematics"
                                        required
                                        maxLength={150}
                                    />
                                </label>

                                <label className="subjects-field">
                                    <span>Subject code</span>
                                    <input
                                        name="subject_code"
                                        value={form.subject_code}
                                        onChange={updateField}
                                        placeholder="e.g. MAT101"
                                        maxLength={50}
                                    />
                                </label>

                                <label className="subjects-field">
                                    <span>School section <b>*</b></span>
                                    <select
                                        name="school_section"
                                        value={form.school_section}
                                        onChange={updateField}
                                        required
                                    >
                                        {SECTIONS.map(item => (
                                            <option value={item.id} key={item.id}>{item.label}</option>
                                        ))}
                                    </select>
                                </label>

                                <label className="subjects-field subjects-field-full">
                                    <span>Description</span>
                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={updateField}
                                        placeholder="Briefly describe this subject..."
                                        rows={3}
                                    />
                                </label>

                                <label className="subjects-field subjects-field-full">
                                    <span>Status</span>
                                    <select name="status" value={form.status} onChange={updateField}>
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </label>
                            </div>

                            <div className="subjects-modal-footer">
                                <button
                                    type="button"
                                    className="subjects-secondary-button"
                                    onClick={() => setModalOpen(false)}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="subjects-primary-button" disabled={saving}>
                                    {saving ? <RefreshCw size={16} className="subjects-spin" /> : <CheckCircle2 size={17} />}
                                    {saving ? "Saving..." : editing ? "Save changes" : "Create subject"}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}

            {deleteTarget && (
                <div className="subjects-modal-backdrop">
                    <section className="subjects-confirm-modal" role="dialog" aria-modal="true">
                        <div className="subjects-confirm-icon"><Trash2 size={23} /></div>
                        <h2>Delete subject?</h2>
                        <p>
                            Are you sure you want to delete <strong>{deleteTarget.name}</strong>?
                            This action cannot be undone.
                        </p>
                        <div className="subjects-modal-footer">
                            <button
                                type="button"
                                className="subjects-secondary-button"
                                onClick={() => setDeleteTarget(null)}
                                disabled={saving}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="subjects-danger-button"
                                onClick={confirmDelete}
                                disabled={saving}
                            >
                                {saving ? "Deleting..." : "Delete subject"}
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </main>
    );
}
