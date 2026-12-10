import React, { useEffect, useState } from "react";
import {
    Plus, Search, Users, Pencil, Trash2, X, RefreshCw,
    UserRound, Mail, Phone, BriefcaseBusiness, MapPin
} from "lucide-react";
import { apiRequest } from "../services/api";
import FormField from "../components/FormField.jsx";

const emptyForm = {
    first_name: "",
    second_name: "",
    email: "",
    phone: "",
    occupation: "",
    address: "",
    status: "active"
};

export default function Parents() {
    const [parents, setParents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({ ...emptyForm });
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [createdParentCode, setCreatedParentCode] = useState("");
    const [copyMessage, setCopyMessage] = useState("");

    async function loadParents() {
        setLoading(true);
        setError("");

        try {
            const result = await apiRequest("/parents");
            setParents(result.data || []);
        } catch (err) {
            setError(err.message || "Unable to load parent records.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadParents();
    }, []);

    function updateField(event) {
        const { name, value } = event.target;
        setForm(previous => ({ ...previous, [name]: value }));
    }

    function resetForm() {
        setEditingId(null);
        setForm({ ...emptyForm });
    }

    function openEditForm(parent) {
        setEditingId(parent.id);
        setForm({
            first_name: parent.first_name || "",
            second_name: parent.second_name || "",
            email: parent.email || "",
            phone: parent.phone || "",
            occupation: parent.occupation || "",
            address: parent.address || "",
            status: parent.status || "active"
        });
        setMessage("");
        setError("");
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setSaving(true);
        setError("");
        setMessage("");

        try {
            if (editingId) {
                await apiRequest(`/parents/${editingId}`, {
                    method: "PUT",
                    body: JSON.stringify(form)
                });
                setMessage("Parent record updated successfully.");
            } else {
                const result = await apiRequest("/parents", {
                    method: "POST",
                    body: JSON.stringify(form)
                });
                setCreatedParentCode(result.data?.parent_code || "");
                setCopyMessage("");
                setMessage("Parent registered successfully. Parent code generated.");
            }

            resetForm();
            await loadParents();
        } catch (err) {
            setError(err.message || "Unable to save parent.");
        } finally {
            setSaving(false);
        }
    }

    async function copyParentCode() {
        if (!createdParentCode) return;

        try {
            await navigator.clipboard.writeText(createdParentCode);
            setCopyMessage("Parent code copied.");
        } catch (err) {
            setCopyMessage("Copy failed. Please copy the code manually.");
        }
    }

    async function deleteParent(parent) {
        const confirmed = window.confirm(
            `Delete ${parent.first_name} ${parent.second_name}? This action cannot be undone.`
        );

        if (!confirmed) return;

        setError("");
        setMessage("");

        try {
            await apiRequest(`/parents/${parent.id}`, {
                method: "DELETE"
            });
            setMessage("Parent record deleted successfully.");
            await loadParents();
        } catch (err) {
            setError(err.message || "Unable to delete parent.");
        }
    }

    const filteredParents = parents.filter(parent => {
        const text = [
            parent.first_name,
            parent.second_name,
            parent.email,
            parent.phone,
            parent.occupation
        ].join(" ").toLowerCase();

        return text.includes(search.toLowerCase());
    });

    return (
        <div className="students-page parents-page">
            <section className="parent-brand-banner">
                <div className="school-logo">S</div>
                <div>
                    <h2>PCEA Academy</h2>
                    <p>Excellence in Education</p>
                </div>
                <div className="parent-brand-message">
                    <strong>Parent Management</strong>
                    <span>Connect families with the school community.</span>
                </div>
            </section>

            <div className="students-heading">
                <div>
                    <span className="students-eyebrow">SCHOOL COMMUNITY</span>
                    <h1>Parents</h1>
                    <p>Register and manage parent and guardian records.</p>
                </div>
                <div className="parent-total">
                    <Users size={19} />
                    <span>{parents.length} Parents</span>
                </div>
            </div>

            {message && <div className="student-message success">{message}</div>}
            {error && <div className="student-message error">{error}</div>}

            {createdParentCode && (
                <section className="parent-code-success">
                    <div>
                        <span>PARENT SYSTEM CODE</span>
                        <strong>{createdParentCode}</strong>
                        <p>Keep this four-digit code safe. It is assigned to this parent.</p>
                        {copyMessage && <small>{copyMessage}</small>}
                    </div>
                    <button type="button" onClick={copyParentCode}>
                        {copyMessage === "Parent code copied." ? "✓ Copied" : "Copy code"}
                    </button>
                </section>
            )}

            <section className="student-form-panel parent-form-panel">
                <div className="student-form-heading">
                    <div>
                        <h2>{editingId ? "Edit Parent" : "Create Parent"}</h2>
                        <p>Enter the parent's personal and contact information.</p>
                    </div>
                    {editingId && (
                        <button
                            className="student-close-btn"
                            type="button"
                            onClick={resetForm}
                            aria-label="Cancel editing"
                        >
                            <X size={20} />
                        </button>
                    )}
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

                        <FormField label="Email Address" value={form.email}>
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={updateField}
                                placeholder=" "
                            />
                        </FormField>

                        <FormField label="Phone Number" value={form.phone}>
                            <input
                                type="tel"
                                name="phone"
                                value={form.phone}
                                onChange={updateField}
                                placeholder=" "
                            />
                        </FormField>

                        <FormField label="Occupation" value={form.occupation}>
                            <input
                                name="occupation"
                                value={form.occupation}
                                onChange={updateField}
                                placeholder=" "
                            />
                        </FormField>

                        <FormField label="Address" value={form.address}>
                            <input
                                name="address"
                                value={form.address}
                                onChange={updateField}
                                placeholder=" "
                            />
                        </FormField>

                        <FormField label="Parent Status" value={form.status}>
                            <select
                                name="status"
                                value={form.status}
                                onChange={updateField}
                            >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </FormField>
                    </div>

                    <div className="student-form-actions">
                        {editingId && (
                            <button
                                type="button"
                                className="student-cancel-btn"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>
                        )}
                        <button
                            type="submit"
                            className="student-primary-btn"
                            disabled={saving}
                        >
                            <Plus size={17} />
                            {saving
                                ? "Saving..."
                                : editingId
                                    ? "Save Changes"
                                    : "Create Parent"}
                        </button>
                    </div>
                </form>
            </section>

            <section className="student-records-panel">
                <div className="student-records-heading">
                    <div>
                        <h2>Parent Records</h2>
                        <p>{filteredParents.length} records found</p>
                    </div>
                    <button
                        className="student-refresh-btn"
                        onClick={loadParents}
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
                        aria-label="Search parents"
                    />
                </div>

                {loading ? (
                    <div className="student-empty">
                        <RefreshCw size={24} />
                        <p>Loading parent records...</p>
                    </div>
                ) : filteredParents.length === 0 ? (
                    <div className="student-empty">
                        <Users size={32} />
                        <strong>No parents found</strong>
                        <p>
                            {search
                                ? "Try another search."
                                : "Create your first parent record using the form above."}
                        </p>
                    </div>
                ) : (
                    <div className="student-table-wrap">
                        <table className="student-table">
                            <thead>
                                <tr>
                                    <th>Parent</th>
                                    <th>Parent Code</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Occupation</th>
                                    <th>Address</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredParents.map(parent => (
                                    <tr key={parent.id}>
                                        <td>
                                            <div className="student-name-cell">
                                                <div className="student-avatar">
                                                    {parent.first_name?.charAt(0)}
                                                </div>
                                                <strong>
                                                    {parent.first_name} {parent.second_name}
                                                </strong>
                                            </div>
                                        </td>
                                        <td>
                                            <strong className="parent-code-cell">
                                                {parent.parent_code || "—"}
                                            </strong>
                                        </td>
                                        <td>{parent.email || "—"}</td>
                                        <td>{parent.phone || "—"}</td>
                                        <td>{parent.occupation || "—"}</td>
                                        <td>{parent.address || "—"}</td>
                                        <td>
                                            <span className={`student-status ${parent.status}`}>
                                                {parent.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="student-row-actions">
                                                <button
                                                    onClick={() => openEditForm(parent)}
                                                    title="Edit parent"
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button
                                                    className="delete"
                                                    onClick={() => deleteParent(parent)}
                                                    title="Delete parent"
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
