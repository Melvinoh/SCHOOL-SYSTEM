"use strict";

const $ = id => document.getElementById(id);

const STORAGE_KEY = "scratch-ai-conversations-v1";
const THEME_KEY = "scratch-ai-theme-v1";

let chats = loadChats();
let currentChatId = null;
let busy = false;
let attachedText = "";
let attachedName = "";

function loadChats() {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

function saveChats() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
}

function currentChat() {
    return chats.find(chat => chat.id === currentChatId);
}

function updateTitle() {
    const chat = currentChat();
    $("currentTitle").textContent = chat?.title || "New conversation";
}

function newChat() {
    if (busy) return;

    const chat = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        title: "New conversation",
        messages: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    chats.unshift(chat);
    currentChatId = chat.id;
    saveChats();
    render();
    closeSidebar();
    $("messageInput").focus();
}

async function deleteChat(id) {
    const chat = chats.find(item => item.id === id);
    if (!chat) return;

    if (!confirm(`Delete "${chat.title}"? This cannot be undone.`)) return;

    try {
        const response = await fetch("/api/chats/" + encodeURIComponent(id), {
            method: "DELETE"
        });

        if (!response.ok && response.status !== 404) {
            throw new Error("Server could not delete this conversation.");
        }
    } catch (error) {
        alert(error.message);
        return;
    }

    chats = chats.filter(item => item.id !== id);

    if (currentChatId === id) {
        currentChatId = chats[0]?.id || null;
    }

    saveChats();
    if (!currentChatId) newChat();
    else render();
}

function renderChatList() {
    const list = $("chatList");
    list.replaceChildren();

    $("chatCount").textContent = chats.length;

    chats.forEach(chat => {
        const row = document.createElement("div");
        row.className = "chat-item" + (chat.id === currentChatId ? " active" : "");

        const title = document.createElement("span");
        title.className = "chat-title";
        title.textContent = chat.title || "New conversation";

        const remove = document.createElement("button");
        remove.className = "chat-delete";
        remove.textContent = "×";
        remove.setAttribute("aria-label", "Delete " + title.textContent);

        remove.addEventListener("click", event => {
            event.stopPropagation();
            deleteChat(chat.id);
        });

        row.append(title, remove);

        row.addEventListener("click", () => {
            currentChatId = chat.id;
            render();
            closeSidebar();
        });

        list.append(row);
    });
}

function renderMessages() {
    const container = $("messages");
    container.replaceChildren();

    const messages = currentChat()?.messages || [];
    $("welcome").classList.toggle("hidden", messages.length > 0);

    messages.forEach(message => {
        const row = document.createElement("div");
        row.className = "message " + (message.role === "assistant" ? "assistant" : "user");

        if (message.role === "assistant") {
            const avatar = document.createElement("div");
            avatar.className = "assistant-avatar";
            avatar.textContent = "S";
            row.append(avatar);
        }

        const content = document.createElement("div");
        content.className = "message-content";
        content.textContent = message.content || "";
        row.append(content);

        container.append(row);
    });

    updateTitle();
    scrollToBottom();
}

function render() {
    renderChatList();
    renderMessages();
}

function scrollToBottom() {
    requestAnimationFrame(() => {
        const area = $("mainArea");
        area.scrollTop = area.scrollHeight;
    });
}

function addMessage(role, content) {
    const chat = currentChat();
    if (!chat) return;

    chat.messages.push({
        role,
        content,
        timestamp: new Date().toISOString()
    });

    chat.updatedAt = new Date().toISOString();

    if (role === "user" && (
        chat.title === "New conversation" ||
        chat.title === "New chat"
    )) {
        chat.title = content.slice(0, 38) + (content.length > 38 ? "..." : "");
    }

    saveChats();
    render();
}

async function sendMessage(text) {
    let message = text.trim();

    if (busy || (!message && !attachedText)) return;

    if (!currentChat()) newChat();

    if (attachedText) {
        message += "\n\nAttached file: " + attachedName + "\n\n" + attachedText;
    }

    if (message.length > 10000) {
        alert("Your message is too long. Please shorten the text or attachment.");
        return;
    }

    const conversationId = currentChatId;
    addMessage("user", message);

    attachedText = "";
    attachedName = "";
    $("attachmentPreview").classList.add("hidden");
    $("messageInput").value = "";
    resizeInput();

    busy = true;
    $("sendButton").disabled = true;
    $("typing").classList.remove("hidden");
    $("sendButton").textContent = "…";
    scrollToBottom();

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message, conversationId })
        });

        const data = await response.json();

        if (!response.ok || data.success === false) {
            throw new Error(data.error || data.message || "Server error " + response.status);
        }

        addMessage(
            "assistant",
            data.answer || data.response || "The model returned an empty response."
        );

    } catch (error) {
        addMessage(
            "assistant",
            "I couldn't complete that request.\n\n" +
            "Please check that the SCRATCH-AI server is running and try again.\n\n" +
            "Details: " + error.message
        );
    } finally {
        busy = false;
        $("sendButton").disabled = false;
        $("sendButton").innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
        $("typing").classList.add("hidden");
        $("messageInput").focus();
    }
}

