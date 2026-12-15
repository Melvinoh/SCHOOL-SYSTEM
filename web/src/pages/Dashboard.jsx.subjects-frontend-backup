import AcademicCalendar from "./AcademicCalendar";
import AcademicYearSettings from "./AcademicYearSettings";
import Students from "./Students";
import Staffs from "./Staffs";
import Administrators from "./Administrators";
import Parents from "./Parents";
import Attendance from "./Attendance";
import Subjects from "./Subjects";
import Timetable from "./Timetable/Timetable";
import JavisAI from "./JavisAI.jsx";
import React, { useState, useEffect } from "react";
import { apiRequest } from "../services/api";
import DashboardAnalytics from "../components/DashboardAnalytics";

import {
    LayoutDashboard,
    GraduationCap,
    Users,
    BriefcaseBusiness,
    ShieldCheck,
    BookOpen,
    CalendarDays,
    ClipboardCheck,
    Wallet,
    FileText,
    MessageCircle,
    Settings,
    ScrollText,
    Plus,
    Bell,
    Sun,
    Moon,
    Menu,
    LogOut,
    ChevronDown,
    CircleHelp,
    ArrowRight,
    X,
    Calendar,
    ChartColumn,
    Activity,
    Bot
} from "lucide-react";

const navigation = [
    {
        title: "MAIN MENU",
        items: [
            { name: "Dashboard", icon: LayoutDashboard, permission: null },
            { name: "Javis AI", icon: Bot, permission: null },
            { name: "Students", icon: GraduationCap, permission: ["create_students", "delete_students"] },
            { name: "Staffs", icon: BriefcaseBusiness, permission: ["view_teachers", "view_staff"] },
            { name: "Parents", icon: Users, permission: ["create_parents", "delete_parents"] },
            { name: "Administrators", icon: ShieldCheck, permission: ["view_administrators"] }
        ]
    },
    {
        title: "ACADEMIC",
        items: [
            { name: "Classes", icon: BookOpen, permission: null },
            { name: "Subjects", icon: GraduationCap, permission: null },
            { name: "Attendance", icon: ClipboardCheck, permission: null },
            { name: "Examinations", icon: FileText, permission: null },
            { name: "Timetable", icon: CalendarDays, permission: null },
            { name: "Academic Calendar", icon: Calendar, permission: null },
            { name: "Academic Year & Terms", icon: CalendarDays, permission: null }
        ]
    },
    {
        title: "MANAGEMENT",
        items: [
            { name: "Fees & Payments", icon: Wallet, permission: null },
            { name: "Reports", icon: ChartColumn, permission: null },
            { name: "Communication", icon: MessageCircle, permission: null }
        ]
    },
    {
        title: "SYSTEM",
        items: [
            { name: "Permissions", icon: ShieldCheck, permission: ["manage_permissions"] },
            { name: "Audit Logs", icon: ScrollText, permission: ["view_audit_logs"] },
            { name: "School Settings", icon: Settings, permission: ["manage_permissions"] }
        ]
    }
];

const statistics = [
    {
        title: "Total Students",
        value: "—",
        change: "Student records",
        icon: GraduationCap,
        color: "blue"
    },
    {
        title: "Total Teachers",
        value: "—",
        change: "Teacher records",
        icon: BriefcaseBusiness,
        color: "purple"
    },
    {
        title: "Total Parents",
        value: "—",
        change: "Parent accounts",
        icon: Users,
        color: "green"
    },
    {
        title: "Total Staff",
        value: "—",
        change: "Staff records",
        icon: ShieldCheck,
        color: "orange"
    }
];

