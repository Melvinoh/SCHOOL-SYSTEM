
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
    ChevronDown,
    CalendarCheck,
    AlertCircle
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

    const term = getTermForMonth(month, terms);

    if (month < today.month) return "completed";
    if (month > today.month) return "upcoming";

    if (term) return "active";

    return "holiday";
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

    if (settings.academicStart < 1 || settings.academicEnd > 12 ||
        settings.academicStart > settings.academicEnd) {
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
            holiday.start <= term.end && holiday.end >= term.start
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

    const currentMonth = selectedYear < today.year
        ? 12
        : selectedYear > today.year
            ? 0
            : today.month;

    const isCurrentYear = selectedYear === today.year;

    const activeTerm = isCurrentYear
        ? getTermForMonth(today.month, settings.terms)
        : null;

    const completedTerms = settings.terms.filter(
        term => selectedYear < today.year ||
            (selectedYear === today.year && currentMonth > term.end)
    ).length;

    const academicYearClosed = currentMonth > settings.academicEnd;

    const yearOptions = Array.from(
        { length: 7 },
        (_, index) => today.year - 3 + index
    );

    const currentStatus = useMemo(() => {
        if (selectedYear < today.year) return "Academic Year Completed";
        if (selectedYear > today.year) return "Academic Year Not Started";

        if (activeTerm) return `${activeTerm.name} In Progress`;

        const holiday = getHolidayForMonth(today.month, settings.holidays);

        if (holiday) return holiday.name;

        if (academicYearClosed) return "Academic Year Closed";

        return "School Holiday";
    }, [selectedYear, today, activeTerm, settings, academicYearClosed]);

    function updateTerm(id, field, value) {
        setSettings(previous => ({
            ...previous,
            terms: previous.terms.map(term =>
                term.id === id ? { ...term, [field]: value } : term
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

    return (
        <div className={`academic-calendar-page ${darkMode ? "dark" : "light"}`}>

            <header className="academic-calendar-header">
                <div>
                    <span className="academic-eyebrow">
                        SCHOOL MANAGEMENT
                    </span>

                    <h1>
                        <CalendarDays size={27} />
                        Academic Calendar
                    </h1>

                    <p>
                        Manage academic years, terms and school holidays.
                    </p>
                </div>

                <div className="academic-header-actions">
                    <div className="academic-year-selector">
                        <label>Academic Year</label>

                        <select
                            value={selectedYear}
                            onChange={event =>
                                setSelectedYear(Number(event.target.value))
                            }
                        >
                            {yearOptions.map(year => (
                                <option key={year} value={year}>
                                    {year}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button
                        className="academic-settings-button"
                        onClick={() => {
                            setSettingsOpen(!settingsOpen);
                            setError("");
                            setMessage("");
                        }}
                    >
                        <Settings2 size={17} />
                        {settingsOpen ? "Close Settings" : "Calendar Settings"}
                    </button>
                </div>
            </header>

            {message && (
                <div className="academic-message success">
                    <CheckCircle2 size={17} />
                    {message}
                </div>
            )}

            {error && (
                <div className="academic-message error">
                    <AlertCircle size={17} />
                    {error}
                </div>
            )}

            {settingsOpen && (
                <section className="academic-settings-panel">
                    <div className="academic-settings-heading">
                        <div>
                            <span className="academic-eyebrow">
                                CONFIGURATION
                            </span>
                            <h2>Academic Year & Term Settings</h2>
                            <p>
                                Configure when the school year, terms and
                                holidays begin and end.
                            </p>
                        </div>

                        <Settings2 size={25} />
                    </div>

                    <div className="academic-settings-block">
                        <h3>Academic Year Duration</h3>

                        <div className="academic-settings-fields">
                            <label>
                                Academic Year Starts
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
                                Academic Year Ends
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

                    <div className="academic-settings-block">
                        <h3>Academic Terms</h3>

                        <div className="academic-config-list">
                            {settings.terms.map(term => (
                                <div
                                    className={`academic-config-card ${term.color}`}
                                    key={term.id}
                                >
                                    <div className="academic-config-title">
                                        <GraduationCap size={19} />
                                        <strong>{term.name}</strong>
                                    </div>

                                    <div className="academic-settings-fields">
                                        <label>
                                            Starts
                                            <MonthSelect
                                                value={term.start}
                                                onChange={value =>
                                                    updateTerm(term.id, "start", value)
                                                }
                                            />
                                        </label>

                                        <label>
                                            Ends
                                            <MonthSelect
                                                value={term.end}
                                                onChange={value =>
                                                    updateTerm(term.id, "end", value)
                                                }
                                            />
                                        </label>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="academic-settings-block">
                        <h3>School Holidays</h3>

                        <div className="academic-config-list">
                            {settings.holidays.map(holiday => (
                                <div
                                    className="academic-config-card holiday"
                                    key={holiday.id}
                                >
                                    <div className="academic-config-title">
                                        <Sun size={19} />
                                        <strong>{holiday.name}</strong>
                                    </div>

                                    <div className="academic-settings-fields">
                                        <label>
                                            Starts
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
                                            Ends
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
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="academic-settings-actions">
                        <button
                            className="academic-reset-button"
                            onClick={resetSettings}
                        >
                            <RotateCcw size={16} />
                            Reset Defaults
                        </button>

                        <button
                            className="academic-cancel-button"
                            onClick={cancelSettings}
                        >
                            Cancel
                        </button>

                        <button
                            className="academic-save-button"
                            onClick={saveSettings}
                        >
                            <Save size={16} />
                            Save Settings
                        </button>
                    </div>
                </section>
            )}

            <section className="academic-current-banner">
                <div className="academic-current-icon">
                    {academicYearClosed
                        ? <CheckCircle2 size={25} />
                        : activeTerm
                            ? <BookOpen size={25} />
                            : <Sun size={25} />
                    }
                </div>

                <div>
                    <span>CURRENT ACADEMIC STATUS</span>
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
                </div>

                <div className="academic-live-indicator">
                    <span />
                    {isCurrentYear ? "LIVE CALENDAR" : "YEAR VIEW"}
                </div>
            </section>

            <div className="academic-stats-grid">
                <div className="academic-stat-card">
                    <span>Academic Year</span>
                    <strong>{selectedYear}</strong>
                    <small>
                        {MONTHS[settings.academicStart - 1]} – {MONTHS[settings.academicEnd - 1]}
                    </small>
                </div>

                <div className="academic-stat-card">
                    <span>Completed Terms</span>
                    <strong>{completedTerms} / 3</strong>
                    <small>Based on calendar dates</small>
                </div>

                <div className="academic-stat-card">
                    <span>Current Term</span>
                    <strong>{activeTerm?.name || "—"}</strong>
                    <small>{activeTerm ? "Currently running" : currentStatus}</small>
                </div>

                <div className="academic-stat-card">
                    <span>Term Progress</span>
                    <strong>{Math.round(completedTerms / 3 * 100)}%</strong>
                    <small>Completed academic terms</small>
                </div>
            </div>

            <section className="academic-section">
                <div className="academic-section-heading">
                    <div>
                        <h2>Annual Timeline</h2>
                        <p>{selectedYear} academic year overview</p>
                    </div>

                    <span className="academic-today-label">
                        {isCurrentYear ? "TODAY" : "YEAR VIEW"}
                    </span>
                </div>

                <div className="academic-month-grid">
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

                        const isToday = isCurrentYear && monthNumber === today.month;

                        return (
                            <div
                                key={month}
                                className={[
                                    "academic-month-card",
                                    term ? `term-${term.color}` : "holiday-month",
                                    status,
                                    isToday ? "today-month" : ""
                                ].join(" ")}
                            >
                                <span className="academic-month-name">
                                    {month.slice(0, 3)}
                                </span>

                                <strong>
                                    {term ? term.name : "Holiday"}
                                </strong>

                                <small>
                                    {term
                                        ? "School term"
                                        : holiday?.name || "School break"
                                    }
                                </small>

                                {status === "completed" && (
                                    <CheckCircle2 size={15} />
                                )}

                                {isToday && (
                                    <span className="academic-now-dot">
                                        NOW
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>

            <section className="academic-section">
                <div className="academic-section-heading">
                    <div>
                        <h2>Term Breakdown</h2>
                        <p>Progress of all three academic terms</p>
                    </div>
                </div>

                <div className="academic-term-list">
                    {settings.terms.map(term => {
                        const status = getPeriodStatus(
                            today.month,
                            selectedYear,
                            today,
                            [term]
                        );

                        return (
                            <div
                                key={term.id}
                                className={`academic-term-card ${term.color}`}
                            >
                                <div className="academic-term-icon">
                                    <GraduationCap size={23} />
                                </div>

                                <div className="academic-term-info">
                                    <h3>{term.name}</h3>
                                    <p>Academic term</p>
                                    <strong>
                                        {MONTHS[term.start - 1]} – {MONTHS[term.end - 1]}
                                    </strong>
                                </div>

                                <div className={`academic-term-status ${status}`}>
                                    {status === "completed" ? (
                                        <CheckCircle2 size={16} />
                                    ) : status === "active" ? (
                                        <Clock3 size={16} />
                                    ) : (
                                        <CalendarCheck size={16} />
                                    )}

                                    {status === "completed"
                                        ? "Completed"
                                        : status === "active"
                                            ? "In Progress"
                                            : "Upcoming"
                                    }
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            <section className="academic-section">
                <div className="academic-section-heading">
                    <div>
                        <h2>School Holidays</h2>
                        <p>Scheduled school breaks</p>
                    </div>
                </div>

                <div className="academic-holiday-grid">
                    {settings.holidays.map(holiday => (
                        <div
                            className="academic-holiday-card"
                            key={holiday.id}
                        >
                            <Sun size={21} />

                            <div>
                                <strong>{holiday.name}</strong>
                                <p>
                                    {MONTHS[holiday.start - 1]}
                                    {holiday.start !== holiday.end
                                        ? ` – ${MONTHS[holiday.end - 1]}`
                                        : ""
                                    }
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <div className="academic-calendar-note">
                <Clock3 size={17} />
                <p>
                    The calendar uses East Africa Time (Africa/Nairobi).
                    It automatically detects the current academic year.
                    Calendar settings currently apply to this page session.
                </p>
            </div>

        </div>
    );
}
