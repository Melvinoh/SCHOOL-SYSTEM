
import React, { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    Settings2,
    CheckCircle2,
    Clock3,
    GraduationCap,
    Sun,
    BookOpen,
    Save,
    RotateCcw,
    CalendarCheck,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    CalendarRange,
    Sparkles,
    School,
    X,
    CalendarClock
} from "lucide-react";

import "../styles/AcademicCalendar.css";

const MONTHS = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December"
];

const DEFAULT_SETTINGS = {
    academicStart: 1,
    academicEnd: 10,
    terms: [
        { id: 1, name: "Term 1", start: 1, end: 3, color: "blue" },
        { id: 2, name: "Term 2", start: 5, end: 7, color: "purple" },
        { id: 3, name: "Term 3", start: 9, end: 10, color: "green" }
    ],
    holidays: [
        { id: 1, name: "April Holiday", start: 4, end: 4 },
        { id: 2, name: "August Holiday", start: 8, end: 8 },
        { id: 3, name: "Long Holiday", start: 11, end: 12 }
    ]
};

function getNairobiDate() {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Nairobi",
        year: "numeric",
        month: "numeric",
        day: "numeric"
    }).formatToParts(new Date());

    const values = {};

    parts.forEach(part => {
        if (part.type !== "literal") {
            values[part.type] = Number(part.value);
        }
    });

    return {
        year: values.year,
        month: values.month,
        day: values.day
    };
}

function getTermForMonth(month, terms) {
    return terms.find(
        term => month >= term.start && month <= term.end
    );
}

function getHolidayForMonth(month, holidays) {
    return holidays.find(
        holiday => month >= holiday.start && month <= holiday.end
    );
}

function getPeriodStatus(month, year, today, terms) {
    if (year < today.year) return "completed";
    if (year > today.year) return "upcoming";

    if (month < today.month) return "completed";
    if (month > today.month) return "upcoming";

    return getTermForMonth(month, terms) ? "active" : "holiday";
}

function getTermStatus(term, year, today) {
    if (year < today.year) return "completed";
    if (year > today.year) return "upcoming";

    if (today.month > term.end) return "completed";
    if (today.month < term.start) return "upcoming";

    return "active";
}

function validateSettings(settings) {
    const terms = [...settings.terms].sort(
        (a, b) => a.start - b.start
    );

    if (
        settings.academicStart < 1 ||
        settings.academicEnd > 12 ||
        settings.academicStart > settings.academicEnd
    ) {
        return "The academic year dates are invalid.";
    }

    for (const term of terms) {
        if (
            term.start < settings.academicStart ||
            term.end > settings.academicEnd ||
            term.start > term.end
        ) {
            return `${term.name} must fall within the academic year.`;
        }
    }

    for (let i = 1; i < terms.length; i++) {
        if (terms[i].start <= terms[i - 1].end) {
            return "Academic terms cannot overlap.";
        }
    }

    for (const holiday of settings.holidays) {
        if (
            holiday.start < 1 ||
            holiday.end > 12 ||
            holiday.start > holiday.end
        ) {
            return `${holiday.name} has invalid dates.`;
        }

        const overlapsTerm = terms.some(term =>
            holiday.start <= term.end &&
            holiday.end >= term.start
        );

        if (overlapsTerm) {
            return `${holiday.name} overlaps with an academic term.`;
        }
    }

    return null;
}

function MonthSelect({ value, onChange }) {
    return (
        <select
            value={value}
            onChange={event => onChange(Number(event.target.value))}
        >
            {MONTHS.map((month, index) => (
                <option key={month} value={index + 1}>
                    {month}
                </option>
            ))}
        </select>
    );
}

function getMonthLabel(start, end) {
    return start === end
        ? MONTHS[start - 1]
        : `${MONTHS[start - 1]} – ${MONTHS[end - 1]}`;
}

