
import React, { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    Settings2,
    Save,
    Plus,
    Trash2,
    CheckCircle2,
    Clock3,
    Lock,
    BookOpen,
    AlertCircle,
    GraduationCap,
    ChevronDown,
    CalendarRange,
    CalendarCheck,
    Sparkles,
    Sun,
    RotateCcw,
    X,
    ShieldCheck
} from "lucide-react";

import "../styles/AcademicYearSettings.css";

function getNairobiDate() {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Africa/Nairobi",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const values = {};
    parts.forEach(part => {
        values[part.type] = part.value;
    });

    return `${values.year}-${values.month}-${values.day}`;
}

function getDateStatus(start, end, today) {
    if (today < start) return "Upcoming";
    if (today > end) return "Completed";
    return "Ongoing";
}

function createTerms(year) {
    return [
        { id: 1, name: "Term 1", start: `${year}-01-05`, end: `${year}-03-31` },
        { id: 2, name: "Term 2", start: `${year}-05-04`, end: `${year}-07-31` },
        { id: 3, name: "Term 3", start: `${year}-09-01`, end: `${year}-10-31` }
    ];
}

function createHolidays(year) {
    return [
        { id: 1, name: "April Holiday", start: `${year}-04-01`, end: `${year}-04-30` },
        { id: 2, name: "August Holiday", start: `${year}-08-01`, end: `${year}-08-31` },
        { id: 3, name: "Long Holiday", start: `${year}-11-01`, end: `${year}-12-31` }
    ];
}

function formatDate(date) {
    if (!date) return "Not configured";

    const parsed = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) return date;

    return new Intl.DateTimeFormat("en-KE", {
        day: "numeric",
        month: "short",
        year: "numeric"
    }).format(parsed);
}

function getDuration(start, end) {
    if (!start || !end || start > end) return "Date range not set";

    const startDate = new Date(`${start}T00:00:00`);
    const endDate = new Date(`${end}T00:00:00`);

    const days = Math.floor(
        (endDate.getTime() - startDate.getTime()) / 86400000
    ) + 1;

    return `${days} calendar days`;
}

function getMonth(date) {
    if (!date) return "";

    return new Intl.DateTimeFormat("en-KE", {
        month: "long"
    }).format(new Date(`${date}T00:00:00`));
}

function validateSettings(year, yearStart, yearEnd, terms, holidays) {
    if (!yearStart || !yearEnd || yearStart > yearEnd) {
        return "Please enter valid academic year dates.";
    }

    if (yearStart.slice(0, 4) !== String(year) ||
        yearEnd.slice(0, 4) !== String(year)) {
        return "Academic year dates must belong to the selected year.";
    }

    if (terms.length !== 3) {
        return "The academic year must have exactly three terms.";
    }

    for (const term of terms) {
        if (!term.start || !term.end || term.start > term.end) {
            return `Please check the dates for ${term.name}.`;
        }

        if (
            term.start < yearStart ||
            term.end > yearEnd ||
            term.start.slice(0, 4) !== String(year) ||
            term.end.slice(0, 4) !== String(year)
        ) {
            return `${term.name} must be inside the academic year.`;
        }
    }

    const sortedTerms = [...terms].sort(
        (a, b) => a.start.localeCompare(b.start)
    );

    for (let index = 1; index < sortedTerms.length; index++) {
        if (sortedTerms[index].start <= sortedTerms[index - 1].end) {
            return "School terms cannot overlap.";
        }
    }

    for (const holiday of holidays) {
        if (!holiday.name.trim()) {
            return "Every holiday must have a name.";
        }

        if (!holiday.start || !holiday.end || holiday.start > holiday.end) {
            return `Please check ${holiday.name} dates.`;
        }

        if (
            holiday.start < yearStart ||
            holiday.end > `${year}-12-31` ||
            holiday.start.slice(0, 4) !== String(year) ||
            holiday.end.slice(0, 4) !== String(year)
        ) {
            return `${holiday.name} has invalid dates.`;
        }

        const overlaps = terms.some(term =>
            holiday.start <= term.end && holiday.end >= term.start
        );

        if (overlaps) {
            return `${holiday.name} overlaps with a school term.`;
        }
    }

    return null;
}