function Dashboard({ user, onLogout }) {
    const [activePage, setActivePage] = useState("Dashboard");

    const [darkMode, setDarkMode] = useState(() => {
        return localStorage.getItem("school-system-theme") !== "light";
    });

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [dashboardData, setDashboardData] = useState(null);
    const [dashboardLoading, setDashboardLoading] = useState(true);
    const [reportData, setReportData] = useState(null);

    useEffect(() => {
        const theme = darkMode ? "dark" : "light";

        document.documentElement.setAttribute("data-theme", theme);
        document.body.setAttribute("data-theme", theme);

        document.documentElement.classList.toggle("school-dark-mode", darkMode);
        document.body.classList.toggle("school-dark-mode", darkMode);

        document.documentElement.style.backgroundColor = darkMode
            ? "#0b1120"
            : "#eef2f8";

        document.body.style.backgroundColor = darkMode
            ? "#0b1120"
            : "#eef2f8";

        document.body.style.color = darkMode
            ? "#f1f5f9"
            : "#10264b";

        localStorage.setItem("school-system-theme", theme);
    }, [darkMode]);

    useEffect(() => {
        let active = true;

        apiRequest("/dashboard")
            .then(result => {
                if (active) {
                    setDashboardData(result.data);
                }
            })
            .catch(error => {
                console.error("Dashboard data error:", error.message);
            })
            .finally(() => {
                if (active) {
                    setDashboardLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        let active = true;

        apiRequest("/reports/summary")
            .then(result => {
                if (active) {
                    setReportData(result.data);
                }
            })
            .catch(error => {
                console.error("Dashboard analytics error:", error.message);
            });

        return () => {
            active = false;
        };
    }, []);


    useEffect(() => {
        const container = document.querySelector(".admin-dashboard");
        if (!container) return;

        const elements = container.querySelectorAll(
            ".welcome-section, .statistics-section, .stat-card, " +
            ".dashboard-panel, .module-placeholder, " +
            ".attendance-page, .academic-calendar-page, " +
            ".academic-year-settings"
        );

        if (!("IntersectionObserver" in window)) {
            elements.forEach(element => element.classList.add("is-visible"));
            return;
        }

        const observer = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.08,
                rootMargin: "0px 0px -35px 0px"
            }
        );

        elements.forEach((element, index) => {
            element.classList.add("admin-reveal");
            element.style.transitionDelay = `${Math.min(index % 5, 4) * 65}ms`;
            observer.observe(element);
        });

        return () => observer.disconnect();
    }, [activePage]);

    const permissions = user?.permissions || [];

    function canAccess(permission) {
        if (!permission) return true;

        return permission.some(item => permissions.includes(item));
    }

    function openPage(page) {
        setActivePage(page);
        setSidebarOpen(false);
    }

    const quickActions = [
        {
            label: "Create Student",
            permission: "create_students",
            page: "Students",
            icon: Plus
        },
        {
            label: "Manage Staff",
            permission: "view_staff",
            page: "Staffs",
            icon: Plus
        },
        {
            label: "Create Parent",
            permission: "create_parents",
            page: "Parents",
            icon: Plus
        },
        {
            label: "Manage Permissions",
            permission: "manage_permissions",
            page: "Permissions",
            icon: ShieldCheck
        }
    ];

    const availableQuickActions = quickActions.filter(action =>
        permissions.includes(action.permission)
    );

    return (
        <div className={`admin-dashboard ${darkMode ? "dark-theme" : "light-theme"}`}>

            {sidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside className={`dashboard-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>

                <div className="sidebar-brand">
                    <div className="brand-logo">S</div>

                    <div>
                        <h2>PCEA<span>ACADEMY</span></h2>
                        <small>MANAGEMENT PORTAL</small>
                    </div>

                    <button
                        className="sidebar-close"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close sidebar"
                    >
                        <X size={19} />
                    </button>
                </div>

                <div className="school-profile">
                    <div className="school-avatar">
                        <GraduationCap size={21} />
                    </div>

                    <div>
                        <strong>PCEA Academy</strong>
                        <small>School Administration</small>
                    </div>

                    <ChevronDown size={16} />
                </div>

                <nav className="sidebar-navigation">
                    {navigation.map(group => {
                        const visibleItems = group.items.filter(item =>
                            canAccess(item.permission)
                        );

                        if (!visibleItems.length) return null;

                        return (
                            <div className="nav-group" key={group.title}>
                                <p className="nav-heading">{group.title}</p>

                                {visibleItems.map(item => {
                                    const Icon = item.icon;

                                    return (
                                        <button
                                            key={item.name}
                                            className={`nav-item ${activePage === item.name ? "active" : ""}`}
                                            onClick={() => openPage(item.name)}
                                        >
                                            <span className="nav-icon">
                                                <Icon size={18} strokeWidth={1.8} />
                                            </span>

                                            <span>{item.name}</span>

                                            {activePage === item.name && (
                                                <span className="active-indicator" />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        );
                    })}
                </nav>

                <div className="sidebar-bottom">
                    <div className="sidebar-help">
                        <div className="help-icon">
                            <CircleHelp size={19} />
                        </div>

                        <div>
                            <strong>Need help?</strong>
                            <small>Contact system support</small>
                        </div>
                    </div>

                    <button className="sidebar-logout" onClick={onLogout}>
                        <LogOut size={17} />
                        Sign Out
                    </button>
                </div>
            </aside>

            <main className="dashboard-main">

                <header className="dashboard-topbar">
                    <div className="topbar-left">
                        <button
                            className="mobile-menu-button"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open sidebar"
                        >
                            <Menu size={23} />
                        </button>

                        <div>
                            <p className="breadcrumb">
                                School Management / <strong>{activePage}</strong>
                            </p>

                            <h2>{activePage}</h2>
                        </div>
                    </div>

                    <div className="topbar-actions">
                        <button
                            className="theme-button"
                            onClick={() => setDarkMode(!darkMode)}
                            title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
                        >
                            {darkMode ? <Sun size={19} /> : <Moon size={19} />}
                        </button>

                        <button className="notification-button" title="Notifications">
                            <Bell size={19} />
                            <span />
                        </button>

                        <div className="topbar-user">
                            <div className="user-avatar">
                                {user?.firstName?.charAt(0) || "A"}
                            </div>

                            <div className="topbar-user-details">
                                <strong>
                                    {user?.firstName} {user?.secondName}
                                </strong>

                                <small>{user?.role || "Administrator"}</small>
                            </div>

                            <ChevronDown size={16} />
                        </div>
                    </div>
                </header>

                <div className="dashboard-content">

                    {activePage === "Javis AI" ? (
                        <JavisAI />
                    ) : activePage === "Dashboard" ? (
                        <>

                            <section className="welcome-section">
                                <div className="welcome-message">
                                    <span className="welcome-label">
                                        ADMINISTRATOR OVERVIEW
                                    </span>

                                    <h1>
                                        Welcome back, {user?.firstName || "Administrator"}!
                                    </h1>

                                    <p>
                                        Here's what's happening across your school today.
                                    </p>
                                </div>

                                <div className="welcome-date">
                                    <CalendarDays size={17} />

                                    {new Date().toLocaleDateString("en-KE", {
                                        weekday: "long",
                                        day: "numeric",
                                        month: "long",
                                        year: "numeric"
                                    })}
                                </div>
                            </section>

                            <section className="statistics-section">
                                <div className="section-heading">
                                    <div>
                                        <h3>School Overview</h3>
                                        <p>A summary of your school population</p>
                                    </div>

                                    <span className="live-label">
                                        <i /> SYSTEM OVERVIEW
                                    </span>
                                </div>

                                <div className="statistics-grid">
                                    {statistics.map(stat => {
                                        const Icon = stat.icon;

                                        const dataKey =
                                            stat.title === "Total Students"
                                                ? "students"
                                                : stat.title === "Total Teachers"
                                                    ? "teachers"
                                                    : stat.title === "Total Parents"
                                                        ? "parents"
                                                        : "staff";

                                        return (
                                            <div className="stat-card" key={stat.title}>
                                                <div className={`stat-icon ${stat.color}`}>
                                                    <Icon size={23} strokeWidth={1.8} />
                                                </div>

                                                <p>{stat.title}</p>

                                                <h2>
                                                    {dashboardLoading
                                                        ? "..."
                                                        : dashboardData?.totals?.[dataKey] ?? "—"}
                                                </h2>

                                                <small>{stat.change}</small>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>

                            <DashboardAnalytics data={reportData} />

                            <section className="dashboard-bottom-grid">

                                <div className="dashboard-panel activity-panel">
                                    <div className="panel-heading">
                                        <div>
                                            <h3>Recent Activities</h3>
                                            <p>Latest events across your school</p>
                                        </div>

                                        <button className="text-action">
                                            View all
                                        </button>
                                    </div>

                                    <div className="empty-activity">
                                        <div>
                                            <Activity size={27} />
                                        </div>

                                        <strong>No recent activities yet</strong>
                                        <p>System activities will appear here.</p>
                                    </div>
                                </div>

                                <div className="dashboard-panel quick-actions-panel">
                                    <div className="panel-heading">
                                        <div>
                                            <h3>Quick Actions</h3>
                                            <p>Frequently used operations</p>
                                        </div>
                                    </div>

                                    <div className="quick-actions-list">
                                        {availableQuickActions.map(action => {
                                            const Icon = action.icon;

                                            return (
                                                <button
                                                    key={action.label}
                                                    onClick={() => openPage(action.page)}
                                                >
                                                    <span>
                                                        <Icon size={16} />
                                                    </span>

                                                    {action.label}

                                                    <b>
                                                        <ArrowRight size={16} />
                                                    </b>
                                                </button>
                                            );
                                        })}

                                        {availableQuickActions.length === 0 && (
                                            <p className="no-actions">
                                                No quick actions are available for this account.
                                            </p>
                                        )}
                                    </div>
                                </div>

                            </section>

                        </>
                    ) : activePage === "Timetable" ? (
                        <Timetable />
                    ) : activePage === "Attendance" ? (
                        <Attendance darkMode={darkMode} />
                    ) : activePage === "Subjects" ? (
                        <Subjects darkMode={darkMode} />
                    ) : activePage === "Academic Year & Terms" ? (
                        <AcademicYearSettings darkMode={darkMode} />
                    ) : activePage === "Academic Calendar" ? (
                        <AcademicCalendar darkMode={darkMode} />
                    ) : activePage === "Students" ? (
                        <Students />
                    ) : activePage === "Staffs" ? (
                        <Staffs darkMode={darkMode} />
                    ) : activePage === "Parents" ? (
                        <Parents />
                    ) : activePage === "Administrators" ? (
                        <Administrators darkMode={darkMode} />
                    ) : (
                        <section className="module-placeholder">
                            <div className="module-placeholder-icon">
                                <LayoutDashboard size={30} />
                            </div>

                            <span>ADMINISTRATION MODULE</span>

                            <h2>{activePage}</h2>

                            <p>
                                This section is part of the school management system.
                                Its frontend will be built next.
                            </p>

                            <button onClick={() => openPage("Dashboard")}>
                                <ArrowRight size={16} />
                                Back to Dashboard
                            </button>
                        </section>
                    )}

                    <footer className="dashboard-footer">
                        <span>
                            © {new Date().getFullYear()} School Management System
                        </span>

                        <span>
                            Administration Portal · Version 1.0
                        </span>
                    </footer>

                </div>
            </main>
        </div>
    );
}

export default Dashboard;
