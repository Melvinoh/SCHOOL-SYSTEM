import React, { useState } from "react";
import Signup from "./pages/Signup.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";

function App() {
    const [currentPage, setCurrentPage] = useState(() => {
        return localStorage.getItem("school_token")
            ? "dashboard"
            : "signup";
    });

    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(
                localStorage.getItem("school_user")
            );
        } catch {
            return null;
        }
    });

    function handleLogin(data) {
        localStorage.setItem("school_token", data.token);
        localStorage.setItem(
            "school_user",
            JSON.stringify(data.user)
        );

        setUser(data.user);
        setCurrentPage("dashboard");
    }

    function handleLogout() {
        localStorage.removeItem("school_token");
        localStorage.removeItem("school_user");

        setUser(null);
        setCurrentPage("login");
    }

    if (currentPage === "dashboard" && user) {
        return (
            <Dashboard
                user={user}
                onLogout={handleLogout}
            />
        );
    }

    if (currentPage === "login") {
        return (
            <Login
                onSignup={() => setCurrentPage("signup")}
                onLogin={handleLogin}
            />
        );
    }

    return (
        <Signup
            onLogin={() => setCurrentPage("login")}
        />
    );
}

export default App;