export default function AcademicCalendar({ darkMode = true }) {
    const [today, setToday] = useState(getNairobiDate);

    const [selectedYear, setSelectedYear] = useState(
        () => getNairobiDate().year
    );

    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [savedSettings, setSavedSettings] = useState(DEFAULT_SETTINGS);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const timer = setInterval(() => {
            const current = getNairobiDate();

            setToday(current);

            if (current.year !== today.year) {
                setSelectedYear(current.year);
            }
        }, 30000);

        return () => clearInterval(timer);
    }, [today.year]);

    const isCurrentYear = selectedYear === today.year;

    const currentMonth = selectedYear < today.year
        ? 12
        : selectedYear > today.year
            ? 0
            : today.month;

    const activeTerm = isCurrentYear
        ? getTermForMonth(today.month, settings.terms)
        : null;

    const completedTerms = settings.terms.filter(
        term =>
            selectedYear < today.year ||
            (
                selectedYear === today.year &&
                currentMonth > term.end
            )
    ).length;

    const academicYearClosed = currentMonth > settings.academicEnd;

    const yearOptions = Array.from(
        { length: 7 },
        (_, index) => today.year - 3 + index
    );

    const currentStatus = useMemo(() => {
        if (selectedYear < today.year) {
            return "Academic Year Completed";
        }

        if (selectedYear > today.year) {
            return "Academic Year Not Started";
        }

        if (activeTerm) {
            return `${activeTerm.name} In Progress`;
        }

        const holiday = getHolidayForMonth(
            today.month,
            settings.holidays
        );

        if (holiday) return holiday.name;

        if (academicYearClosed) return "Academic Year Closed";

        return "School Holiday";
    }, [
        selectedYear,
        today,
        activeTerm,
        settings,
        academicYearClosed
    ]);

    const termProgress = Math.round(
        completedTerms / Math.max(settings.terms.length, 1) * 100
    );

    function updateTerm(id, field, value) {
        setSettings(previous => ({
            ...previous,
            terms: previous.terms.map(term =>
                term.id === id
                    ? { ...term, [field]: value }
                    : term
            )
        }));

        setMessage("");
        setError("");
    }

    function updateHoliday(id, field, value) {
        setSettings(previous => ({
            ...previous,
            holidays: previous.holidays.map(holiday =>
                holiday.id === id
                    ? { ...holiday, [field]: value }
                    : holiday
            )
        }));

        setMessage("");
        setError("");
    }

    function saveSettings() {
        const validationError = validateSettings(settings);

        if (validationError) {
            setError(validationError);
            setMessage("");
            return;
        }

        setSavedSettings(settings);
        setMessage("Academic calendar settings saved for this session.");
        setError("");
        setSettingsOpen(false);
    }

    function resetSettings() {
        setSettings(DEFAULT_SETTINGS);
        setSavedSettings(DEFAULT_SETTINGS);
        setError("");
        setMessage("Default calendar settings restored.");
    }

    function cancelSettings() {
        setSettings(savedSettings);
        setError("");
        setMessage("");
        setSettingsOpen(false);
    }

    function changeYear(direction) {
        setSelectedYear(year =>
            Math.min(
                today.year + 3,
                Math.max(today.year - 3, year + direction)
            )
        );
    }

    function getMonthDescription(month) {
        const term = getTermForMonth(month, settings.terms);
        const holiday = getHolidayForMonth(month, settings.holidays);

        if (term) return term.name;
        if (holiday) return holiday.name;

        return "School break";
    }

    return (
        <main className={`academic-calendar-page ${darkMode ? "dark" : "light"}`}>

            {/* PAGE INTRODUCTION */}

            <header className="ac-page-header">
                <div className="ac-page-heading">
                    <div className="ac-heading-icon">
                        <CalendarDays size={24} />
                    </div>

                    <div>
                        <span className="ac-eyebrow">
                            PCEA ACADEMY / ACADEMIC MANAGEMENT
                        </span>

                        <h1>Academic Calendar</h1>

                        <p>
                            Plan, organize and monitor the school academic year.
                        </p>
                    </div>
                </div>

                <div className="ac-header-actions">
                    <div className="ac-year-control">
                        <button
                            type="button"
                            onClick={() => changeYear(-1)}
                            disabled={selectedYear <= today.year - 3}
                            aria-label="Previous year"
                        >
                            <ChevronLeft size={17} />
                        </button>

                        <div>
                            <small>ACADEMIC YEAR</small>
                            <strong>{selectedYear}</strong>
                        </div>

                        <button
                            type="button"
                            onClick={() => changeYear(1)}
                            disabled={selectedYear >= today.year + 3}
                            aria-label="Next year"
                        >
                            <ChevronRight size={17} />
                        </button>
                    </div>

                    <button
                        type="button"
                        className="ac-settings-trigger"
                        onClick={() => {
                            setSettingsOpen(!settingsOpen);
                            setError("");
                            setMessage("");
                        }}
                    >
                        {settingsOpen ? <X size={17} /> : <Settings2 size={17} />}
                        {settingsOpen ? "Close settings" : "Configure calendar"}
                    </button>
                </div>
            </header>

            {/* FEEDBACK */}

            {message && (
                <div className="ac-feedback success">
                    <CheckCircle2 size={18} />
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

            {error && (
                <div className="ac-feedback error">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                    <button
                        type="button"
                        onClick={() => setError("")}
                        aria-label="Dismiss error"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* SETTINGS */}

            {settingsOpen && (
                <section className="ac-settings-panel">
                    <div className="ac-settings-top">
                        <div>
                            <span className="ac-eyebrow">CALENDAR CONFIGURATION</span>
                            <h2>Academic year settings</h2>
                            <p>
                                Adjust term periods and official school holidays.
                            </p>
                        </div>

                        <div className="ac-settings-top-icon">
                            <Settings2 size={24} />
                        </div>
                    </div>

                    <div className="ac-settings-content">
                        <div className="ac-settings-group">
                            <div className="ac-settings-group-heading">
                                <span className="ac-settings-number">01</span>
                                <div>
                                    <strong>Academic year duration</strong>
                                    <small>Set the opening and closing months.</small>
                                </div>
                            </div>

                            <div className="ac-settings-fields">
                                <label>
                                    <span>Year begins</span>
                                    <MonthSelect
                                        value={settings.academicStart}
                                        onChange={value =>
                                            setSettings(previous => ({
                                                ...previous,
                                                academicStart: value
                                            }))
                                        }
                                    />
                                </label>

                                <label>
                                    <span>Year ends</span>
                                    <MonthSelect
                                        value={settings.academicEnd}
                                        onChange={value =>
                                            setSettings(previous => ({
                                                ...previous,
                                                academicEnd: value
                                            }))
                                        }
                                    />
                                </label>
                            </div>
                        </div>

                        <div className="ac-settings-group">
                            <div className="ac-settings-group-heading">
                                <span className="ac-settings-number">02</span>
                                <div>
                                    <strong>Academic terms</strong>
                                    <small>Configure the three teaching periods.</small>
                                </div>
                            </div>

                            <div className="ac-config-grid">
                                {settings.terms.map(term => (
                                    <article
                                        className={`ac-config-card ${term.color}`}
                                        key={term.id}
                                    >
                                        <div className="ac-config-card-title">
                                            <GraduationCap size={19} />
                                            <strong>{term.name}</strong>
                                        </div>

                                        <div className="ac-settings-fields">
                                            <label>
                                                <span>Starts</span>
                                                <MonthSelect
                                                    value={term.start}
                                                    onChange={value =>
                                                        updateTerm(term.id, "start", value)
                                                    }
                                                />
                                            </label>

                                            <label>
                                                <span>Ends</span>
                                                <MonthSelect
                                                    value={term.end}
                                                    onChange={value =>
                                                        updateTerm(term.id, "end", value)
                                                    }
                                                />
                                            </label>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </div>

                        <div className="ac-settings-group">
                            <div className="ac-settings-group-heading">
                                <span className="ac-settings-number">03</span>
                                <div>
                                    <strong>School holidays</strong>
                                    <small>Define the official school breaks.</small>
                                </div>
                            </div>

                            <div className="ac-config-grid">
                                {settings.holidays.map(holiday => (
                                    <article
                                        className="ac-config-card holiday"
                                        key={holiday.id}
                                    >
                                        <div className="ac-config-card-title">
                                            <Sun size={19} />
                                            <strong>{holiday.name}</strong>
                                        </div>

                                        <div className="ac-settings-fields">
                                            <label>
                                                <span>Starts</span>
                                                <MonthSelect
                                                    value={holiday.start}
                                                    onChange={value =>
                                                        updateHoliday(
                                                            holiday.id,
                                                            "start",
                                                            value
                                                        )
                                                    }
                                                />
                                            </label>

                                            <label>
                                                <span>Ends</span>
                                                <MonthSelect
                                                    value={holiday.end}
                                                    onChange={value =>
                                                        updateHoliday(
                                                            holiday.id,
                                                            "end",
                                                            value
                                                        )
                                                    }
                                                />
                                            </label>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="ac-settings-footer">
                        <button
                            type="button"
                            className="ac-reset-button"
                            onClick={resetSettings}
                        >
                            <RotateCcw size={16} />
                            Restore defaults
                        </button>

                        <div>
                            <button
                                type="button"
                                className="ac-cancel-button"
                                onClick={cancelSettings}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="ac-save-button"
                                onClick={saveSettings}
                            >
                                <Save size={16} />
                                Save configuration
                            </button>
                        </div>
                    </div>
                </section>
            )}

            {/* CURRENT ACADEMIC STATUS */}

            <section className="ac-hero">
                <div className="ac-hero-decoration ac-hero-decoration-one" />
                <div className="ac-hero-decoration ac-hero-decoration-two" />

                <div className="ac-hero-main">
                    <div className="ac-hero-label">
                        <span className="ac-live-dot" />
                        {isCurrentYear ? "CURRENT ACADEMIC STATUS" : "ACADEMIC YEAR OVERVIEW"}
                    </div>

                    <h2>{currentStatus}</h2>

                    <p>
                        {isCurrentYear
                            ? new Intl.DateTimeFormat("en-KE", {
                                timeZone: "Africa/Nairobi",
                                weekday: "long",
                                day: "numeric",
                                month: "long",
                                year: "numeric"
                            }).format(new Date())
                            : `${selectedYear} academic year overview`
                        }
                    </p>

                    <div className="ac-hero-meta">
                        <span><School size={15} /> PCEA Academy</span>
                        <span><CalendarRange size={15} /> {selectedYear} School Year</span>
                    </div>
                </div>

                <div className="ac-hero-side">
                    <div className="ac-hero-emblem">
                        {activeTerm
                            ? <BookOpen size={35} />
                            : academicYearClosed
                                ? <CheckCircle2 size={35} />
                                : <Sun size={35} />
                        }
                    </div>

                    <span>{activeTerm ? activeTerm.name : "ACADEMIC YEAR"}</span>
                    <strong>{selectedYear}</strong>
                </div>
            </section>

            {/* OVERVIEW METRICS */}

            <section className="ac-overview-grid">
                <article className="ac-overview-card">
                    <div className="ac-overview-top">
                        <span>Academic year</span>
                        <div className="ac-metric-icon navy">
                            <CalendarDays size={19} />
                        </div>
                    </div>

                    <strong>{selectedYear}</strong>

                    <small>
                        {getMonthLabel(settings.academicStart, settings.academicEnd)}
                    </small>
                </article>

                <article className="ac-overview-card">
                    <div className="ac-overview-top">
                        <span>Completed terms</span>
                        <div className="ac-metric-icon green">
                            <CheckCircle2 size={19} />
                        </div>
                    </div>

                    <strong>{completedTerms}<small className="ac-total"> / {settings.terms.length}</small></strong>

                    <small>Academic periods completed</small>
                </article>

                <article className="ac-overview-card">
                    <div className="ac-overview-top">
                        <span>Current term</span>
                        <div className="ac-metric-icon purple">
                            <GraduationCap size={19} />
                        </div>
                    </div>

                    <strong className="ac-metric-term">
                        {activeTerm?.name || "—"}
                    </strong>

                    <small>{activeTerm ? "Currently in progress" : currentStatus}</small>
                </article>

                <article className="ac-overview-card">
                    <div className="ac-overview-top">
                        <span>Year progress</span>
                        <div className="ac-metric-icon blue">
                            <Sparkles size={19} />
                        </div>
                    </div>

                    <strong>{termProgress}%</strong>

                    <div className="ac-progress-track">
                        <span style={{ width: `${termProgress}%` }} />
                    </div>

                    <small>Term completion progress</small>
                </article>
            </section>

            {/* ANNUAL CALENDAR */}

            <section className="ac-calendar-section">
                <div className="ac-section-heading">
                    <div>
                        <span className="ac-eyebrow">YEAR AT A GLANCE</span>
                        <h2>Academic year timeline</h2>
                        <p>View how the school year is organized across all twelve months.</p>
                    </div>

                    <div className="ac-year-badge">
                        <CalendarDays size={16} />
                        {selectedYear}
                    </div>
                </div>

                <div className="ac-calendar-legend">
                    <span><i className="legend-blue" /> Term 1</span>
                    <span><i className="legend-purple" /> Term 2</span>
                    <span><i className="legend-green" /> Term 3</span>
                    <span><i className="legend-yellow" /> Holiday</span>
                    <span><i className="legend-today" /> Current month</span>
                </div>

                <div className="ac-month-grid">
                    {MONTHS.map((month, index) => {
                        const monthNumber = index + 1;
                        const term = getTermForMonth(monthNumber, settings.terms);
                        const holiday = getHolidayForMonth(monthNumber, settings.holidays);

                        const status = getPeriodStatus(
                            monthNumber,
                            selectedYear,
                            today,
                            settings.terms
                        );

                        const isToday =
                            isCurrentYear && monthNumber === today.month;

                        const periodName = term?.name || holiday?.name || "School break";

                        return (
                            <article
                                key={month}
                                className={[
                                    "ac-month-card",
                                    term ? `term-${term.color}` : "holiday",
                                    status,
                                    isToday ? "is-today" : ""
                                ].join(" ")}
                            >
                                <div className="ac-month-card-top">
                                    <span className="ac-month-index">
                                        {String(monthNumber).padStart(2, "0")}
                                    </span>

                                    {isToday ? (
                                        <span className="ac-current-tag">TODAY</span>
                                    ) : status === "completed" ? (
                                        <CheckCircle2 size={16} className="ac-completed-icon" />
                                    ) : null}
                                </div>

                                <h3>{month}</h3>

                                <div className="ac-month-indicator">
                                    <span />
                                    {periodName}
                                </div>

                                <small>
                                    {term ? "Teaching period" : "School holiday"}
                                </small>
                            </article>
                        );
                    })}
                </div>
            </section>

            {/* TERM OVERVIEW */}

            <section className="ac-lower-grid">
                <div className="ac-content-panel ac-terms-panel">
                    <div className="ac-section-heading">
                        <div>
                            <span className="ac-eyebrow">TEACHING PERIODS</span>
                            <h2>Term breakdown</h2>
                            <p>Overview of all academic terms.</p>
                        </div>

                        <GraduationCap size={22} />
                    </div>

                    <div className="ac-term-list">
                        {settings.terms.map(term => {
                            const status = getTermStatus(
                                term,
                                selectedYear,
                                today
                            );

                            return (
                                <article
                                    key={term.id}
                                    className={`ac-term-item ${term.color}`}
                                >
                                    <div className="ac-term-symbol">
                                        <GraduationCap size={22} />
                                    </div>

                                    <div className="ac-term-description">
                                        <div className="ac-term-title">
                                            <h3>{term.name}</h3>
                                            <span className={`ac-status-pill ${status}`}>
                                                {status === "completed"
                                                    ? "Completed"
                                                    : status === "active"
                                                        ? "In progress"
                                                        : "Upcoming"}
                                            </span>
                                        </div>

                                        <p>{getMonthLabel(term.start, term.end)}</p>

                                        <div className="ac-term-track">
                                            <span
                                                style={{
                                                    width: status === "completed"
                                                        ? "100%"
                                                        : status === "active"
                                                            ? "50%"
                                                            : "0%"
                                                }}
                                            />
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>

                {/* HOLIDAYS */}

                <div className="ac-content-panel ac-holidays-panel">
                    <div className="ac-section-heading">
                        <div>
                            <span className="ac-eyebrow">SCHOOL BREAKS</span>
                            <h2>Holiday schedule</h2>
                            <p>Configured school holiday periods.</p>
                        </div>

                        <Sun size={22} />
                    </div>

                    <div className="ac-holiday-list">
                        {settings.holidays.map(holiday => (
                            <article className="ac-holiday-item" key={holiday.id}>
                                <div className="ac-holiday-symbol">
                                    <Sun size={19} />
                                </div>

                                <div>
                                    <strong>{holiday.name}</strong>
                                    <p>{getMonthLabel(holiday.start, holiday.end)}</p>
                                </div>

                                <CalendarCheck size={17} className="ac-holiday-check" />
                            </article>
                        ))}
                    </div>

                    <div className="ac-holiday-note">
                        <CalendarClock size={17} />
                        <span>Holiday dates follow the configured academic calendar.</span>
                    </div>
                </div>
            </section>

            {/* FOOTER */}

            <footer className="ac-calendar-footer">
                <div className="ac-footer-icon">
                    <Clock3 size={17} />
                </div>

                <div>
                    <strong>Calendar timezone: East Africa Time</strong>
                    <p>
                        Current date detection uses Africa/Nairobi.
                        Calendar settings currently apply to this page session.
                    </p>
                </div>

                <span className="ac-footer-year">{selectedYear}</span>
            </footer>

        </main>
    );
}