function resizeInput() {
    const input = $("messageInput");
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 150) + "px";
}

function openSidebar() {
    $("sidebar").classList.add("open");
    $("sidebarBackdrop").classList.add("show");
}

function closeSidebar() {
    $("sidebar").classList.remove("open");
    $("sidebarBackdrop").classList.remove("show");
}

function applyTheme(theme) {
    const selected = theme === "light" ? "light" : "dark";

    document.body.classList.toggle("light", selected === "light");
    $("themeIcon").textContent = selected === "light" ? "☾" : "☼";
    $("themeLabel").textContent = selected === "light" ? "Dark appearance" : "Light appearance";

    localStorage.setItem(THEME_KEY, selected);
}

function showContextMenu() {
    $("contextMenu").classList.toggle("hidden");
}

function renameCurrentChat() {
    const chat = currentChat();
    if (!chat) return;

    const title = prompt("Enter a new conversation name:", chat.title);

    if (title && title.trim()) {
        chat.title = title.trim().slice(0, 80);
        saveChats();
        render();
    }

    $("contextMenu").classList.add("hidden");
}

$("newChat").addEventListener("click", newChat);
$("sidebarNewChat").addEventListener("click", newChat);

$("openSidebar").addEventListener("click", openSidebar);
$("closeSidebar").addEventListener("click", closeSidebar);
$("sidebarBackdrop").addEventListener("click", closeSidebar);

$("chatForm").addEventListener("submit", event => {
    event.preventDefault();
    sendMessage($("messageInput").value);
});

$("messageInput").addEventListener("input", resizeInput);

$("messageInput").addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        $("chatForm").requestSubmit();
    }
});

$("themeToggle").addEventListener("click", () => {
    applyTheme(document.body.classList.contains("light") ? "dark" : "light");
});

$("topMore").addEventListener("click", showContextMenu);
$("renameChat").addEventListener("click", renameCurrentChat);

$("deleteCurrentChat").addEventListener("click", () => {
    $("contextMenu").classList.add("hidden");
    if (currentChatId) deleteChat(currentChatId);
});

$("plusButton").addEventListener("click", () => $("fileInput").click());

$("fileInput").addEventListener("change", async event => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 1000000) {
        alert("Please choose a text file smaller than 1 MB.");
        event.target.value = "";
        return;
    }

    try {
        attachedText = await file.text();
        attachedName = file.name;
        $("attachmentName").textContent = file.name;
        $("attachmentPreview").classList.remove("hidden");
    } catch {
        alert("Unable to read this file.");
    }

    event.target.value = "";
});

$("removeAttachment").addEventListener("click", () => {
    attachedText = "";
    attachedName = "";
    $("attachmentPreview").classList.add("hidden");
});

$("toolsButton").addEventListener("click", () => {
    $("quickMenu").classList.toggle("hidden");
});

$("quickMenu").querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
        const prompts = {
            search: "Help me explore this topic: ",
            reason: "Think carefully and explain your reasoning about: ",
            learn: "Teach me step by step about: ",
            code: "Help me write and explain code for: "
        };

        $("messageInput").value = prompts[button.dataset.tool] || "";
        $("quickMenu").classList.add("hidden");
        $("messageInput").focus();
        resizeInput();
    });
});

$("voiceButton").addEventListener("click", () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Voice typing is not supported by this browser. You can use your Android keyboard microphone.");
        return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = navigator.language || "en-US";
    recognition.interimResults = false;

    recognition.onresult = event => {
        $("messageInput").value += event.results[0][0].transcript;
        resizeInput();
        $("messageInput").focus();
    };

    recognition.onerror = () => alert("Voice input could not be started.");
    recognition.start();
});

$("searchChats").addEventListener("click", () => {
    const query = prompt("Search your conversations:");
    if (query === null) return;

    const value = query.toLowerCase().trim();

    const match = chats.find(chat =>
        (chat.title || "").toLowerCase().includes(value) ||
        (chat.messages || []).some(message =>
            (message.content || "").toLowerCase().includes(value)
        )
    );

    if (match) {
        currentChatId = match.id;
        render();
        closeSidebar();
    } else {
        alert("No matching conversation found.");
    }
});

$("libraryButton").addEventListener("click", () => {
    alert("The knowledge library interface will be connected in a future update.");
});

document.querySelectorAll(".suggestion-card").forEach(button => {
    button.addEventListener("click", () => {
        $("messageInput").value = button.dataset.prompt || "";
        $("messageInput").focus();
        resizeInput();
    });
});

document.addEventListener("click", event => {
    if (!event.target.closest("#topMore") && !event.target.closest("#contextMenu")) {
        $("contextMenu").classList.add("hidden");
    }

    if (!event.target.closest("#toolsButton") && !event.target.closest("#quickMenu")) {
        $("quickMenu").classList.add("hidden");
    }
});

document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        newChat();
    }

    if (event.key === "Escape") {
        closeSidebar();
        $("contextMenu").classList.add("hidden");
        $("quickMenu").classList.add("hidden");
    }
});

applyTheme(localStorage.getItem(THEME_KEY) || "dark");

if (chats.length) {
    currentChatId = chats[0].id;
} else {
    newChat();
}

render();
