import React, { useEffect, useMemo, useState } from "react";
import "../styles/attendance-trend.css";

const STORAGE_KEY = "school-class-attendance";

function getRecords() {
  try {
    const records = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(records) ? records : [];
  } catch {
    return [];
  }
}

export default function AttendanceTrend({ darkMode = false }) {
  const [records, setRecords] = useState(getRecords);

  useEffect(() => {
    const refresh = () => setRecords(getRecords());

    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);

    const interval = window.setInterval(refresh, 5000);

    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
      window.clearInterval(interval);
    };
  }, []);

  const trend = useMemo(() => {
    const days = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - i);

      const key = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
      ].join("-");

      const dayRecords = records.filter(record => {
        const recordDate = new Date(record.date);
        if (Number.isNaN(recordDate.getTime())) return false;

        const recordKey = [
          recordDate.getFullYear(),
          String(recordDate.getMonth() + 1).padStart(2, "0"),
          String(recordDate.getDate()).padStart(2, "0")
        ].join("-");

        return recordKey === key;
      });

      const present = dayRecords.reduce(
        (sum, record) => sum + Number(record.present || 0), 0
      );

      const total = dayRecords.reduce(
        (sum, record) => sum + Number(record.total || (
          Number(record.present || 0) + Number(record.absent || 0)
        )), 0
      );

      days.push({
        key,
        label: date.toLocaleDateString("en", { weekday: "short" }),
        fullDate: date.toLocaleDateString("en", {
          day: "numeric",
          month: "short"
        }),
        present,
        total,
        rate: total > 0 ? (present / total) * 100 : 0,
        hasData: total > 0
      });
    }

    return days;
  }, [records]);

  const activeDays = trend.filter(day => day.hasData);
  const average = activeDays.length
    ? activeDays.reduce((sum, day) => sum + day.rate, 0) / activeDays.length
    : 0;

  const chartWidth = 700;
  const chartHeight = 220;
  const left = 42;
  const right = 18;
  const top = 18;
  const bottom = 34;
  const plotWidth = chartWidth - left - right;
  const plotHeight = chartHeight - top - bottom;

  const points = trend.map((day, index) => ({
    ...day,
    x: left + (index / 6) * plotWidth,
    y: top + (1 - day.rate / 100) * plotHeight
  }));

  const line = points.map(point => `${point.x},${point.y}`).join(" ");
  const area = [
    `${points[0].x},${top + plotHeight}`,
    ...points.map(point => `${point.x},${point.y}`),
    `${points[6].x},${top + plotHeight}`
  ].join(" ");

  return (
    <section className={`attendance-trend-card ${darkMode ? "trend-dark" : ""}`}>
      <div className="trend-header">
        <div>
          <span className="trend-eyebrow">ATTENDANCE ANALYTICS</span>
          <h3>Attendance Trend</h3>
          <p>Daily school attendance performance over the last 7 days</p>
        </div>

        <div className="trend-average">
          <span>7-day average</span>
          <strong>{activeDays.length ? `${average.toFixed(1)}%` : "—"}</strong>
        </div>
      </div>

      {activeDays.length === 0 ? (
        <div className="trend-empty">
          <div className="trend-empty-icon">↗</div>
          <strong>No attendance data yet</strong>
          <span>Attendance trends will appear here after teachers submit records.</span>
        </div>
      ) : (
        <>
          <div className="trend-chart">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              role="img"
              aria-label="Attendance percentage trend over the last seven days"
            >
              <defs>
                <linearGradient id="attendanceTrendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3985f7" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#3985f7" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {[0, 25, 50, 75, 100].map(value => {
                const y = top + (1 - value / 100) * plotHeight;

                return (
                  <g key={value}>
                    <line
                      x1={left}
                      y1={y}
                      x2={chartWidth - right}
                      y2={y}
                      className="trend-grid-line"
                    />
                    <text x="3" y={y + 4} className="trend-axis-label">
                      {value}%
                    </text>
                  </g>
                );
              })}

              <polygon points={area} fill="url(#attendanceTrendFill)" />

              <polyline
                points={line}
                fill="none"
                stroke="#3985f7"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {points.map((point, index) => (
                <g key={point.key}>
                  {point.hasData && (
                    <>
                      <circle
                        cx={point.x}
                        cy={point.y}
                        r="7"
                        fill="#3985f7"
                        stroke={darkMode ? "#131f33" : "#ffffff"}
                        strokeWidth="3"
                      />
                      <text
                        x={point.x}
                        y={Math.max(point.y - 15, 12)}
                        textAnchor="middle"
                        className="trend-value-label"
                      >
                        {point.rate.toFixed(0)}%
                      </text>
                    </>
                  )}

                  <text
                    x={point.x}
                    y={chartHeight - 7}
                    textAnchor="middle"
                    className="trend-day-label"
                  >
                    {point.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="trend-footer">
            <div className="trend-legend">
              <span className="trend-legend-dot" />
              <span>Attendance rate</span>
            </div>
            <span className="trend-period">Last 7 days</span>
          </div>
        </>
      )}
    </section>
  );
}
