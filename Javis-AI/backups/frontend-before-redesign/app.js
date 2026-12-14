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
        const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        return Array.isArray(value) ? value : [];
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

function newChat() {
    const chat = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        title: "New chat",
        messages: [],
        createdAt: Date.now()
    };

    chats.unshift(chat);
    currentChatId = chat.id;
    saveChats();
    render();
    closeSidebar();
    $("messageInput").focus();
}

function deleteChat(id) {
    chats = chats.filter(chat => chat.id !== id);
    if (currentChatId === id) currentChatId = chats[0]?.id || null;
    saveChats();
    render();
}

function renderChatList() {
    const list = $("chatList");
    list.replaceChildren();

    chats.forEach(chat => {
        const row = document.createElement("div");
        row.className = "chat-item" + (chat.id === currentChatId ? " active" : "");

        const title = document.createElement("span");
        title.className = "chat-title";
        title.textContent = chat.title;

        const remove = document.createElement("button");
        remove.className = "chat-delete";
        remove.textContent = "×";
        remove.setAttribute("aria-label", "Delete " + chat.title);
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

    const chat = currentChat();
    const messages = chat?.messages || [];

    $("welcome").classList.toggle("hidden", messages.length > 0);

    messages.forEach(message => {
        const row = document.createElement("div");
        row.className = "message " + message.role;

        if (message.role === "assistant") {
            const avatar = document.createElement("div");
            avatar.className = "assistant-avatar";
            avatar.textContent = "S";
            row.append(avatar);
        }

        const content = document.createElement("div");
        content.className = "message-content";
        content.textContent = message.content;
        row.append(content);
        container.append(row);
    });

    scrollToBottom();
}

function render() {
    renderChatList();
    renderMessages();
}

function scrollToBottom() {
    requestAnimationFrame(() => {
        $("mainArea").scrollTop = $("mainArea").scrollHeight;
    });
}

function addMessage(role, content) {
    const chat = currentChat();
    if (!chat) return;

    chat.messages.push({ role, content });

    if (role === "user" && chat.title === "New chat") {
        chat.title = content.slice(0, 42) + (content.length > 42 ? "..." : "");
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

        addMessage("assistant", data.answer || data.response || "The model returned an empty response.");

    } catch (error) {
        addMessage(
            "assistant",
            "I couldn't connect to the SCRATCH-AI backend.\n\n" +
            "Check that your local server is running on port 3002.\n\n" +
            "Details: " + error.message
        );
    } finally {
        busy = false;
        $("sendButton").disabled = false;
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
    document.body.classList.toggle("light", theme === "light");
    $("themeIcon").textContent = theme === "light" ? "☾" : "☼";
    $("themeLabel").textContent = theme === "light" ? "Dark appearance" : "Light appearance";
    localStorage.setItem(THEME_KEY, theme);
}

function showContextMenu() {
    $("contextMenu").classList.toggle("hidden");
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

$("deleteCurrentChat").addEventListener("click", () => {
    if (currentChatId) deleteChat(currentChatId);
    $("contextMenu").classList.add("hidden");
});

$("renameChat").addEventListener("click", () => {
    const chat = currentChat();
    if (!chat) return;
    const title = prompt("Enter a new conversation name:", chat.title);
    if (title && title.trim()) {
        chat.title = title.trim();
        saveChats();
        renderChatList();
    }
    $("contextMenu").classList.add("hidden");
});

$("plusButton").addEventListener("click", () => {
    $("fileInput").click();
});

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
        $("attachmentName").textContent = "📄 " + file.name;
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
            search: "Help me search my available knowledge about: ",
            reason: "Think carefully and explain your reasoning about: ",
            learn: "Teach me step by step about: ",
            code: "Help me write and explain code for: "
        };

        $("messageInput").value = prompts[button.dataset.tool];
        $("quickMenu").classList.add("hidden");
        $("messageInput").focus();
        resizeInput();
    });
});

$("voiceButton").addEventListener("click", () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Voice typing is not supported by this browser. You can use your Android keyboard's microphone instead.");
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

    const match = chats.find(chat =>
        chat.title.toLowerCase().includes(query.toLowerCase()) ||
        chat.messages.some(message => message.content.toLowerCase().includes(query.toLowerCase()))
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
    alert("Your SCRATCH-AI knowledge library will be connected here in a future update.");
});

document.addEventListener("click", event => {
    if (!event.target.closest("#topMore") && !event.target.closest("#contextMenu")) {
        $("contextMenu").classList.add("hidden");
    }
    if (!event.target.closest("#toolsButton") && !event.target.closest("#quickMenu")) {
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
