import React, { useEffect, useMemo, useState } from "react";
import "../styles/attendance.css";

const SCHOOL_CLASSES = [
  "PG", "PP1", "PP2",
  "Grade 1", "Grade 2", "Grade 3",
  "Grade 4", "Grade 5", "Grade 6",
  "Grade 7", "Grade 8", "Grade 9"
];

const STORAGE_KEY = "school-class-attendance";

const readRecords = () => {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const number = (value) => {
  const result = Number(value);
  return Number.isFinite(result) && result >= 0 ? result : 0;
};

const percentage = (part, total) =>
  total > 0 ? (part / total) * 100 : 0;

const formatPercent = (value) => `${value.toFixed(1)}%`;

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric"
      });
};

export default function Attendance({ darkMode = false }) {
  const [records, setRecords] = useState(readRecords);
  const [selectedClass, setSelectedClass] = useState("All Classes");
  const [selectedDate, setSelectedDate] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const refresh = () => setRecords(readRecords());

    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);

    const interval = window.setInterval(refresh, 5000);

    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
      window.clearInterval(interval);
    };
  }, []);

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const classMatches =
        selectedClass === "All Classes" ||
        record.className === selectedClass;

      const dateMatches =
        !selectedDate || record.date === selectedDate;

      const searchMatches =
        !search ||
        String(record.className || "")
          .toLowerCase()
          .includes(search.toLowerCase());

      return classMatches && dateMatches && searchMatches;
    });
  }, [records, selectedClass, selectedDate, search]);

  const summary = useMemo(() => {
    return filteredRecords.reduce(
      (result, record) => {
        result.present += number(record.present);
        result.absent += number(record.absent);
        result.total += number(
          record.total !== undefined
            ? record.total
            : number(record.present) + number(record.absent)
        );
        return result;
      },
      { present: 0, absent: 0, total: 0 }
    );
  }, [filteredRecords]);

  const attendanceRate = percentage(
    summary.present,
    summary.total
  );

  const genderSummary = useMemo(() => {
    const hasGenderData = filteredRecords.some(
      (record) =>
        record.boysPresent !== undefined ||
        record.girlsPresent !== undefined ||
        record.boysAbsent !== undefined ||
        record.girlsAbsent !== undefined
    );

    if (!hasGenderData) {
      return { available: false, boysPresent: 0, boysAbsent: 0,
        girlsPresent: 0, girlsAbsent: 0 };
    }

    return filteredRecords.reduce(
      (result, record) => {
        result.boysPresent += number(record.boysPresent);
        result.boysAbsent += number(record.boysAbsent);
        result.girlsPresent += number(record.girlsPresent);
        result.girlsAbsent += number(record.girlsAbsent);
        return result;
      },
      {
        available: true,
        boysPresent: 0,
        boysAbsent: 0,
        girlsPresent: 0,
        girlsAbsent: 0
      }
    );
  }, [filteredRecords]);

  const classPerformance = useMemo(() => {
    return SCHOOL_CLASSES.map((className) => {
      const classRecords = filteredRecords.filter(
        (record) => record.className === className
      );

      const present = classRecords.reduce(
        (sum, record) => sum + number(record.present), 0
      );

      const absent = classRecords.reduce(
        (sum, record) => sum + number(record.absent), 0
      );

      const total = present + absent;

      return {
        className,
        present,
        absent,
        total,
        rate: percentage(present, total),
        submissions: classRecords.length
      };
    });
  }, [filteredRecords]);

  const trendData = useMemo(() => {
    const grouped = {};

    filteredRecords.forEach((record) => {
      if (!record.date) return;

      if (!grouped[record.date]) {
        grouped[record.date] = { present: 0, total: 0 };
      }

      grouped[record.date].present += number(record.present);
      grouped[record.date].total +=
        number(record.present) + number(record.absent);
    });

    return Object.entries(grouped)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-7)
      .map(([date, value]) => ({
        date,
        rate: percentage(value.present, value.total)
      }));
  }, [filteredRecords]);

  const chartPoints = useMemo(() => {
    if (trendData.length === 0) return "";

    const width = 600;
    const height = 190;
    const left = 35;
    const right = 15;
    const top = 15;
    const bottom = 25;
    const usableWidth = width - left - right;
    const usableHeight = height - top - bottom;

    return trendData.map((item, index) => {
      const x =
        trendData.length === 1
          ? width / 2
          : left + (index / (trendData.length - 1)) * usableWidth;

      const y = top + (1 - item.rate / 100) * usableHeight;

      return `${x},${y}`;
    }).join(" ");
  }, [trendData]);

  const genderTotal =
    genderSummary.boysPresent +
    genderSummary.boysAbsent +
    genderSummary.girlsPresent +
    genderSummary.girlsAbsent;

  const genderPresent =
    genderSummary.boysPresent + genderSummary.girlsPresent;

  return (
    <main className={`admin-attendance ${darkMode ? "attendance-dark" : "attendance-light"}`}>
      <header className="aa-header">
        <div>
          <span className="aa-eyebrow">SCHOOL MANAGEMENT</span>
          <h1>Attendance Overview</h1>
          <p>Monitor attendance performance across all school classes.</p>
        </div>

        <div className="aa-header-icon">
          <span>✓</span>
        </div>
      </header>

      <section className="aa-filter-panel">
        <div className="aa-filter-heading">
          <div>
            <h2>Attendance Reports</h2>
            <p>Filter the records you want to analyse.</p>
          </div>
          <span className="aa-live-label">
            {filteredRecords.length} RECORD{filteredRecords.length === 1 ? "" : "S"}
          </span>
        </div>

        <div className="aa-filters">
          <div className="aa-filter-field">
            <label htmlFor="aa-class">Class</label>
            <select
              id="aa-class"
              value={selectedClass}
              onChange={(event) => setSelectedClass(event.target.value)}
            >
              <option>All Classes</option>
              {SCHOOL_CLASSES.map((className) => (
                <option key={className}>{className}</option>
              ))}
            </select>
          </div>

          <div className="aa-filter-field">
            <label htmlFor="aa-date">Attendance date</label>
            <input
              id="aa-date"
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
            />
          </div>

          <div className="aa-filter-field aa-search-field">
            <label htmlFor="aa-search">Search class</label>
            <input
              id="aa-search"
              type="search"
              placeholder="Search class..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <button
            type="button"
            className="aa-reset-button"
            onClick={() => {
              setSelectedClass("All Classes");
              setSelectedDate("");
              setSearch("");
            }}
          >
            Reset filters
          </button>
        </div>
      </section>

      <section className="aa-stat-grid">
        <article className="aa-stat-card">
          <div className="aa-stat-top">
            <span>Total Present</span>
            <span className="aa-stat-icon blue">✓</span>
          </div>
          <strong>{summary.present.toLocaleString()}</strong>
          <small>Present pupils in selected records</small>
        </article>

        <article className="aa-stat-card">
          <div className="aa-stat-top">
            <span>Total Absent</span>
            <span className="aa-stat-icon red">!</span>
          </div>
          <strong>{summary.absent.toLocaleString()}</strong>
          <small>Absent pupils in selected records</small>
        </article>

        <article className="aa-stat-card">
          <div className="aa-stat-top">
            <span>Total Recorded</span>
            <span className="aa-stat-icon purple">◎</span>
          </div>
          <strong>{summary.total.toLocaleString()}</strong>
          <small>Present plus absent</small>
        </article>

        <article className="aa-stat-card">
          <div className="aa-stat-top">
            <span>Attendance Rate</span>
            <span className="aa-stat-icon green">↗</span>
          </div>
          <strong>{formatPercent(attendanceRate)}</strong>
          <small>Present pupils divided by total recorded</small>
        </article>
      </section>

      <section className="aa-main-grid">
        <article className="aa-panel aa-trend-panel">
          <div className="aa-panel-heading">
            <div>
              <h2>Attendance Trend</h2>
              <p>Daily attendance percentage from submitted records.</p>
            </div>
            <span className="aa-panel-tag">LAST 7 DATES</span>
          </div>

          {trendData.length > 0 ? (
            <>
              <div className="aa-chart">
                <div className="aa-chart-y-labels">
                  <span>100%</span>
                  <span>75%</span>
                  <span>50%</span>
                  <span>25%</span>
                  <span>0%</span>
                </div>

                <svg
                  viewBox="0 0 600 190"
                  preserveAspectRatio="none"
                  role="img"
                  aria-label="Attendance percentage trend chart"
                >
                  {[15, 52.5, 90, 127.5, 165].map((y) => (
                    <line
                      key={y}
                      x1="35"
                      y1={y}
                      x2="585"
                      y2={y}
                      className="aa-chart-gridline"
                    />
                  ))}

                  <polyline
                    points={chartPoints}
                    className="aa-chart-line"
                    fill="none"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {trendData.map((item, index) => {
                    const x = trendData.length === 1
                      ? 300
                      : 35 + (index / (trendData.length - 1)) * 550;
                    const y = 15 + (1 - item.rate / 100) * 150;

                    return (
                      <circle
                        key={item.date}
                        cx={x}
                        cy={y}
                        r="5"
                        className="aa-chart-dot"
                      />
                    );
                  })}
                </svg>
              </div>

              <div className="aa-chart-labels">
                {trendData.map((item) => (
                  <span key={item.date}>{formatDate(item.date)}</span>
                ))}
              </div>
            </>
          ) : (
            <div className="aa-empty-chart">
              <span className="aa-empty-icon">⌁</span>
              <strong>No attendance trend available</strong>
              <p>Trend information will appear when teachers submit attendance records.</p>
            </div>
          )}
        </article>

        <article className="aa-panel aa-gender-panel">
          <div className="aa-panel-heading">
            <div>
              <h2>Gender Overview</h2>
              <p>Present and absent pupils by gender.</p>
            </div>
          </div>

          {genderSummary.available ? (
            <>
              <div className="aa-gender-total">
                <strong>{genderPresent.toLocaleString()}</strong>
                <span>Gender-recorded pupils present</span>
              </div>

              <div className="aa-gender-row">
                <div className="aa-gender-label">
                  <span><i className="aa-dot boys-dot" /> Boys present</span>
                  <strong>{genderSummary.boysPresent}</strong>
                </div>
                <div className="aa-progress-track">
                  <div
                    className="aa-progress-fill boys-fill"
                    style={{
                      width: `${percentage(genderSummary.boysPresent, genderTotal)}%`
                    }}
                  />
                </div>
                <small>
                  {formatPercent(percentage(
                    genderSummary.boysPresent,
                    genderSummary.boysPresent + genderSummary.boysAbsent
                  ))} attendance
                </small>
              </div>

              <div className="aa-gender-row">
                <div className="aa-gender-label">
                  <span><i className="aa-dot girls-dot" /> Girls present</span>
                  <strong>{genderSummary.girlsPresent}</strong>
                </div>
                <div className="aa-progress-track">
                  <div
                    className="aa-progress-fill girls-fill"
                    style={{
                      width: `${percentage(genderSummary.girlsPresent, genderTotal)}%`
                    }}
                  />
                </div>
                <small>
                  {formatPercent(percentage(
                    genderSummary.girlsPresent,
                    genderSummary.girlsPresent + genderSummary.girlsAbsent
                  ))} attendance
                </small>
              </div>

              <div className="aa-gender-absent">
                <span>Boys absent: <strong>{genderSummary.boysAbsent}</strong></span>
                <span>Girls absent: <strong>{genderSummary.girlsAbsent}</strong></span>
              </div>
            </>
          ) : (
            <div className="aa-gender-empty">
              <span className="aa-gender-empty-icon">♀ ♂</span>
              <strong>Gender data not available yet</strong>
              <p>
                The current attendance records contain only total present
                and absent counts. Gender statistics will appear after
                teacher submissions include separate boys' and girls' figures.
              </p>
            </div>
          )}
        </article>
      </section>

      <section className="aa-panel aa-class-panel">
        <div className="aa-panel-heading">
          <div>
            <h2>Class Attendance Performance</h2>
            <p>Attendance figures for each class in the selected records.</p>
          </div>
          <span className="aa-panel-tag">12 CLASSES</span>
        </div>

        <div className="aa-table-wrap">
          <table className="aa-table">
            <thead>
              <tr>
                <th>Class</th>
                <th>Present</th>
                <th>Absent</th>
                <th>Total</th>
                <th>Attendance</th>
                <th>Submissions</th>
              </tr>
            </thead>
            <tbody>
              {classPerformance.map((item) => (
                <tr key={item.className}>
                  <td className="aa-class-name">{item.className}</td>
                  <td className="aa-present-number">{item.present}</td>
                  <td className="aa-absent-number">{item.absent}</td>
                  <td>{item.total}</td>
                  <td>
                    <div className="aa-table-rate">
                      <div className="aa-mini-track">
                        <div
                          className="aa-mini-fill"
                          style={{ width: `${item.rate}%` }}
                        />
                      </div>
                      <span>{formatPercent(item.rate)}</span>
                    </div>
                  </td>
                  <td>{item.submissions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="aa-panel aa-records-panel">
        <div className="aa-panel-heading">
          <div>
            <h2>Recent Attendance Records</h2>
            <p>Attendance entries submitted for the selected filters.</p>
          </div>
          <span className="aa-panel-tag">{filteredRecords.length} RECORDS</span>
        </div>

        {filteredRecords.length > 0 ? (
          <div className="aa-table-wrap">
            <table className="aa-table">
              <thead>
                <tr>
                  <th>Class</th>
                  <th>Date</th>
                  <th>Present</th>
                  <th>Absent</th>
                  <th>Total</th>
                  <th>Attendance rate</th>
                </tr>
              </thead>
              <tbody>
                {[...filteredRecords]
                  .sort((a, b) => String(b.date).localeCompare(String(a.date)))
                  .map((record, index) => {
                    const present = number(record.present);
                    const absent = number(record.absent);
                    const total = present + absent;

                    return (
                      <tr key={record.id || `${record.className}-${record.date}-${index}`}>
                        <td className="aa-class-name">{record.className || "—"}</td>
                        <td>{formatDate(record.date)}</td>
                        <td className="aa-present-number">{present}</td>
                        <td className="aa-absent-number">{absent}</td>
                        <td>{total}</td>
                        <td>
                          <span className="aa-rate-pill">
                            {formatPercent(percentage(present, total))}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="aa-empty-records">
            <span className="aa-empty-icon">▤</span>
            <strong>No attendance records found</strong>
            <p>
              Records submitted by teachers will appear here.
              Try changing the selected filters if records already exist.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
