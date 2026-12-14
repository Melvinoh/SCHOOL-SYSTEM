import React, { useEffect, useMemo, useState } from "react";
import {
    ShieldCheck, UserPlus, Search, Mail, Phone, Users,
    CheckCircle2, Clock3, X, Copy, Send, LockKeyhole,
    RefreshCw, SlidersHorizontal, KeyRound, AlertCircle,
    Check, UserRound
} from "lucide-react";
import { apiRequest } from "../services/api";
import "../styles/Administrators.css";

const groups = {
    "People": ["view_students","edit_students","view_teachers","edit_teachers","view_parents","edit_parents","view_staff","edit_staff"],
    "Academic": ["view_classes","create_classes","edit_classes","delete_classes","view_subjects","create_subjects","edit_subjects","delete_subjects","view_attendance","create_attendance","edit_attendance","delete_attendance","view_examinations","create_examinations","edit_examinations","delete_examinations","view_academic_calendar","manage_academic_calendar","manage_student_promotions"],
    "Finance": ["view_fees","create_fees","edit_fees","delete_fees"],
    "Communication": ["view_reports","view_communication","create_communication","edit_communication","delete_communication"],
    "Administration": ["view_administrators","edit_administrators","manage_permissions"]
};

const labels = key => key.replaceAll("_", " ").replace(/\b\w/g, c => c.toUpperCase());
const rows = result => Array.isArray(result) ? result : result?.data?.data || result?.data || [];

