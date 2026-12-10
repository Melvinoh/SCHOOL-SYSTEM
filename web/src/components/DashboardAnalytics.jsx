import React, { useEffect, useMemo, useState } from "react";

const ATTENDANCE_STORAGE_KEY = "school-class-attendance";

const number = value => Number(value || 0);

function Empty({ message = "No records available yet." }) {
    return <div className="education-chart-empty">{message}</div>;
}

function EnrollmentChart({ data = [] }) {
    const rows = data.filter(item => number(item.total) > 0);
    const maximum = Math.max(1, ...rows.map(item => number(item.total)));

    return (
        <div className="education-bar-chart">
            {rows.length ? rows.map(item => (
                <div className="education-bar-item" key={item.id}>
                    <div className="education-bar-value">{number(item.total)}</div>
                    <div className="education-bar-track">
                        <div
                            className="education-bar-fill"
                            style={{ height: `${Math.max(4, number(item.total) / maximum * 100)}%` }}
                        />
                    </div>
                    <span>{item.name}</span>
                </div>
            )) : <Empty message="Student enrolment will appear when students are registered." />}
        </div>
    );
}

function GenderChart({ data = [] }) {
    const total = data.reduce((sum, item) => sum + number(item.total), 0);
    const find = name => number(data.find(
        item => String(item.gender || "").toLowerCase() === name
    )?.total);

    const male = find("male");
    const female = find("female");
    const other = total - male - female;
    const malePercent = total ? male / total * 100 : 0;
    const femalePercent = total ? female / total * 100 : 0;
    const femaleEnd = malePercent + femalePercent;

    if (!total) {
        return <Empty message="Gender distribution will appear when student records are added." />;
    }

    return (
        <div className="education-gender-chart">
            <div
                className="education-donut"
                style={{
                    background: `conic-gradient(#62a5ff 0% ${malePercent}%, #43d6a0 ${malePercent}% ${femaleEnd}%, #a78bfa ${femaleEnd}% 100%)`
                }}
            >
                <div className="education-donut-center">
                    <strong>{total}</strong>
                    <span>Students</span>
                </div>
            </div>

            <div className="education-legend">
                <div><i className="legend-blue" /><span>Male</span><strong>{male}</strong></div>
                <div><i className="legend-green" /><span>Female</span><strong>{female}</strong></div>
                <div><i className="legend-purple" /><span>Other</span><strong>{other}</strong></div>
            </div>
        </div>
    );
}

/* Read the actual attendance records saved by the attendance page. */
function getStoredAttendance() {
    try {
        const records = JSON.parse(
            localStorage.getItem(ATTENDANCE_STORAGE_KEY) || "[]"
        );

        return Array.isArray(records) ? records : [];
    } catch {
        return [];
    }
}

function AttendanceChart({ data = [] }) {
    const [storedRecords, setStoredRecords] = useState(getStoredAttendance);

    useEffect(() => {
        const refreshRecords = () => {
            setStoredRecords(getStoredAttendance());
        };

        window.addEventListener("storage", refreshRecords);
        window.addEventListener("focus", refreshRecords);

        const interval = window.setInterval(refreshRecords, 5000);

        return () => {
            window.removeEventListener("storage", refreshRecords);
            window.removeEventListener("focus", refreshRecords);
            window.clearInterval(interval);
        };
    }, []);

    const chartData = useMemo(() => {
        /*
         * Prefer actual class attendance records.
         * If none exist, use the existing dashboard analytics data.
         */
        if (storedRecords.length) {
            const grouped = {};

            storedRecords.forEach(record => {
                if (!record.date) return;

                const date = String(record.date).slice(0, 10);
                const present = number(record.present);
                const absent = number(record.absent);
                const total = number(record.total) || present + absent;

                if (!total) return;

                if (!grouped[date]) {
                    grouped[date] = {
                        date,
                        present: 0,
                        absent: 0,
                        total: 0
                    };
                }

                grouped[date].present += present;
                grouped[date].absent += absent;
                grouped[date].total += total;
            });

            const dailyRows = Object.values(grouped)
                .sort((a, b) => a.date.localeCompare(b.date))
                .slice(-7);

            if (dailyRows.length) {
                return dailyRows.map(item => ({
                    ...item,
                    label: new Date(`${item.date}T00:00:00`).toLocaleDateString(
                        "en-KE",
                        { day: "numeric", month: "short" }
                    ),
                    rate: item.total
                        ? item.present / item.total * 100
                        : 0
                }));
            }
        }

        return data.slice(-7).map(item => {
            const total = number(item.total);
            const present = number(item.present);

            return {
                ...item,
                label: item.month
                    ? new Date(`${item.month}-01T00:00:00`).toLocaleDateString(
                        "en",
                        { month: "short" }
                    )
                    : item.month || "",
                rate: total ? present / total * 100 : 0
            };
        });
    }, [storedRecords, data]);

    if (!chartData.length) {
        return (
            <Empty message="Attendance trends will appear after attendance is recorded." />
        );
    }

    const averageRate = chartData.reduce(
        (sum, item) => sum + item.rate,
        0
    ) / chartData.length;

    const chartWidth = 600;
    const chartHeight = 205;
    const left = 35;
    const right = 575;
    const top = 25;
    const bottom = 175;

    const getX = index => chartData.length === 1
        ? (left + right) / 2
        : left + index * ((right - left) / (chartData.length - 1));

    const getY = rate => bottom - (Math.max(0, Math.min(100, rate)) / 100) * (bottom - top);

    const points = chartData.map((item, index) => (
        `${getX(index)},${getY(item.rate)}`
    )).join(" ");

    const areaPoints = `${left},${bottom} ${points} ${right},${bottom}`;

    return (
        <div className="education-attendance-chart">
            <div className="attendance-chart-summary">
                <div>
                    <span>Average attendance rate</span>
                    <strong>{averageRate.toFixed(1)}%</strong>
                </div>
                <span className="attendance-chart-period">
                    Last {chartData.length} recorded days
                </span>
            </div>

            <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                role="img"
                aria-label="Attendance percentage trend line"
            >
                <defs>
                    <linearGradient
                        id="dashboardAttendanceGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                    >
                        <stop offset="0%" stopColor="#3985f7" stopOpacity=".25" />
                        <stop offset="100%" stopColor="#3985f7" stopOpacity="0" />
                    </linearGradient>
                </defs>

                {[0, 25, 50, 75, 100].map(value => {
                    const y = getY(value);

                    return (
                        <g key={value}>
                            <line
                                x1={left}
                                y1={y}
                                x2={right}
                                y2={y}
                                className="attendance-grid-line"
                            />
                            <text
                                x="25"
                                y={y - 5}
                                textAnchor="end"
                                className="attendance-axis-label"
                            >
                                {value}%
                            </text>
                        </g>
                    );
                })}

                <polygon
                    points={areaPoints}
                    fill="url(#dashboardAttendanceGradient)"
                />

                <polyline
                    points={points}
                    className="attendance-trend-line"
                />

                {chartData.map((item, index) => (
                    <g key={item.date || item.month || index}>
                        <circle
                            cx={getX(index)}
                            cy={getY(item.rate)}
                            r="5"
                            className="attendance-trend-point"
                        />
                        <title>
                            {item.label}: {item.rate.toFixed(1)}% attendance
                        </title>
                    </g>
                ))}
            </svg>

            <div className="attendance-month-labels">
                {chartData.map((item, index) => (
                    <span key={item.date || item.month || index}>
                        {item.label}
                    </span>
                ))}
            </div>

            <div className="attendance-chart-legend">
                <span><i /> Attendance rate</span>
                <strong>
                    {number(chartData[chartData.length - 1].rate).toFixed(1)}%
                    <small> Latest recorded rate</small>
                </strong>
            </div>
        </div>
    );
}

