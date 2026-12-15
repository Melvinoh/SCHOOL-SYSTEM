import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    CalendarDays, Plus, RefreshCw, Search, X,
    BookOpen, Users, Clock3, Pencil, Trash2,
    Printer, AlertCircle, CheckCircle2, MapPin
} from "lucide-react";
import { apiRequest } from "../../services/api";
import "./Timetable.css";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const START_HOUR = 7;
const END_HOUR = 17;
const SLOT_MINUTES = 30;
const ROW_HEIGHT = 30;

const COLORS = ["blue", "purple", "teal", "orange", "pink", "indigo"];

function getClassSection(level, name = "") {
    const value = `${level || ""} ${name || ""}`
        .toLowerCase()
        .replace(/[_-]+/g, " ")
        .trim();

    // Pre-Primary classes
    if (
        /pre\s*primary|nursery|play\s*group|baby\s*class|middle\s*class|top\s*class|\bpp\s*[12]\b/i.test(value)
    ) {
        return "pre_primary";
    }

    // Supports GRD5, GRD 5, Grade 5 and Grade5
    const grade = value.match(/(?:grade|grd)\s*([1-9])\b/i);

    if (grade) {
        const number = Number(grade[1]);

        if (number >= 1 && number <= 6) return "primary";
        if (number >= 7 && number <= 9) return "jss";
    }

    if (/junior\s*secondary|junior\s*school|\bjss\b|secondary/i.test(value)) {
        return "jss";
    }

    if (/\bprimary\b/i.test(value)) {
        return "primary";
    }

    return null;
}

const toMinutes = time => {
    const [hours, minutes] = String(time || "00:00").slice(0, 5).split(":").map(Number);
    return hours * 60 + minutes;
};

const toTime = minutes =>
    `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

const formatTime = time => {
    const [hours, minutes] = String(time || "00:00").slice(0, 5).split(":").map(Number);
    return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours >= 12 ? "PM" : "AM"}`;
};

const getColor = session => {
    const value = String(session.subjectId || session.subjectName || "");
    let hash = 0;
    for (let i = 0; i < value.length; i++) {
        hash = value.charCodeAt(i) + ((hash << 5) - hash);
    }
    return COLORS[Math.abs(hash) % COLORS.length];
};

const emptyForm = () => ({
    classId: "",
    subjectId: "",
    teacherId: "",
    day: "Monday",
    startTime: "08:00",
    endTime: "09:00",
    room: "",
    academicYear: String(new Date().getFullYear()),
    term: "Term 1",
    lessonType: "lesson"
});