export default function Administrators({ darkMode = false }) {
    const [admins, setAdmins] = useState([]);
    const [permissions, setPermissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState("");
    const [modal, setModal] = useState("");
    const [selected, setSelected] = useState(null);
    const [selectedPermissions, setSelectedPermissions] = useState([]);
    const [invitationUrl, setInvitationUrl] = useState("");
    const [notice, setNotice] = useState("");
    const [error, setError] = useState(false);
    const [form, setForm] = useState({
        first_name: "", second_name: "", email: "", phone: "", gender: ""
    });

    const load = async () => {
        setLoading(true);
        try {
            const [a, p] = await Promise.all([
                apiRequest("/administrators"),
                apiRequest("/permissions")
            ]);
            setAdmins(rows(a));
            setPermissions(rows(p));
        } catch (e) {
            setNotice(e.message);
            setError(true);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const available = useMemo(
        () => permissions.map(p => p.permission_key),
        [permissions]
    );

    const filtered = admins.filter(a =>
        `${a.first_name} ${a.second_name} ${a.email} ${a.phone}`
            .toLowerCase().includes(search.toLowerCase())
    );

    const active = admins.filter(a => a.account_status === "active").length;

    const notify = (message, isError = false) => {
        setNotice(message);
        setError(isError);
    };

    const openCreate = () => {
        setForm({ first_name:"", second_name:"", email:"", phone:"", gender:"" });
        setSelectedPermissions([]);
        setInvitationUrl("");
        setModal("create");
        setNotice("");
    };

    const openEdit = async admin => {
        setSelected(admin);
        setSelectedPermissions([]);
        setModal("edit");
        try {
            const result = await apiRequest(`/permissions/user/${admin.id}`);
            setSelectedPermissions(rows(result).map(p => p.permission_key));
        } catch (e) {
            notify(e.message, true);
        }
    };

    const toggle = key => {
        setSelectedPermissions(current =>
            current.includes(key)
                ? current.filter(p => p !== key)
                : [...current, key]
        );
    };

    const toggleGroup = keys => {
        const all = keys.every(k => selectedPermissions.includes(k));
        setSelectedPermissions(current =>
            all ? current.filter(k => !keys.includes(k))
                : [...new Set([...current, ...keys])]
        );
    };

    const createInvitation = async e => {
        e.preventDefault();
        if (!selectedPermissions.length) {
            notify("Select at least one permission.", true);
            return;
        }

        setSaving(true);
        try {
            const result = await apiRequest("/administrators/invitations", {
                method: "POST",
                body: JSON.stringify({
                    ...form,
                    permissionKeys: selectedPermissions
                })
            });
            const url = result?.data?.invitationUrl ||
                result?.invitationUrl || result?.data?.url;

            if (!url) throw new Error("The server did not return an invitation link.");

            setInvitationUrl(url);
            notify("Invitation created successfully.");
            load();
        } catch (e) {
            notify(e.message, true);
        } finally {
            setSaving(false);
        }
    };

    const savePermissions = async () => {
        if (!selectedPermissions.length) {
            notify("An administrator must retain at least one permission.", true);
            return;
        }

        setSaving(true);
        try {
            await apiRequest(`/permissions/user/${selected.id}`, {
                method: "PUT",
                body: JSON.stringify({ permissionKeys: selectedPermissions })
            });
            setModal("");
            notify("Permissions updated.");
            load();
        } catch (e) {
            notify(e.message, true);
        } finally {
            setSaving(false);
        }
    };

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(invitationUrl);
            notify("Invitation link copied.");
        } catch {
            notify("Could not copy the link. Copy it manually.", true);
        }
    };

    return (
        <main className={`ad-page ${darkMode ? "ad-dark" : ""}`}>
            <section className="ad-hero">
                <div>
                    <span className="ad-eyebrow"><ShieldCheck size={14}/> PCEA ACADEMY · ACCESS CONTROL</span>
                    <h1>Administrators</h1>
                    <p>Manage your leadership team, administrator accounts and system permissions.</p>
                    <div className="ad-hero-meta">
                        <span><LockKeyhole size={14}/> Secure access</span>
                        <span><CheckCircle2 size={14}/> Permission management</span>
                    </div>
                </div>
                <div className="ad-hero-icon"><ShieldCheck size={65}/></div>
            </section>

            {notice && (
                <div className={`ad-notice ${error ? "is-error" : ""}`}>
                    {error ? <AlertCircle size={17}/> : <CheckCircle2 size={17}/>}
                    <span>{notice}</span>
                    <button onClick={() => setNotice("")}><X size={16}/></button>
                </div>
            )}

            <section className="ad-stats">
                <article><Users/><span>Total administrators</span><strong>{admins.length}</strong></article>
                <article><CheckCircle2/><span>Active accounts</span><strong>{active}</strong></article>
                <article><Clock3/><span>Other statuses</span><strong>{admins.length-active}</strong></article>
                <article><KeyRound/><span>Available permissions</span><strong>{available.length}</strong></article>
            </section>

            <section className="ad-directory">
                <div className="ad-heading">
                    <div>
                        <small>SCHOOL LEADERSHIP</small>
                        <h2>Administrator directory</h2>
                        <p>View accounts and manage their permissions.</p>
                    </div>
                    <button className="ad-primary" onClick={openCreate}>
                        <UserPlus size={17}/> Add administrator
                    </button>
                </div>

                <div className="ad-toolbar">
                    <label className="ad-search">
                        <Search size={18}/>
                        <input value={search} onChange={e => setSearch(e.target.value)}
                            placeholder="Search administrators..."/>
                    </label>
                    <button className="ad-refresh" onClick={load}><RefreshCw size={17}/></button>
                </div>

                <div className="ad-table-wrap">
                    <table className="ad-table">
                        <thead>
                            <tr><th>ADMINISTRATOR</th><th>CONTACT</th><th>STATUS</th><th>DATE ADDED</th><th></th></tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" className="ad-empty">Loading administrators...</td></tr>
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan="5" className="ad-empty">No administrators found.</td></tr>
                            ) : filtered.map(a => (
                                <tr key={a.id}>
                                    <td>
                                        <div className="ad-person">
                                            <div className="ad-avatar">
                                                {(a.first_name?.[0] || "") + (a.second_name?.[0] || "")}
                                            </div>
                                            <div><strong>{a.first_name} {a.second_name}</strong><small>Administrator</small></div>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="ad-contact">
                                            <span><Mail size={13}/>{a.email || "No email"}</span>
                                            <span><Phone size={13}/>{a.phone || "No phone"}</span>
                                        </div>
                                    </td>
                                    <td><span className={`ad-status ${String(a.account_status || "").toLowerCase()}`}>{a.account_status || "Unknown"}</span></td>
                                    <td>{a.created_at ? new Date(a.created_at).toLocaleDateString() : "—"}</td>
                                    <td>
                                        {Number(a.is_main_admin) === 1 ? (
                                            <span className="ad-protected" title="Main Administrator permissions cannot be changed">
                                                <LockKeyhole size={14}/> Protected
                                            </span>
                                        ) : (
                                            <button className="ad-action" onClick={() => openEdit(a)} title="Manage permissions">
                                                <SlidersHorizontal size={17}/>
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <footer className="ad-footer">Showing {filtered.length} of {admins.length} administrators</footer>
            </section>

            {modal && (
                <div className="ad-backdrop" onMouseDown={e => {
                    if (e.target === e.currentTarget) setModal("");
                }}>
                    <section className="ad-modal">
                        <header className="ad-modal-head">
                            <div><ShieldCheck size={23}/></div>
                            <section>
                                <small>ADMINISTRATOR ACCESS</small>
                                <h2>{modal === "create" ? "Invite administrator" : "Manage permissions"}</h2>
                                <p>{modal === "create" ? "Create an invitation and assign access." : `${selected?.first_name} ${selected?.second_name}`}</p>
                            </section>
                            <button onClick={() => setModal("")}><X/></button>
                        </header>

                        {modal === "create" && !invitationUrl && (
                            <form onSubmit={createInvitation}>
                                <div className="ad-modal-body">
                                    <h3><UserRound size={16}/> Personal information</h3>
                                    <div className="ad-fields">
                                        <label>First name<input required value={form.first_name} onChange={e => setForm({...form,first_name:e.target.value})}/></label>
                                        <label>Second name<input required value={form.second_name} onChange={e => setForm({...form,second_name:e.target.value})}/></label>
                                        <label>Email<input required type="email" value={form.email} onChange={e => setForm({...form,email:e.target.value})}/></label>
                                        <label>Phone<input required value={form.phone} onChange={e => setForm({...form,phone:e.target.value})}/></label>
                                        <label>Gender<select required value={form.gender} onChange={e => setForm({...form,gender:e.target.value})}><option value="">Select gender</option><option>Male</option><option>Female</option><option>Other</option></select></label>
                                    </div>
                                    <div className="ad-perm-title">
                                        <h3><KeyRound size={16}/> Assign permissions</h3>
                                        <div><button type="button" onClick={() => setSelectedPermissions(available)}>Select all</button><button type="button" onClick={() => setSelectedPermissions([])}>Clear</button></div>
                                    </div>
                                    <p className="ad-count">{selectedPermissions.length} permissions selected</p>
                                    {Object.entries(groups).map(([group, keys]) => {
                                        const existing = keys.filter(k => available.includes(k));
                                        if (!existing.length) return null;
                                        return <div className="ad-perm-group" key={group}>
                                            <div className="ad-group-title">
                                                <strong>{group}</strong>
                                                <button type="button" onClick={() => toggleGroup(existing)}>Select / clear</button>
                                            </div>
                                            <div className="ad-perm-list">
                                                {existing.map(key => <label key={key}>
                                                    <input type="checkbox" checked={selectedPermissions.includes(key)} onChange={() => toggle(key)}/>
                                                    <span>{labels(key)}</span>
                                                </label>)}
                                            </div>
                                        </div>;
                                    })}
                                    <div className="ad-security"><LockKeyhole size={17}/> The recipient will receive an invitation link and set their own password.</div>
                                </div>
                                <footer className="ad-modal-footer">
                                    <button type="button" className="ad-cancel" onClick={() => setModal("")}>Cancel</button>
                                    <button className="ad-primary" disabled={saving}><Send size={16}/>{saving ? "Creating..." : "Create invitation"}</button>
                                </footer>
                            </form>
                        )}

                        {modal === "create" && invitationUrl && (
                            <div className="ad-success">
                                <CheckCircle2 size={42}/>
                                <h3>Invitation created</h3>
                                <p>Share this link with {form.email} so they can set their password.</p>
                                <div className="ad-link"><input readOnly value={invitationUrl}/><button onClick={copyLink}><Copy size={16}/> Copy</button></div>
                                <button className="ad-primary" onClick={() => setModal("")}>Done</button>
                            </div>
                        )}

                        {modal === "edit" && (
                            <>
                                <div className="ad-modal-body">
                                    <div className="ad-perm-title">
                                        <h3><KeyRound size={16}/> Assigned permissions</h3>
                                        <div><button onClick={() => setSelectedPermissions(available)}>Select all</button><button onClick={() => setSelectedPermissions([])}>Clear</button></div>
                                    </div>
                                    <p className="ad-count">{selectedPermissions.length} permissions selected</p>
                                    {Object.entries(groups).map(([group, keys]) => {
                                        const existing = keys.filter(k => available.includes(k));
                                        if (!existing.length) return null;
                                        return <div className="ad-perm-group" key={group}>
                                            <div className="ad-group-title"><strong>{group}</strong><button onClick={() => toggleGroup(existing)}>Select / clear</button></div>
                                            <div className="ad-perm-list">
                                                {existing.map(key => <label key={key}>
                                                    <input type="checkbox" checked={selectedPermissions.includes(key)} onChange={() => toggle(key)}/>
                                                    <span>{labels(key)}</span>
                                                </label>)}
                                            </div>
                                        </div>;
                                    })}
                                    <div className="ad-security"><LockKeyhole size={17}/> Keep at least one permission assigned.</div>
                                </div>
                                <footer className="ad-modal-footer">
                                    <button className="ad-cancel" onClick={() => setModal("")}>Cancel</button>
                                    <button className="ad-primary" disabled={saving} onClick={savePermissions}>{saving ? "Saving..." : "Save permissions"}</button>
                                </footer>
                            </>
                        )}
                    </section>
                </div>
            )}
        </main>
    );
}