function StatusPill({ status }) {
    const normalized = status.toLowerCase();

    return (
        <span className={`ay-status-pill ${normalized}`}>
            <i />
            {status}
        </span>
    );
}

function DateField({ label, value, disabled, onChange }) {
    return (
        <label className="ay-field">
            <span>{label}</span>
            <input
                type="date"
                value={value}
                disabled={disabled}
                onChange={onChange}
            />
        </label>
    );
}

export default function AcademicYearSettings({ darkMode = true }) {
    const [today, setToday] = useState(getNairobiDate);
    const currentYear = Number(today.slice(0, 4));

    const [year, setYear] = useState(currentYear);
    const [yearStart, setYearStart] = useState(`${currentYear}-01-01`);
    const [yearEnd, setYearEnd] = useState(`${currentYear}-10-31`);

    const [terms, setTerms] = useState(() => createTerms(currentYear));
    const [holidays, setHolidays] = useState(() => createHolidays(currentYear));

    const [editing, setEditing] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("success");

    const [savedSnapshot, setSavedSnapshot] = useState(null);

    useEffect(() => {
        const timer = setInterval(() => {
            setToday(getNairobiDate());
        }, 30000);

        return () => clearInterval(timer);
    }, []);

    const completedTerms = terms.filter(
        term => getDateStatus(term.start, term.end, today) === "Completed"
    ).length;

    const activeTerm = terms.find(
        term => getDateStatus(term.start, term.end, today) === "Ongoing"
    );

    const allTermsCompleted =
        terms.length === 3 &&
        terms.every(
            term => getDateStatus(term.start, term.end, today) === "Completed"
        );

    const automaticallyClosed =
        today > yearEnd && allTermsCompleted;

    const yearStatus = automaticallyClosed
        ? "Closed"
        : today < yearStart
            ? "Upcoming"
            : today > yearEnd
                ? "Awaiting Completion"
                : "Active";

    const completedProgress = Math.round(
        (completedTerms / 3) * 100
    );

    const yearOptions = Array.from(
        { length: 9 },
        (_, index) => currentYear - 3 + index
    );

    const timeline = useMemo(() => {
        const items = [
            ...terms.map(term => ({
                ...term,
                type: "term",
                status: getDateStatus(term.start, term.end, today)
            })),
            ...holidays.map(holiday => ({
                ...holiday,
                type: "holiday",
                status: getDateStatus(holiday.start, holiday.end, today)
            }))
        ];

        return items.sort((a, b) =>
            a.start.localeCompare(b.start)
        );
    }, [terms, holidays, today]);

    function showMessage(text, type = "success") {
        setMessage(text);
        setMessageType(type);
    }

    function updateTerm(id, field, value) {
        setTerms(previous =>
            previous.map(term =>
                term.id === id
                    ? { ...term, [field]: value }
                    : term
            )
        );

        setMessage("");
    }

    function updateHoliday(id, field, value) {
        setHolidays(previous =>
            previous.map(holiday =>
                holiday.id === id
                    ? { ...holiday, [field]: value }
                    : holiday
            )
        );

        setMessage("");
    }

    function addTerm() {
        if (terms.length >= 3) return;

        const nextNumber = terms.length + 1;

        setTerms(previous => [
            ...previous,
            {
                id: Date.now(),
                name: `Term ${nextNumber}`,
                start: `${year}-01-01`,
                end: `${year}-01-31`
            }
        ]);

        setMessage("");
    }

    function addHoliday() {
        setHolidays(previous => [
            ...previous,
            {
                id: Date.now(),
                name: "New Holiday",
                start: `${year}-04-01`,
                end: `${year}-04-30`
            }
        ]);

        setMessage("");
    }

    function removeTerm(id) {
        setTerms(previous =>
            previous.filter(term => term.id !== id)
        );
    }

    function removeHoliday(id) {
        setHolidays(previous =>
            previous.filter(holiday => holiday.id !== id)
        );
    }

    function beginEditing() {
        setSavedSnapshot({
            year,
            yearStart,
            yearEnd,
            terms: terms.map(term => ({ ...term })),
            holidays: holidays.map(holiday => ({ ...holiday }))
        });

        setEditing(true);
        setMessage("");
    }

    function cancelEditing() {
        if (savedSnapshot) {
            setYear(savedSnapshot.year);
            setYearStart(savedSnapshot.yearStart);
            setYearEnd(savedSnapshot.yearEnd);
            setTerms(savedSnapshot.terms);
            setHolidays(savedSnapshot.holidays);
        }

        setEditing(false);
        setMessage("");
    }

    function saveSettings() {
        const validationError = validateSettings(
            year,
            yearStart,
            yearEnd,
            terms,
            holidays
        );

        if (validationError) {
            showMessage(validationError, "error");
            return;
        }

        setSavedSnapshot({
            year,
            yearStart,
            yearEnd,
            terms: terms.map(term => ({ ...term })),
            holidays: holidays.map(holiday => ({ ...holiday }))
        });

        setEditing(false);

        showMessage(
            "Academic year settings updated for this session."
        );
    }

    function changeYear(value) {
        const selected = Number(value);

        setYear(selected);
        setYearStart(`${selected}-01-01`);
        setYearEnd(`${selected}-10-31`);
        setTerms(createTerms(selected));
        setHolidays(createHolidays(selected));
        setEditing(false);
        setSavedSnapshot(null);
        setMessage("");
    }

    function restoreDefaults() {
        setYearStart(`${year}-01-01`);
        setYearEnd(`${year}-10-31`);
        setTerms(createTerms(year));
        setHolidays(createHolidays(year));
        setMessage("");
    }

    const termColors = ["blue", "purple", "green"];

    return (
        <main className={`academic-settings-page ${darkMode ? "dark" : "light"}`}>

            {/* HEADER */}

            <header className="ay-header">
                <div className="ay-header-main">
                    <div className="ay-heading-icon">
                        <CalendarRange size={24} />
                    </div>

                    <div>
                        <span className="ay-eyebrow">
                            PCEA ACADEMY / ACADEMIC MANAGEMENT
                        </span>

                        <h1>Academic Year & Terms</h1>

                        <p>
                            Manage school years, teaching periods and academic closure.
                        </p>
                    </div>
                </div>

                <div className="ay-header-actions">
                    <label className="ay-year-selector">
                        <span>ACADEMIC YEAR</span>
                        <select
                            value={year}
                            onChange={event => changeYear(event.target.value)}
                        >
                            {yearOptions.map(item => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                        <ChevronDown size={15} />
                    </label>

                    {!editing ? (
                        <button
                            type="button"
                            className="ay-primary-button"
                            onClick={beginEditing}
                        >
                            <Settings2 size={17} />
                            Edit settings
                        </button>
                    ) : (
                        <>
                            <button
                                type="button"
                                className="ay-secondary-button"
                                onClick={cancelEditing}
                            >
                                <X size={16} />
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="ay-primary-button"
                                onClick={saveSettings}
                            >
                                <Save size={16} />
                                Save changes
                            </button>
                        </>
                    )}
                </div>
            </header>

            {/* FEEDBACK */}

            {message && (
                <div className={`ay-message ${messageType}`}>
                    {messageType === "success"
                        ? <CheckCircle2 size={18} />
                        : <AlertCircle size={18} />
                    }

                    <span>{message}</span>

                    <button
                        type="button"
                        onClick={() => setMessage("")}
                        aria-label="Dismiss message"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* HERO */}

            <section className="ay-hero">
                <div className="ay-hero-decoration one" />
                <div className="ay-hero-decoration two" />

                <div className="ay-hero-content">
                    <div className="ay-hero-label">
                        <span className="ay-live-dot" />
                        ACADEMIC YEAR OVERVIEW
                    </div>

                    <h2>{year} Academic Year</h2>

                    <p>
                        {formatDate(yearStart)} — {formatDate(yearEnd)}
                    </p>

                    <div className="ay-hero-meta">
                        <span>
                            <GraduationCap size={15} />
                            Three academic terms
                        </span>

                        <span>
                            <CalendarCheck size={15} />
                            {holidays.length} holiday periods
                        </span>
                    </div>
                </div>

                <div className="ay-hero-status">
                    <div className="ay-hero-status-icon">
                        {automaticallyClosed
                            ? <Lock size={29} />
                            : <BookOpen size={29} />
                        }
                    </div>

                    <span>YEAR STATUS</span>

                    <strong>{yearStatus}</strong>

                    <small>
                        {automaticallyClosed
                            ? "All terms completed"
                            : "Automatically calculated"}
                    </small>
                </div>
            </section>

            {/* METRICS */}

            <section className="ay-stats-grid">
                <article className="ay-stat-card">
                    <div className="ay-stat-top">
                        <span>Academic year</span>
                        <div className="ay-stat-icon navy">
                            <CalendarDays size={19} />
                        </div>
                    </div>

                    <strong>{year}</strong>
                    <small>Selected school year</small>
                </article>

                <article className="ay-stat-card">
                    <div className="ay-stat-top">
                        <span>Completed terms</span>
                        <div className="ay-stat-icon green">
                            <CheckCircle2 size={19} />
                        </div>
                    </div>

                    <strong>{completedTerms} <small>/ 3</small></strong>

                    <div className="ay-progress-track">
                        <span style={{ width: `${completedProgress}%` }} />
                    </div>

                    <small>Calculated from term dates</small>
                </article>

                <article className="ay-stat-card">
                    <div className="ay-stat-top">
                        <span>Current term</span>
                        <div className="ay-stat-icon purple">
                            <GraduationCap size={19} />
                        </div>
                    </div>

                    <strong className="ay-stat-term">
                        {activeTerm?.name || "None"}
                    </strong>

                    <small>
                        {activeTerm
                            ? "Currently in progress"
                            : "Outside term dates"}
                    </small>
                </article>

                <article className="ay-stat-card">
                    <div className="ay-stat-top">
                        <span>Year closure</span>
                        <div className={`ay-stat-icon ${automaticallyClosed ? "green" : "blue"}`}>
                            {automaticallyClosed
                                ? <Lock size={19} />
                                : <Clock3 size={19} />
                            }
                        </div>
                    </div>

                    <strong className="ay-stat-status">{yearStatus}</strong>
                    <small>
                        {automaticallyClosed
                            ? "Automatically closed"
                            : "Date-based status"}
                    </small>
                </article>
            </section>

            {/* YEAR CONFIGURATION */}

            <section className="ay-panel">
                <div className="ay-panel-heading">
                    <div className="ay-panel-title">
                        <div className="ay-panel-icon navy">
                            <CalendarRange size={19} />
                        </div>

                        <div>
                            <span className="ay-eyebrow">01 / YEAR SETTINGS</span>
                            <h2>Academic year configuration</h2>
                            <p>Define the official opening and closing dates.</p>
                        </div>
                    </div>

                    <span className={`ay-edit-indicator ${editing ? "editing" : ""}`}>
                        {editing ? "Editing" : "Read only"}
                    </span>
                </div>

                <div className="ay-year-fields">
                    <div className="ay-field">
                        <label>Academic year</label>
                        <div className="ay-readonly-field">
                            <CalendarDays size={16} />
                            <strong>{year}</strong>
                            <span>School year</span>
                        </div>
                    </div>

                    <DateField
                        label="Academic year begins"
                        value={yearStart}
                        disabled={!editing}
                        onChange={event => setYearStart(event.target.value)}
                    />

                    <DateField
                        label="Academic year ends"
                        value={yearEnd}
                        disabled={!editing}
                        onChange={event => setYearEnd(event.target.value)}
                    />
                </div>
            </section>

            {/* TERMS */}

            <section className="ay-panel">
                <div className="ay-panel-heading">
                    <div className="ay-panel-title">
                        <div className="ay-panel-icon blue">
                            <GraduationCap size={20} />
                        </div>

                        <div>
                            <span className="ay-eyebrow">02 / TEACHING PERIODS</span>
                            <h2>School terms</h2>
                            <p>Configure the three academic teaching periods.</p>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="ay-add-button"
                        onClick={addTerm}
                        disabled={!editing || terms.length >= 3}
                    >
                        <Plus size={16} />
                        Add term
                    </button>
                </div>

                <div className="ay-term-list">
                    {terms.map((term, index) => {
                        const status = getDateStatus(
                            term.start,
                            term.end,
                            today
                        );

                        const color = termColors[index] || "blue";

                        return (
                            <article
                                className={`ay-term-card ${color}`}
                                key={term.id}
                            >
                                <div className="ay-term-card-top">
                                    <div className="ay-term-identity">
                                        <div className="ay-term-number">
                                            {String(index + 1).padStart(2, "0")}
                                        </div>

                                        <div>
                                            <span className="ay-term-label">
                                                TEACHING PERIOD
                                            </span>

                                            <h3>{term.name}</h3>
                                        </div>
                                    </div>

                                    <StatusPill status={status} />
                                </div>

                                <div className="ay-term-date-fields">
                                    <DateField
                                        label="Term begins"
                                        value={term.start}
                                        disabled={!editing}
                                        onChange={event =>
                                            updateTerm(
                                                term.id,
                                                "start",
                                                event.target.value
                                            )
                                        }
                                    />

                                    <DateField
                                        label="Term ends"
                                        value={term.end}
                                        disabled={!editing}
                                        onChange={event =>
                                            updateTerm(
                                                term.id,
                                                "end",
                                                event.target.value
                                            )
                                        }
                                    />
                                </div>

                                <div className="ay-term-card-footer">
                                    <span>
                                        <CalendarDays size={14} />
                                        {formatDate(term.start)} – {formatDate(term.end)}
                                    </span>

                                    <strong>
                                        {getDuration(term.start, term.end)}
                                    </strong>

                                    {editing && terms.length > 1 && (
                                        <button
                                            type="button"
                                            className="ay-delete-button"
                                            onClick={() => removeTerm(term.id)}
                                            aria-label={`Remove ${term.name}`}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>

                <div className="ay-term-rule">
                    <ShieldCheck size={17} />
                    <span>
                        The academic year must contain exactly three terms.
                        Term dates cannot overlap.
                    </span>
                </div>
            </section>

            {/* HOLIDAYS */}

            <section className="ay-panel">
                <div className="ay-panel-heading">
                    <div className="ay-panel-title">
                        <div className="ay-panel-icon orange">
                            <Sun size={20} />
                        </div>

                        <div>
                            <span className="ay-eyebrow">03 / SCHOOL BREAKS</span>
                            <h2>School holidays</h2>
                            <p>Manage the breaks between teaching periods.</p>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="ay-add-button"
                        onClick={addHoliday}
                        disabled={!editing}
                    >
                        <Plus size={16} />
                        Add holiday
                    </button>
                </div>

                <div className="ay-holiday-list">
                    {holidays.map(holiday => {
                        const status = getDateStatus(
                            holiday.start,
                            holiday.end,
                            today
                        );

                        return (
                            <article className="ay-holiday-card" key={holiday.id}>
                                <div className="ay-holiday-symbol">
                                    <Sun size={21} />
                                </div>

                                <div className="ay-holiday-main">
                                    <div className="ay-holiday-title">
                                        {editing ? (
                                            <input
                                                value={holiday.name}
                                                onChange={event =>
                                                    updateHoliday(
                                                        holiday.id,
                                                        "name",
                                                        event.target.value
                                                    )
                                                }
                                                aria-label="Holiday name"
                                                placeholder="Holiday name"
                                            />
                                        ) : (
                                            <h3>{holiday.name}</h3>
                                        )}

                                        <StatusPill status={status} />
                                    </div>

                                    <div className="ay-holiday-dates">
                                        <DateField
                                            label="Starts"
                                            value={holiday.start}
                                            disabled={!editing}
                                            onChange={event =>
                                                updateHoliday(
                                                    holiday.id,
                                                    "start",
                                                    event.target.value
                                                )
                                            }
                                        />

                                        <DateField
                                            label="Ends"
                                            value={holiday.end}
                                            disabled={!editing}
                                            onChange={event =>
                                                updateHoliday(
                                                    holiday.id,
                                                    "end",
                                                    event.target.value
                                                )
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="ay-holiday-side">
                                    <span>{getDuration(holiday.start, holiday.end)}</span>

                                    {editing && (
                                        <button
                                            type="button"
                                            className="ay-delete-button"
                                            onClick={() => removeHoliday(holiday.id)}
                                            aria-label={`Remove ${holiday.name}`}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>

            {/* TIMELINE */}

            <section className="ay-panel">
                <div className="ay-panel-heading">
                    <div className="ay-panel-title">
                        <div className="ay-panel-icon purple">
                            <CalendarRange size={20} />
                        </div>

                        <div>
                            <span className="ay-eyebrow">04 / YEAR AT A GLANCE</span>
                            <h2>Academic timeline</h2>
                            <p>Chronological view of terms and school holidays.</p>
                        </div>
                    </div>

                    <span className="ay-timeline-year">{year}</span>
                </div>

                <div className="ay-timeline">
                    {timeline.map((item, index) => (
                        <article
                            key={`${item.type}-${item.id}`}
                            className={`ay-timeline-item ${item.type} ${item.status.toLowerCase()}`}
                        >
                            <div className="ay-timeline-marker">
                                {item.type === "term"
                                    ? <GraduationCap size={17} />
                                    : <Sun size={17} />
                                }
                            </div>

                            <div className="ay-timeline-content">
                                <div>
                                    <span className="ay-timeline-type">
                                        {item.type === "term"
                                            ? "ACADEMIC TERM"
                                            : "SCHOOL HOLIDAY"}
                                    </span>

                                    <h3>{item.name}</h3>

                                    <p>
                                        {formatDate(item.start)} – {formatDate(item.end)}
                                    </p>
                                </div>

                                <div className="ay-timeline-end">
                                    <StatusPill status={item.status} />
                                    <small>{getDuration(item.start, item.end)}</small>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            {/* AUTOMATIC CLOSURE */}

            <section className="ay-closure-panel">
                <div className="ay-closure-icon">
                    {automaticallyClosed
                        ? <Lock size={24} />
                        : <Sparkles size={24} />
                    }
                </div>

                <div className="ay-closure-content">
                    <span className="ay-eyebrow">AUTOMATIC YEAR MANAGEMENT</span>

                    <h2>
                        {automaticallyClosed
                            ? `${year} academic year is closed`
                            : yearStatus === "Awaiting Completion"
                                ? "Awaiting term completion"
                                : "Automatic academic year closure"}
                    </h2>

                    <p>
                        The academic year is considered closed only after its
                        configured end date has passed and all three terms
                        have been completed.
                    </p>

                    <div className="ay-closure-checks">
                        <span className={today > yearEnd ? "passed" : ""}>
                            <CheckCircle2 size={15} />
                            Academic year end date passed
                        </span>

                        <span className={allTermsCompleted ? "passed" : ""}>
                            <CheckCircle2 size={15} />
                            All three terms completed
                        </span>
                    </div>
                </div>

                <div className={`ay-closure-state ${automaticallyClosed ? "closed" : ""}`}>
                    {automaticallyClosed
                        ? <Lock size={22} />
                        : <Clock3 size={22} />
                    }

                    <strong>{automaticallyClosed ? "Closed" : "Monitoring"}</strong>
                </div>
            </section>

            {/* EDIT FOOTER */}

            {editing && (
                <div className="ay-edit-footer">
                    <div>
                        <span className="ay-edit-dot" />
                        <span>You are editing the {year} academic year.</span>
                    </div>

                    <div>
                        <button
                            type="button"
                            className="ay-secondary-button"
                            onClick={restoreDefaults}
                        >
                            <RotateCcw size={15} />
                            Restore defaults
                        </button>

                        <button
                            type="button"
                            className="ay-primary-button"
                            onClick={saveSettings}
                        >
                            <Save size={15} />
                            Save configuration
                        </button>
                    </div>
                </div>
            )}

            {/* FOOTER */}

            <footer className="ay-footer">
                <div className="ay-footer-icon">
                    <Clock3 size={17} />
                </div>

                <div>
                    <strong>East Africa Time · Africa/Nairobi</strong>
                    <p>
                        Academic status is calculated automatically using the Nairobi date.
                        Settings currently apply to this page session.
                    </p>
                </div>

                <span>{year}</span>
            </footer>

        </main>
    );
}
