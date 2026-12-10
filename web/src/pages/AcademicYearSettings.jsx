import React, { useEffect, useState } from "react";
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
    AlertCircle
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
    parts.forEach(part => values[part.type] = part.value);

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

    // Refresh the date automatically using the Nairobi timezone.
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

    // Automatic academic year closure.
    // A year closes only after its end date has passed and every term is complete.
    const allTermsCompleted =
        terms.length === 3 &&
        terms.every(term => getDateStatus(term.start, term.end, today) === "Completed");

    const automaticallyClosed =
        today > yearEnd && allTermsCompleted;

    const yearStatus = automaticallyClosed
        ? "Closed"
        : today < yearStart
            ? "Upcoming"
            : today > yearEnd
                ? "Awaiting Completion"
                : "Active";

    function updateTerm(id, field, value) {
        setTerms(previous =>
            previous.map(term =>
                term.id === id ? { ...term, [field]: value } : term
            )
        );
    }

    function updateHoliday(id, field, value) {
        setHolidays(previous =>
            previous.map(holiday =>
                holiday.id === id ? { ...holiday, [field]: value } : holiday
            )
        );
    }

    function addTerm() {
        setTerms(previous => [
            ...previous,
            {
                id: Date.now(),
                name: `Term ${previous.length + 1}`,
                start: `${year}-01-01`,
                end: `${year}-01-31`
            }
        ]);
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
    }

    function saveSettings() {
        if (!yearStart || !yearEnd || yearStart > yearEnd) {
            setMessage("Please enter valid academic year dates.");
            return;
        }

        if (terms.length !== 3) {
            setMessage("The academic year must have exactly three terms.");
            return;
        }

        for (const term of terms) {
            if (!term.start || !term.end || term.start > term.end) {
                setMessage(`Please check the dates for ${term.name}.`);
                return;
            }

            if (term.start < yearStart || term.end > yearEnd) {
                setMessage(`${term.name} must be inside the academic year.`);
                return;
            }
        }

        const sortedTerms = [...terms].sort(
            (a, b) => a.start.localeCompare(b.start)
        );

        for (let i = 1; i < sortedTerms.length; i++) {
            if (sortedTerms[i].start <= sortedTerms[i - 1].end) {
                setMessage("School terms cannot overlap.");
                return;
            }
        }

        for (const holiday of holidays) {
            if (!holiday.start || !holiday.end || holiday.start > holiday.end) {
                setMessage(`Please check ${holiday.name} dates.`);
                return;
            }

            if (holiday.start < yearStart || holiday.end > `${year}-12-31`) {
                setMessage(`${holiday.name} has invalid dates.`);
                return;
            }

            const overlaps = terms.some(term =>
                holiday.start <= term.end && holiday.end >= term.start
            );

            if (overlaps) {
                setMessage(`${holiday.name} overlaps with a school term.`);
                return;
            }
        }

        setEditing(false);
        setMessage("Settings updated for this session. Database saving will be connected in the backend.");
    }

    function changeYear(value) {
        const selected = Number(value);

        setYear(selected);
        setYearStart(`${selected}-01-01`);
        setYearEnd(`${selected}-10-31`);
        setTerms(createTerms(selected));
        setHolidays(createHolidays(selected));
        setEditing(false);
        setMessage("");
    }

    return (
        <div className={`academic-settings-page ${darkMode ? "dark" : "light"}`}>

            <div className="academic-settings-header">
                <div>
                    <div className="academic-settings-eyebrow">
                        <Settings2 size={15} />
                        ACADEMIC MANAGEMENT
                    </div>
                    <h1>Academic Year & Terms</h1>
                    <p>Manage academic years, terms and automatic year closure.</p>
                </div>

                <div className="academic-settings-header-icon">
                    <CalendarDays size={27} />
                </div>
            </div>

            {message && (
                <div className="academic-settings-message">
                    <AlertCircle size={18} />
                    <span>{message}</span>
                    <button onClick={() => setMessage("")}>×</button>
                </div>
            )}

            <div className="academic-settings-toolbar">
                <div className="academic-year-selector">
                    <label>ACADEMIC YEAR</label>
                    <select
                        value={year}
                        onChange={event => changeYear(event.target.value)}
                    >
                        {Array.from(
                            { length: 9 },
                            (_, index) => currentYear - 3 + index
                        ).map(item => (
                            <option key={item} value={item}>{item}</option>
                        ))}
                    </select>
                </div>

                <div className="academic-settings-actions">
                    <button
                        className="academic-btn secondary"
                        onClick={() => {
                            setEditing(!editing);
                            setMessage("");
                        }}
                    >
                        <Settings2 size={16} />
                        {editing ? "Cancel Editing" : "Edit Settings"}
                    </button>

                    <button
                        className="academic-btn primary"
                        onClick={saveSettings}
                        disabled={!editing}
                    >
                        <Save size={16} />
                        Save Changes
                    </button>
                </div>
            </div>

            <div className="academic-settings-stats">

                <div className="academic-stat-card">
                    <div className="academic-stat-icon blue">
                        <CalendarDays />
                    </div>
                    <div>
                        <span>Academic Year</span>
                        <strong>{year}</strong>
                        <small>{yearStart} — {yearEnd}</small>
                    </div>
                </div>

                <div className="academic-stat-card">
                    <div className="academic-stat-icon green">
                        <CheckCircle2 />
                    </div>
                    <div>
                        <span>Completed Terms</span>
                        <strong>{completedTerms} / 3</strong>
                        <small>Calculated automatically</small>
                    </div>
                </div>

                <div className="academic-stat-card">
                    <div className="academic-stat-icon orange">
                        <BookOpen />
                    </div>
                    <div>
                        <span>Current Term</span>
                        <strong>{activeTerm?.name || "No Active Term"}</strong>
                        <small>
                            {activeTerm ? "Currently in progress" : "Outside term dates"}
                        </small>
                    </div>
                </div>

                <div className="academic-stat-card">
                    <div className={`academic-stat-icon ${automaticallyClosed ? "green" : "purple"}`}>
                        {automaticallyClosed ? <Lock /> : <Clock3 />}
                    </div>
                    <div>
                        <span>Year Status</span>
                        <strong>{yearStatus}</strong>
                        <small>
                            {automaticallyClosed
                                ? "Automatically closed"
                                : "Date-based status"}
                        </small>
                    </div>
                </div>

            </div>

            <section className="academic-settings-panel">
                <div className="academic-panel-heading">
                    <div>
                        <h2>Academic Year Configuration</h2>
                        <p>Set the official opening and closing dates.</p>
                    </div>
                    <CalendarDays size={21} />
                </div>

                <div className="academic-date-grid">
                    <div className="academic-field">
                        <label>Academic Year</label>
                        <input value={year} disabled />
                    </div>

                    <div className="academic-field">
                        <label>Academic Year Begins</label>
                        <input
                            type="date"
                            value={yearStart}
                            disabled={!editing}
                            onChange={event => setYearStart(event.target.value)}
                        />
                    </div>

                    <div className="academic-field">
                        <label>Academic Year Ends</label>
                        <input
                            type="date"
                            value={yearEnd}
                            disabled={!editing}
                            onChange={event => setYearEnd(event.target.value)}
                        />
                    </div>
                </div>
            </section>

            <section className="academic-settings-panel">
                <div className="academic-panel-heading">
                    <div>
                        <h2>School Terms</h2>
                        <p>Configure the three teaching terms.</p>
                    </div>

                    <button
                        className="academic-add-btn"
                        onClick={addTerm}
                        disabled={!editing || terms.length >= 3}
                    >
                        <Plus size={16} /> Add Term
                    </button>
                </div>

                <div className="academic-term-list">
                    {terms.map((term, index) => {
                        const status = getDateStatus(term.start, term.end, today);

                        return (
                            <div className="academic-term-row" key={term.id}>
                                <div className="academic-term-number">
                                    {index + 1}
                                </div>

                                <div className="academic-term-name">
                                    <strong>{term.name}</strong>
                                    <span>{status}</span>
                                </div>

                                <div className="academic-field">
                                    <label>Start Date</label>
                                    <input
                                        type="date"
                                        value={term.start}
                                        disabled={!editing}
                                        onChange={event =>
                                            updateTerm(term.id, "start", event.target.value)
                                        }
                                    />
                                </div>

                                <div className="academic-field">
                                    <label>End Date</label>
                                    <input
                                        type="date"
                                        value={term.end}
                                        disabled={!editing}
                                        onChange={event =>
                                            updateTerm(term.id, "end", event.target.value)
                                        }
                                    />
                                </div>

                                {editing && terms.length > 1 && (
                                    <button
                                        className="academic-delete-btn"
                                        onClick={() =>
                                            setTerms(previous =>
                                                previous.filter(item => item.id !== term.id)
                                            )
                                        }
                                    >
                                        <Trash2 size={17} />
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>

            <section className="academic-settings-panel">
                <div className="academic-panel-heading">
                    <div>
                        <h2>School Holidays</h2>
                        <p>Manage breaks between academic terms.</p>
                    </div>

                    <button
                        className="academic-add-btn"
                        onClick={addHoliday}
                        disabled={!editing}
                    >
                        <Plus size={16} /> Add Holiday
                    </button>
                </div>

                <div className="academic-holiday-list">
                    {holidays.map(holiday => (
                        <div className="academic-holiday-row" key={holiday.id}>
                            <div className="academic-holiday-icon">
                                <Clock3 size={19} />
                            </div>

                            <div className="academic-field holiday-name">
                                <label>Holiday Name</label>
                                <input
                                    value={holiday.name}
                                    disabled={!editing}
                                    onChange={event =>
                                        updateHoliday(holiday.id, "name", event.target.value)
                                    }
                                />
                            </div>

                            <div className="academic-field">
                                <label>Start Date</label>
                                <input
                                    type="date"
                                    value={holiday.start}
                                    disabled={!editing}
                                    onChange={event =>
                                        updateHoliday(holiday.id, "start", event.target.value)
                                    }
                                />
                            </div>

                            <div className="academic-field">
                                <label>End Date</label>
                                <input
                                    type="date"
                                    value={holiday.end}
                                    disabled={!editing}
                                    onChange={event =>
                                        updateHoliday(holiday.id, "end", event.target.value)
                                    }
                                />
                            </div>

                            {editing && (
                                <button
                                    className="academic-delete-btn"
                                    onClick={() =>
                                        setHolidays(previous =>
                                            previous.filter(item => item.id !== holiday.id)
                                        )
                                    }
                                >
                                    <Trash2 size={17} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </section>

            <section className="academic-settings-panel academic-closure-panel">
                <div className="academic-panel-heading">
                    <div>
                        <h2>Automatic Academic Year Closure</h2>
                        <p>The system calculates closure using the configured dates.</p>
                    </div>
                    <Lock size={22} />
                </div>

                <div className="academic-closure-content">
                    <div>
                        <strong>
                            {automaticallyClosed
                                ? `${year} Academic Year Automatically Closed`
                                : yearStatus === "Awaiting Completion"
                                    ? "Waiting for all terms to complete"
                                    : "Automatic closure is enabled"}
                        </strong>

                        <p>
                            The academic year closes after its configured end date
                            has passed and all three terms have completed.
                            No manual closure button is required.
                        </p>
                    </div>

                    <div className="academic-closure-status">
                        {automaticallyClosed
                            ? <CheckCircle2 size={28} />
                            : <Clock3 size={28} />}
                    </div>
                </div>
            </section>

            <div className="academic-settings-note">
                <AlertCircle size={17} />
                <span>
                    Automatic closure is currently calculated by this page using
                    the Nairobi date. Permanent database closure and server-side
                    automation will be connected in the backend stage.
                </span>
            </div>

        </div>
    );
}