function FeesChart({ data = {} }) {
    const invoiced = number(data.invoiced);
    const received = number(data.received);
    const outstanding = number(data.outstanding);
    const receivedPercent = invoiced
        ? Math.min(100, received / invoiced * 100)
        : 0;

    const money = value => `KSh ${value.toLocaleString("en-KE", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    })}`;

    if (!invoiced && !received) {
        return (
            <Empty message="Fee collection analytics will appear when invoices and payments are recorded." />
        );
    }

    return (
        <div className="education-fees-chart">
            <div className="fees-total">
                <span>Total invoiced</span>
                <strong>{money(invoiced)}</strong>
            </div>

            <div className="fees-progress-track">
                <div style={{ width: `${receivedPercent}%` }} />
            </div>

            <div className="fees-legend-row">
                <span><i className="legend-green" /> Collected</span>
                <strong>{money(received)}</strong>
            </div>

            <div className="fees-legend-row">
                <span><i className="legend-orange" /> Outstanding</span>
                <strong>{money(outstanding)}</strong>
            </div>

            <div className="fees-collection-rate">
                {Math.round(receivedPercent)}% of invoiced fees collected
            </div>
        </div>
    );
}

export default function DashboardAnalytics({ data }) {
    const analytics = data || {};

    return (
        <section className="education-analytics-grid">
            <div className="dashboard-panel education-analytics-panel enrollment-panel">
                <div className="panel-heading">
                    <div>
                        <h3>Student Enrolment</h3>
                        <p>Student population across school classes</p>
                    </div>
                    <span className="analytics-tag">ACADEMICS</span>
                </div>
                <EnrollmentChart data={analytics.studentsByClass} />
            </div>

            <div className="dashboard-panel education-analytics-panel distribution-panel">
                <div className="panel-heading">
                    <div>
                        <h3>Gender Distribution</h3>
                        <p>Student population by gender</p>
                    </div>
                    <span className="analytics-tag">STUDENTS</span>
                </div>
                <GenderChart data={analytics.genderSummary} />
            </div>

            <div className="dashboard-panel education-analytics-panel">
                <div className="panel-heading">
                    <div>
                        <h3>Attendance Trends</h3>
                        <p>Daily student attendance performance</p>
                    </div>
                    <span className="analytics-tag">ATTENDANCE</span>
                </div>
                <AttendanceChart data={analytics.attendanceTrend || []} />
            </div>

            <div className="dashboard-panel education-analytics-panel">
                <div className="panel-heading">
                    <div>
                        <h3>School Fees</h3>
                        <p>Collected fees versus outstanding balances</p>
                    </div>
                    <span className="analytics-tag">FINANCE</span>
                </div>
                <FeesChart data={analytics.feeTotals} />
            </div>
        </section>
    );
}