function LessonModal({
    open,
    initial,
    options,
    saving,
    error,
    onClose,
    onSave,
    onDelete
}) {
    const [form, setForm] = useState(emptyForm);
    const editing = Boolean(initial?.id);

    useEffect(() => {
        if (!open) return;
        setForm(initial ? {
            ...emptyForm(),
            ...initial,
            classId: String(initial.classId || ""),
            subjectId: String(initial.subjectId || ""),
            teacherId: String(initial.teacherId || "")
        } : emptyForm());
    }, [open, initial]);

    if (!open) return null;

    const change = event => {
        const { name, value } = event.target;

        if (name === "classId") {
            const selectedClass = options.classes.find(
                item => String(item.id) === String(value)
            );
            const selectedSection = selectedClass
                ? getClassSection(selectedClass.level, selectedClass.name)
                : null;

            setForm(previous => {
                const currentSubject = options.subjects.find(
                    item => String(item.id) === String(previous.subjectId)
                );

                const keepSubject = currentSubject &&
                    selectedSection &&
                    currentSubject.school_section === selectedSection;

                return {
                    ...previous,
                    classId: value,
                    subjectId: keepSubject ? previous.subjectId : ""
                };
            });
            return;
        }

        setForm(previous => ({ ...previous, [name]: value }));
    };

    const selectedClass = options.classes.find(
        item => String(item.id) === String(form.classId)
    );
    const selectedSection = selectedClass
        ? getClassSection(selectedClass.level, selectedClass.name)
        : null;

    const availableSubjects = selectedSection
        ? options.subjects.filter(
            item => item.school_section === selectedSection
        )
        : [];

    const submit = event => {
        event.preventDefault();
        onSave(form);
    };

    return (
        <div className="tt-modal-overlay" onMouseDown={e => {
            if (e.target === e.currentTarget && !saving) onClose();
        }}>
            <section className="tt-modal" role="dialog" aria-modal="true">
                <div className="tt-modal-header">
                    <div className="tt-modal-heading">
                        <span className="tt-modal-icon"><CalendarDays size={20} /></span>
                        <div>
                            <h2>{editing ? "Edit lesson" : "Create lesson"}</h2>
                            <p>{editing ? "Update this class session." : "Add a lesson to the weekly timetable."}</p>
                        </div>
                    </div>
                    <button className="tt-icon-button" type="button" onClick={onClose}>
                        <X size={19} />
                    </button>
                </div>

                <form onSubmit={submit}>
                    <div className="tt-modal-body">
                        {error && <div className="tt-form-error"><AlertCircle size={17} />{error}</div>}

                        <div className="tt-form-grid">
                            <div className="tt-field">
                                <label>Class</label>
                                <select name="classId" value={form.classId} onChange={change} required>
                                    <option value="">Select class</option>
                                    {options.classes.map(item => (
                                        <option key={item.id} value={item.id}>{item.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="tt-field">
                                <label>Subject</label>
                                <select
                                    name="subjectId"
                                    value={form.subjectId}
                                    onChange={change}
                                    required
                                    disabled={!form.classId || availableSubjects.length === 0}
                                >
                                    <option value="">
                                        {!form.classId
                                            ? "Select a class first"
                                            : availableSubjects.length
                                                ? "Select subject"
                                                : "No subjects for this section"}
                                    </option>
                                    {availableSubjects.map(item => (
                                        <option key={item.id} value={item.id}>
                                            {item.subject_code ? `${item.subject_code} — ` : ""}{item.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="tt-field tt-field-full">
                                <label>Teacher</label>
                                <select name="teacherId" value={form.teacherId} onChange={change} required>
                                    <option value="">Select teacher</option>
                                    {options.teachers.map(item => (
                                        <option key={item.id} value={item.id}>
                                            {item.first_name} {item.second_name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="tt-field">
                                <label>Day</label>
                                <select name="day" value={form.day} onChange={change}>
                                    {DAYS.map(day => <option key={day}>{day}</option>)}
                                </select>
                            </div>

                            <div className="tt-field">
                                <label>Lesson type</label>
                                <select name="lessonType" value={form.lessonType} onChange={change}>
                                    <option value="lesson">Normal lesson</option>
                                    <option value="break">Break</option>
                                    <option value="activity">Activity</option>
                                </select>
                            </div>

                            <div className="tt-field">
                                <label>Start time</label>
                                <input type="time" name="startTime" value={form.startTime} onChange={change} required />
                            </div>

                            <div className="tt-field">
                                <label>End time</label>
                                <input type="time" name="endTime" value={form.endTime} onChange={change} required />
                            </div>

                            <div className="tt-field">
                                <label>Academic year</label>
                                <input name="academicYear" value={form.academicYear} onChange={change} placeholder="2026" required />
                            </div>

                            <div className="tt-field">
                                <label>School term</label>
                                <select name="term" value={form.term} onChange={change}>
                                    <option>Term 1</option>
                                    <option>Term 2</option>
                                    <option>Term 3</option>
                                </select>
                            </div>

                            <div className="tt-field tt-field-full">
                                <label>Classroom / Venue</label>
                                <input name="room" value={form.room || ""} onChange={change} placeholder="e.g. Room 2" />
                            </div>
                        </div>
                    </div>

                    <div className="tt-modal-footer">
                        {editing && (
                            <button type="button" className="tt-delete-button" onClick={onDelete} disabled={saving}>
                                <Trash2 size={16} /> Delete lesson
                            </button>
                        )}
                        <div className="tt-modal-actions">
                            <button type="button" className="tt-secondary-button" onClick={onClose} disabled={saving}>Cancel</button>
                            <button
                                type="submit"
                                className="tt-primary-button"
                                disabled={saving || !form.classId || !form.subjectId || !form.teacherId || form.startTime >= form.endTime}
                            >
                                {saving ? <RefreshCw className="tt-spin" size={16} /> : <CheckCircle2 size={16} />}
                                {editing ? "Save changes" : "Create lesson"}
                            </button>
                        </div>
                    </div>
                </form>
            </section>
        </div>
    );
}

export default function Timetable() {
    const [sessions, setSessions] = useState([]);
    const [options, setOptions] = useState({ classes: [], subjects: [], teachers: [] });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [modalError, setModalError] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [selected, setSelected] = useState(null);
    const [search, setSearch] = useState("");
    const [classFilter, setClassFilter] = useState("all");
    const [teacherFilter, setTeacherFilter] = useState("all");
    const [termFilter, setTermFilter] = useState("all");

    const loadData = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const [timetable, optionResponse] = await Promise.all([
                apiRequest("/timetable"),
                apiRequest("/timetable/options")
            ]);
            setSessions(timetable.data || []);
            setOptions(optionResponse.data || { classes: [], subjects: [], teachers: [] });
        } catch (err) {
            setError(err.message || "Unable to load the timetable.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadData(); }, [loadData]);

    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase();
        return sessions.filter(item => {
            if (classFilter !== "all" && String(item.classId) !== classFilter) return false;
            if (teacherFilter !== "all" && String(item.teacherId) !== teacherFilter) return false;
            if (termFilter !== "all" && item.term !== termFilter) return false;
            const searchable = [
                item.className, item.subjectName, item.subjectCode,
                item.teacherName, item.room
            ].join(" ").toLowerCase();
            return !query || searchable.includes(query);
        });
    }, [sessions, search, classFilter, teacherFilter, termFilter]);

    const openCreate = (day = "Monday", time = "08:00") => {
        setSelected({ ...emptyForm(), day, startTime: time, endTime: toTime(toMinutes(time) + 60) });
        setModalError("");
        setModalOpen(true);
    };

    const openEdit = session => {
        setSelected({ ...session });
        setModalError("");
        setModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;
        setModalOpen(false);
        setSelected(null);
        setModalError("");
    };

    const saveLesson = async form => {
        setSaving(true);
        setModalError("");
        try {
            const payload = {
                ...form,
                classId: Number(form.classId),
                subjectId: Number(form.subjectId),
                teacherId: Number(form.teacherId)
            };

            if (selected?.id) {
                await apiRequest(`/timetable/${selected.id}`, {
                    method: "PUT",
                    body: JSON.stringify(payload)
                });
            } else {
                await apiRequest("/timetable", {
                    method: "POST",
                    body: JSON.stringify(payload)
                });
            }

            setModalOpen(false);
            setSelected(null);
            await loadData();
        } catch (err) {
            setModalError(err.message || "Unable to save this lesson.");
        } finally {
            setSaving(false);
        }
    };

    const deleteLesson = async () => {
        if (!selected?.id || !window.confirm("Delete this timetable lesson?")) return;
        setSaving(true);
        setModalError("");
        try {
            await apiRequest(`/timetable/${selected.id}`, { method: "DELETE" });
            setModalOpen(false);
            setSelected(null);
            await loadData();
        } catch (err) {
            setModalError(err.message || "Unable to delete this lesson.");
        } finally {
            setSaving(false);
        }
    };

    const timeRows = [];
    for (let minute = START_HOUR * 60; minute < END_HOUR * 60; minute += SLOT_MINUTES) {
        timeRows.push(toTime(minute));
    }

    const daySessions = day => filtered.filter(item => item.day === day);

    const position = session => ({
        top: ((toMinutes(session.startTime) - START_HOUR * 60) / SLOT_MINUTES) * ROW_HEIGHT,
        height: Math.max(ROW_HEIGHT, ((toMinutes(session.endTime) - toMinutes(session.startTime)) / SLOT_MINUTES) * ROW_HEIGHT)
    });

    const printPage = () => window.print();

    return (
        <div className="timetable-page">
            <section className="tt-hero">
                <div className="tt-hero-overlay">
                    <div className="tt-hero-copy">
                        <span className="tt-hero-eyebrow">
                            PCEA ACADEMY · ACADEMIC MANAGEMENT
                        </span>
                        <h1>Build a smarter school week.</h1>
                        <p>
                            Plan lessons, coordinate teachers and keep every
                            class on schedule.
                        </p>
                    </div>

                    <div className="tt-hero-actions">
                        <button
                            className="tt-hero-glass"
                            type="button"
                            onClick={loadData}
                            disabled={loading}
                        >
                            <RefreshCw size={16} className={loading ? "tt-spin" : ""} />
                            <span>Refresh</span>
                        </button>

                        <button
                            className="tt-hero-glass"
                            type="button"
                            onClick={printPage}
                        >
                            <Printer size={16} />
                            <span>Print</span>
                        </button>

                        <button
                            className="tt-hero-add"
                            type="button"
                            onClick={() => openCreate()}
                        >
                            <Plus size={18} />
                            <span>Add lesson</span>
                        </button>
                    </div>
                </div>
            </section>

            <div className="tt-summary-grid">
                <div className="tt-summary-card">
                    <span className="tt-summary-icon blue"><CalendarDays size={19} /></span>
                    <div><strong>{filtered.length}</strong><span>Scheduled lessons</span></div>
                </div>
                <div className="tt-summary-card">
                    <span className="tt-summary-icon purple"><BookOpen size={19} /></span>
                    <div><strong>{new Set(filtered.map(item => item.subjectId)).size}</strong><span>Subjects scheduled</span></div>
                </div>
                <div className="tt-summary-card">
                    <span className="tt-summary-icon teal"><Users size={19} /></span>
                    <div><strong>{new Set(filtered.map(item => item.teacherId)).size}</strong><span>Teachers assigned</span></div>
                </div>
            </div>

            <section className="tt-toolbar">
                <div>
                    <h2>Weekly schedule</h2>
                    <p>Select an empty time slot to add a lesson. Select a lesson to edit it.</p>
                </div>
                <div className="tt-filters">
                    <label className="tt-search">
                        <Search size={16} />
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search lessons..." />
                    </label>
                    <select value={classFilter} onChange={e => setClassFilter(e.target.value)}>
                        <option value="all">All classes</option>
                        {options.classes.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                    </select>
                    <select value={teacherFilter} onChange={e => setTeacherFilter(e.target.value)}>
                        <option value="all">All teachers</option>
                        {options.teachers.map(item => <option key={item.id} value={item.id}>{item.first_name} {item.second_name}</option>)}
                    </select>
                    <select value={termFilter} onChange={e => setTermFilter(e.target.value)}>
                        <option value="all">All terms</option>
                        <option>Term 1</option><option>Term 2</option><option>Term 3</option>
                    </select>
                    <button className="tt-refresh-button" onClick={loadData} title="Refresh"><RefreshCw size={16} /></button>
                </div>
            </section>

            <div className="tt-legend">
                <span><i className="legend-dot blue" /> Lessons</span>
                <span><i className="legend-dot purple" /> Different subjects</span>
                <span><i className="legend-dot teal" /> Scheduled sessions</span>
                <span className="tt-legend-note"><Clock3 size={14} /> 30-minute time slots</span>
            </div>

            {error && <div className="tt-error-banner"><AlertCircle size={17} />{error}<button onClick={loadData}>Try again</button></div>}

            <div className="tt-calendar-card">
                {loading ? (
                    <div className="tt-loading"><RefreshCw className="tt-spin" size={24} />Loading timetable...</div>
                ) : (
                    <div className="tt-calendar-layout">
                        <div className="tt-time-column">
                            <div className="tt-time-header">TIME</div>
                            {timeRows.map(time => (
                                <div className="tt-time-label" key={time} style={{ height: ROW_HEIGHT }}>
                                    {toMinutes(time) % 60 === 0 ? formatTime(time) : ""}
                                </div>
                            ))}
                        </div>

                        <div className="tt-days-scroll">
                            <div className="tt-days-grid">
                                {DAYS.map(day => (
                                    <div className="tt-day-column" key={day}>
                                        <div className="tt-day-header"><span>{day.slice(0, 3)}</span><small>{day}</small></div>
                                        <div className="tt-day-track">
                                            {timeRows.map(time => (
                                                <button
                                                    key={`${day}-${time}`}
                                                    className="tt-empty-cell"
                                                    style={{ height: ROW_HEIGHT }}
                                                    onClick={() => openCreate(day, time)}
                                                    aria-label={`Add lesson ${day} ${time}`}
                                                ><Plus size={12} /></button>
                                            ))}
                                            {daySessions(day).map(session => {
                                                const pos = position(session);
                                                return (
                                                    <button
                                                        key={session.id}
                                                        className={`tt-session-card ${getColor(session)}`}
                                                        style={{ top: pos.top, height: pos.height }}
                                                        onClick={() => openEdit(session)}
                                                        title={`${session.subjectName} · ${session.className}`}
                                                    >
                                                        <strong>{session.subjectCode || session.subjectName}</strong>
                                                        <span className="tt-session-name">{session.subjectName}</span>
                                                        <small>{formatTime(session.startTime)} – {formatTime(session.endTime)}</small>
                                                        {pos.height >= 65 && <small className="tt-session-detail">{session.className} · {session.teacherName}</small>}
                                                        {pos.height >= 95 && session.room && <small className="tt-session-detail">{session.room}</small>}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {!loading && !error && filtered.length === 0 && (
                    <div className="tt-empty-state">
                        <CalendarDays size={30} />
                        <strong>No lessons found</strong>
                        <span>Add a lesson or change your filters.</span>
                        <button className="tt-primary-button" onClick={() => openCreate()}><Plus size={16} /> Add first lesson</button>
                    </div>
                )}
            </div>

            <div className="tt-bottom-note"><MapPin size={14} /> PCEA Academy · School timetable management</div>

            <LessonModal
                open={modalOpen}
                initial={selected}
                options={options}
                saving={saving}
                error={modalError}
                onClose={closeModal}
                onSave={saveLesson}
                onDelete={deleteLesson}
            />
        </div>
    );
}
