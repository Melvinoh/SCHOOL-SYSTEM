(() => {
    "use strict";

    const CHAT_STORAGE = "scratch-ai-conversations-v1";
    const REFRESH_KEY = "scratch-auth-refresh";

    const style = document.createElement("style");

    style.textContent = `
        #scratch-auth-overlay {
            position: fixed;
            inset: 0;
            z-index: 99999;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: #101014;
            color: #f5f5f7;
            font-family: system-ui, sans-serif;
        }

        #scratch-auth-overlay * {
            box-sizing: border-box;
        }

        .scratch-auth-card {
            width: 100%;
            max-width: 410px;
            padding: 30px 24px;
            border: 1px solid #34343d;
            border-radius: 20px;
            background: #19191f;
            box-shadow: 0 20px 70px #0008;
        }

        .scratch-auth-logo {
            width: 54px;
            height: 54px;
            display: grid;
            place-items: center;
            margin: 0 auto 18px;
            border-radius: 17px;
            background: #8b5cf6;
            color: white;
            font-size: 25px;
            font-weight: 800;
        }

        .scratch-auth-card h2 {
            margin: 0;
            text-align: center;
            font-size: 25px;
        }

        .scratch-auth-subtitle {
            margin: 9px 0 24px;
            color: #a1a1aa;
            text-align: center;
            font-size: 14px;
        }

        .scratch-auth-field {
            margin-bottom: 15px;
        }

        .scratch-auth-field label {
            display: block;
            margin-bottom: 7px;
            color: #d4d4d8;
            font-size: 13px;
        }

        .scratch-auth-field input {
            width: 100%;
            padding: 13px 14px;
            border: 1px solid #41414b;
            border-radius: 11px;
            outline: none;
            background: #24242c;
            color: white;
            font-size: 15px;
        }

        .scratch-auth-field input:focus {
            border-color: #a78bfa;
        }

        .scratch-auth-submit {
            width: 100%;
            margin-top: 8px;
            padding: 14px;
            border: 0;
            border-radius: 11px;
            background: #8b5cf6;
            color: white;
            font-size: 15px;
            font-weight: 700;
            cursor: pointer;
        }

        .scratch-auth-submit:disabled {
            opacity: .6;
            cursor: wait;
        }

        .scratch-auth-switch {
            margin-top: 20px;
            color: #a1a1aa;
            text-align: center;
            font-size: 14px;
        }

        .scratch-auth-switch button {
            border: 0;
            background: transparent;
            color: #c4b5fd;
            cursor: pointer;
            font-weight: 700;
        }

        .scratch-auth-error {
            min-height: 20px;
            margin-top: 12px;
            color: #fca5a5;
            text-align: center;
            font-size: 13px;
        }

        #scratch-logout {
            margin-left: 8px;
            padding: 6px 10px;
            border: 1px solid #777;
            border-radius: 8px;
            background: transparent;
            color: inherit;
            font-size: 12px;
            cursor: pointer;
        }
    `;

    document.head.appendChild(style);

    const overlay = document.createElement("div");
    overlay.id = "scratch-auth-overlay";

    overlay.innerHTML = `
        <div class="scratch-auth-card">
            <div class="scratch-auth-logo">S</div>

            <h2 id="scratch-auth-heading">Welcome back</h2>

            <p class="scratch-auth-subtitle">
                Sign in to continue to SCRATCH-AI
            </p>

            <form id="scratch-auth-form">
                <div class="scratch-auth-field"
                     id="scratch-name-field" hidden>
                    <label for="scratch-name">Your name</label>
                    <input id="scratch-name"
                           name="name"
                           type="text"
                           minlength="2"
                           maxlength="60"
                           autocomplete="name">
                </div>

                <div class="scratch-auth-field">
                    <label for="scratch-email">Email address</label>
                    <input id="scratch-email"
                           name="email"
                           type="email"
                           maxlength="254"
                           autocomplete="email"
                           required>
                </div>

                <div class="scratch-auth-field">
                    <label for="scratch-password">Password</label>
                    <input id="scratch-password"
                           name="password"
                           type="password"
                           minlength="8"
                           maxlength="128"
                           autocomplete="current-password"
                           required>
                </div>

                <button class="scratch-auth-submit"
                        id="scratch-auth-submit"
                        type="submit">
                    Sign in
                </button>

                <div class="scratch-auth-error"
                     id="scratch-auth-error"></div>
            </form>

            <div class="scratch-auth-switch">
                <span id="scratch-auth-switch-text">
                    Don't have an account?
                </span>
                <button type="button" id="scratch-auth-switch">
                    Create account
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    let mode = "login";

    const $ = id => document.getElementById(id);

    function setMode(nextMode) {
        mode = nextMode;

        const signup = mode === "signup";

        $("scratch-auth-heading").textContent =
            signup ? "Create your account" : "Welcome back";

        $("scratch-name-field").hidden = !signup;

        $("scratch-name").required = signup;

        $("scratch-password").autocomplete =
            signup ? "new-password" : "current-password";

        $("scratch-auth-submit").textContent =
            signup ? "Create account" : "Sign in";

        $("scratch-auth-switch-text").textContent =
            signup ? "Already have an account?" :
                     "Don't have an account?";

        $("scratch-auth-switch").textContent =
            signup ? "Sign in" : "Create account";

        $("scratch-auth-error").textContent = "";
    }

    $("scratch-auth-switch").addEventListener("click", () => {
        setMode(mode === "login" ? "signup" : "login");
    });

    function mergeChats(remoteChats) {
        let localChats = [];

        try {
            localChats = JSON.parse(
                localStorage.getItem(CHAT_STORAGE) || "[]"
            );

            if (!Array.isArray(localChats)) localChats = [];
        } catch {
            localChats = [];
        }

        const merged = new Map();

        for (const chat of localChats) {
            if (chat && chat.id) merged.set(chat.id, chat);
        }

        for (const chat of remoteChats) {
            if (chat && chat.id) merged.set(chat.id, chat);
        }

        const result = [...merged.values()].sort((a, b) => {
            return new Date(b.updatedAt || b.createdAt || 0) -
                   new Date(a.updatedAt || a.createdAt || 0);
        });

        const previous = localStorage.getItem(CHAT_STORAGE);
        const next = JSON.stringify(result);

        if (previous !== next) {
            localStorage.setItem(CHAT_STORAGE, next);
            return true;
        }

        return false;
    }

    async function loadAccountChats() {
        const response = await fetch("/api/chats");

        if (!response.ok) {
            throw new Error("Could not load your saved conversations.");
        }

        const data = await response.json();

        if (!data.success || !Array.isArray(data.chats)) {
            throw new Error("Invalid conversation response.");
        }

        return mergeChats(data.chats);
    }

    function updateAccount(user) {
        const accountInfo = document.querySelector(".account-info");
        const avatar = document.querySelector(".account-avatar");
        const accountRow = document.querySelector(".account-row");

        if (accountInfo) {
            accountInfo.innerHTML = `
                <strong></strong>
                <small></small>
            `;

            accountInfo.querySelector("strong").textContent = user.name;
            accountInfo.querySelector("small").textContent = user.email;
        }

        if (avatar) {
            avatar.textContent = user.name.charAt(0).toUpperCase();
        }

        if (accountRow && !$("scratch-logout")) {
            const logout = document.createElement("button");

            logout.id = "scratch-logout";
            logout.type = "button";
            logout.textContent = "Logout";

            logout.addEventListener("click", async () => {
                logout.disabled = true;

                try {
                    await fetch("/api/auth/logout", {
                        method: "POST"
                    });

                    location.reload();
                } catch {
                    logout.disabled = false;
                    alert("Could not log out. Please try again.");
                }
            });

            accountRow.appendChild(logout);
        }
    }

    async function enterApplication(user) {
        try {
            const changed = await loadAccountChats();

            updateAccount(user);

            overlay.remove();

            if (changed && !sessionStorage.getItem(REFRESH_KEY)) {
                sessionStorage.setItem(REFRESH_KEY, "1");
                location.reload();
            } else {
                sessionStorage.removeItem(REFRESH_KEY);
            }
        } catch (error) {
            $("scratch-auth-error").textContent = error.message;
        }
    }

    $("scratch-auth-form").addEventListener("submit", async event => {
        event.preventDefault();

        const button = $("scratch-auth-submit");
        const errorBox = $("scratch-auth-error");

        button.disabled = true;
        button.textContent = "Please wait...";
        errorBox.textContent = "";

        const payload = {
            email: $("scratch-email").value.trim(),
            password: $("scratch-password").value
        };

        if (mode === "signup") {
            payload.name = $("scratch-name").value.trim();
        }

        try {
            const response = await fetch(
                mode === "signup"
                    ? "/api/auth/signup"
                    : "/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(payload)
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.error || "Authentication failed.");
            }

            await enterApplication(data.user);

        } catch (error) {
            errorBox.textContent = error.message;
        } finally {
            button.disabled = false;
            button.textContent =
                mode === "signup" ? "Create account" : "Sign in";
        }
    });

    async function checkSession() {
        try {
            const response = await fetch("/api/auth/me");
            const data = await response.json();

            if (data.authenticated && data.user) {
                await enterApplication(data.user);
            }
        } catch (error) {
            $("scratch-auth-error").textContent =
                "Cannot connect to SCRATCH-AI. Check that the server is running.";
        }
    }

    checkSession();
})();
