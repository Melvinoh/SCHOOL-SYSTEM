import React, { useEffect, useRef, useState } from "react";
import {
    Bot,
    Menu,
    X,
    Plus,
    MessageSquare,
    ArrowUp,
    Sparkles,
    Copy,
    Check,
    Trash2
} from "lucide-react";
import { apiRequest } from "../services/api";
import "./JavisAI.css";

function createChat() {
    return {
        id: String(Date.now()) + Math.random().toString(36).slice(2, 7),
        title: "New chat",
        messages: []
    };
}

const JAVIS_STORAGE_KEY = "pcea_academy_javis_chats_v1";

function loadJavisConversations() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(JAVIS_STORAGE_KEY) || "null"
        );

        if (Array.isArray(saved) && saved.length > 0) {
            const valid = saved.filter(chat =>
                chat &&
                typeof chat.id === "string" &&
                typeof chat.title === "string" &&
                Array.isArray(chat.messages)
            );

            if (valid.length > 0) return valid;
        }
    } catch (error) {
        console.error("Could not load Javis chats:", error);
    }

    return [createChat()];
}

function renderInline(text) {
    const parts = text.split(/(\*\*.*?\*\*|`[^`]+`|\*[^*]+\*)/g);

    return parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) {
            return <strong key={index}>{part.slice(2, -2)}</strong>;
        }

        if (part.startsWith("`") && part.endsWith("`")) {
            return <code key={index}>{part.slice(1, -1)}</code>;
        }

        if (part.startsWith("*") && part.endsWith("*")) {
            return <em key={index}>{part.slice(1, -1)}</em>;
        }

        return <React.Fragment key={index}>{part}</React.Fragment>;
    });
}

function MessageContent({ text }) {
    const blocks = text.split(/```([\w-]*)\n?([\s\S]*?)```/g);
    const output = [];

    for (let i = 0; i < blocks.length; i++) {
        if (i % 3 === 1) {
            const language = blocks[i] || "code";
            const code = blocks[i + 1] || "";

            output.push(
                <pre className="javis-code-block" key={`code-${i}`}>
                    <span className="javis-code-language">{language}</span>
                    <code>{code.trimEnd()}</code>
                </pre>
            );

            i++;
            continue;
        }

        const lines = (blocks[i] || "").split("\n");
        let listItems = [];

        const flushList = () => {
            if (!listItems.length) return;

            output.push(
                <ul className="javis-response-list" key={`list-${output.length}`}>
                    {listItems.map((item, index) => (
                        <li key={index}>{renderInline(item)}</li>
                    ))}
                </ul>
            );

            listItems = [];
        };

        lines.forEach((line, index) => {
            const trimmed = line.trim();

            if (!trimmed) {
                flushList();
                return;
            }

            const heading = trimmed.match(/^(#{1,3})\s+(.+)/);
            const bullet = trimmed.match(/^[-*•]\s+(.+)/);
            const numbered = trimmed.match(/^\d+[.)]\s+(.+)/);

            if (bullet || numbered) {
                listItems.push((bullet || numbered)[1]);
                return;
            }

            flushList();

            if (heading) {
                const Tag = heading[1].length === 1 ? "h3" : "h4";
                output.push(
                    <Tag key={`heading-${i}-${index}`}>
                        {renderInline(heading[2])}
                    </Tag>
                );
            } else {
                output.push(
                    <p key={`paragraph-${i}-${index}`}>
                        {renderInline(trimmed)}
                    </p>
                );
            }
        });

        flushList();
    }

    return <div className="javis-response-text">{output}</div>;
}

function JavisAI() {
    const [conversations, setConversations] = useState(
        loadJavisConversations
    );

    const [activeId, setActiveId] = useState(
        () => loadJavisConversations()[0].id
    );
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [copiedIndex, setCopiedIndex] = useState(null);

    const textareaRef = useRef(null);
    const bottomRef = useRef(null);

    // Save conversations whenever messages or titles change.
    useEffect(() => {
        try {
            localStorage.setItem(
                JAVIS_STORAGE_KEY,
                JSON.stringify(conversations)
            );
        } catch (error) {
            console.error("Could not save Javis chats:", error);
        }
    }, [conversations]);

    const activeChat = conversations.find(chat => chat.id === activeId)
        || conversations[0];

    const messages = activeChat?.messages || [];

    function updateMessages(chatId, callback) {
        setConversations(previous =>
            previous.map(chat =>
                chat.id === chatId
                    ? { ...chat, messages: callback(chat.messages) }
                    : chat
            )
        );
    }

    function newConversation() {
        const chat = createChat();

        setConversations(previous => [chat, ...previous]);
        setActiveId(chat.id);
        setInput("");
        setError("");
        setDrawerOpen(false);

        requestAnimationFrame(() => textareaRef.current?.focus());
    }

    function selectConversation(id) {
        setActiveId(id);
        setDrawerOpen(false);
        setError("");
    }

    function deleteConversation(event, id) {
        event.stopPropagation();

        setConversations(previous => {
            const remaining = previous.filter(chat => chat.id !== id);

            if (!remaining.length) {
                const replacement = createChat();
                setActiveId(replacement.id);
                return [replacement];
            }

            if (activeId === id) {
                setActiveId(remaining[0].id);
            }

            return remaining;
        });
    }

    async function sendMessage(event) {
        event?.preventDefault();

        const message = input.trim();

        if (!message || loading || !activeChat) return;

        const chatId = activeChat.id;
        const previousHistory = messages.slice(-20).map(item => ({
            role: item.role,
            text: item.text
        }));

        updateMessages(chatId, previous => [
            ...previous,
            { role: "user", text: message },
            { role: "assistant", text: "" }
        ]);

        setConversations(previous =>
            previous.map(chat =>
                chat.id === chatId && chat.title === "New chat"
                    ? { ...chat, title: message.slice(0, 38) }
                    : chat
            )
        );

        setInput("");
        setError("");
        setLoading(true);

        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
        }

        let assistantText = "";

        try {
            const token = localStorage.getItem("school_token");
            const apiUrl =
                `${window.location.protocol}//${window.location.hostname}:5000/api`;

            const response = await fetch(`${apiUrl}/javis/chat`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                },
                body: JSON.stringify({
                    message,
                    history: previousHistory
                })
            });

            if (!response.ok) {
                let errorMessage = `Request failed (${response.status}).`;

                try {
                    const data = await response.json();
                    errorMessage = data.message || errorMessage;
                } catch {}

                throw new Error(errorMessage);
            }

            if (!response.body) {
                throw new Error("Streaming is not supported by this connection.");
            }

            const contentType = response.headers.get("content-type") || "";

            if (!contentType.includes("text/event-stream")) {
                throw new Error("The server did not return a streaming response.");
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = "";

            function updateAssistantMessage() {
                updateMessages(chatId, previous => {
                    const updated = [...previous];
                    const last = updated.length - 1;

                    if (last >= 0 && updated[last].role === "assistant") {
                        updated[last] = {
                            ...updated[last],
                            text: assistantText
                        };
                    }

                    return updated;
                });
            }

            function processEvent(eventText) {
                const dataLines = eventText
                    .split("\n")
                    .filter(line => line.startsWith("data:"));

                for (const line of dataLines) {
                    const payload = line.slice(5).trim();

                    if (!payload) continue;

                    const data = JSON.parse(payload);

                    if (data.error) {
                        throw new Error(data.error);
                    }

                    if (data.text) {
                        assistantText += data.text;
                        updateAssistantMessage();
                    }
                }
            }

            while (true) {
                const { value, done } = await reader.read();

                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                buffer = buffer.replace(/\r\n/g, "\n");

                const events = buffer.split("\n\n");
                buffer = events.pop() || "";

                for (const eventText of events) {
                    processEvent(eventText);
                }
            }

            buffer += decoder.decode();

            if (buffer.trim()) {
                processEvent(buffer);
            }

            if (!assistantText.trim()) {
                throw new Error("Javis returned an empty response. Please try again.");
            }

        } catch (err) {
            if (!assistantText) {
                updateMessages(chatId, previous => {
                    const updated = [...previous];

                    if (
                        updated.length &&
                        updated[updated.length - 1].role === "assistant" &&
                        !updated[updated.length - 1].text
                    ) {
                        updated.pop();
                    }

                    return updated;
                });
            }

            setError(err.message || "Something went wrong. Please try again.");
        } finally {
            setLoading(false);

            setTimeout(() => {
                bottomRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "end"
                });
            }, 80);
        }
    }

    function handleKeyDown(event) {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            sendMessage();
        }
    }

    async function copyMessage(text, index) {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedIndex(index);
            setTimeout(() => setCopiedIndex(null), 1600);
        } catch {
            setError("Could not copy this response.");
        }
    }

    return (
        <section className="javis-page">

            {drawerOpen && (
                <button
                    className="javis-drawer-backdrop"
                    aria-label="Close chat drawer"
                    onClick={() => setDrawerOpen(false)}
                />
            )}

            <aside className={`javis-drawer ${drawerOpen ? "open" : ""}`}>
                <div className="javis-drawer-top">
                    <div className="javis-brand">
                        <div className="javis-brand-icon">
                            <Sparkles size={19} />
                        </div>
                        <span>Javis</span>
                    </div>

                    <button
                        className="javis-icon-button"
                        onClick={() => setDrawerOpen(false)}
                        aria-label="Close drawer"
                    >
                        <X size={19} />
                    </button>
                </div>

                <button
                    className="javis-create-chat"
                    onClick={newConversation}
                >
                    <Plus size={18} />
                    <span>New chat</span>
                    <span className="javis-create-shortcut">+</span>
                </button>

                <div className="javis-history-heading">
                    Your conversations
                </div>

                <div className="javis-history">
                    {conversations.map(chat => (
                        <button
                            key={chat.id}
                            className={`javis-history-item ${
                                activeId === chat.id ? "active" : ""
                            }`}
                            onClick={() => selectConversation(chat.id)}
                        >
                            <MessageSquare size={16} />
                            <span>{chat.title}</span>

                            <span
                                className="javis-history-delete"
                                role="button"
                                aria-label="Delete conversation"
                                onClick={event =>
                                    deleteConversation(event, chat.id)
                                }
                            >
                                <Trash2 size={14} />
                            </span>
                        </button>
                    ))}
                </div>

                <div className="javis-drawer-footer">
                    <div className="javis-footer-avatar">
                        <Bot size={18} />
                    </div>
                    <div>
                        <strong>Javis AI</strong>
                        <small>PCEA Academy</small>
                    </div>
                </div>
            </aside>

            <div className="javis-main">

                <header className="javis-topbar">
                    <div className="javis-topbar-left">
                        <button
                            className="javis-icon-button"
                            onClick={() => setDrawerOpen(true)}
                            aria-label="Open chat history"
                        >
                            <Menu size={21} />
                        </button>

                        <div className="javis-topbar-title">
                            <strong>Javis</strong>
                            <span>AI Assistant</span>
                        </div>
                    </div>

                    <button
                        className="javis-top-new"
                        onClick={newConversation}
                    >
                        <Plus size={17} />
                        <span>New chat</span>
                    </button>
                </header>

                <main className={`javis-conversation ${
                    messages.length === 0 ? "javis-empty" : ""
                }`}>
                    {messages.length === 0 ? (
                        <div className="javis-welcome">
                            <div className="javis-welcome-icon">
                                <Sparkles size={27} />
                            </div>

                            <h1>What can I help you with?</h1>

                            <p>
                                Ask Javis a question or start a conversation.
                            </p>

                            <div className="javis-suggestions">
                                <button
                                    onClick={() => setInput(
                                        "Help me understand the school administration system."
                                    )}
                                >
                                    <MessageSquare size={17} />
                                    <span>
                                        <strong>School administration</strong>
                                        <small>Understand school operations</small>
                                    </span>
                                </button>

                                <button
                                    onClick={() => setInput(
                                        "Help me write a clear report."
                                    )}
                                >
                                    <Sparkles size={17} />
                                    <span>
                                        <strong>Write a report</strong>
                                        <small>Organise ideas and information</small>
                                    </span>
                                </button>

                                <button
                                    onClick={() => setInput(
                                        "Explain a programming concept to me."
                                    )}
                                >
                                    <Bot size={17} />
                                    <span>
                                        <strong>Learn something</strong>
                                        <small>Get help with a topic</small>
                                    </span>
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="javis-message-list">
                            {messages.map((message, index) => (
                                <article
                                    className={`javis-message-row ${
                                        message.role
                                    }`}
                                    key={`${activeId}-${index}`}
                                >
                                    {message.role === "assistant" ? (
                                        <div className="javis-ai-avatar">
                                            <Sparkles size={17} />
                                        </div>
                                    ) : null}

                                    <div className="javis-message-body">
                                        {message.role === "assistant" && (
                                            <div className="javis-message-author">
                                                Javis
                                            </div>
                                        )}

                                        <MessageContent text={message.text} />

                                        {message.role === "assistant" && (
                                            <div className="javis-message-tools">
                                                <button
                                                    onClick={() =>
                                                        copyMessage(
                                                            message.text,
                                                            index
                                                        )
                                                    }
                                                    aria-label="Copy response"
                                                >
                                                    {copiedIndex === index
                                                        ? <Check size={15} />
                                                        : <Copy size={15} />}
                                                    <span>
                                                        {copiedIndex === index
                                                            ? "Copied"
                                                            : "Copy"}
                                                    </span>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </article>
                            ))}

                            {loading && (
                                <article className="javis-message-row assistant">
                                    <div className="javis-ai-avatar">
                                        <Sparkles size={17} />
                                    </div>
                                    <div className="javis-message-body">
                                        <div className="javis-message-author">
                                            Javis
                                        </div>
                                        <div className="javis-typing">
                                            <span />
                                            <span />
                                            <span />
                                        </div>
                                    </div>
                                </article>
                            )}

                            <div ref={bottomRef} />
                        </div>
                    )}
                </main>

                <footer className="javis-composer-area">
                    {error && (
                        <div className="javis-error">
                            <span>{error}</span>
                            <button
                                type="button"
                                onClick={() => setError("")}
                                aria-label="Dismiss error"
                            >
                                <X size={15} />
                            </button>
                        </div>
                    )}

                    <form
                        className="javis-composer"
                        onSubmit={sendMessage}
                    >
                        <textarea
                            ref={textareaRef}
                            className="javis-input"
                            value={input}
                            onChange={event => {
                                const textarea = event.currentTarget;
                                setInput(textarea.value);
                                textarea.style.height = "auto";
                                textarea.style.height =
                                    Math.min(textarea.scrollHeight, 180) + "px";
                            }}
                            onKeyDown={handleKeyDown}
                            placeholder="Message Javis..."
                            rows={1}
                            maxLength={4000}
                            disabled={loading}
                        />

                        <div className="javis-composer-bottom">
                            <span className="javis-input-hint">
                                <Sparkles size={14} />
                                PCEA Academy
                            </span>

                            <button
                                type="submit"
                                className="javis-send-button"
                                disabled={!input.trim() || loading}
                                aria-label="Send message"
                            >
                                <ArrowUp size={20} />
                            </button>
                        </div>
                    </form>

                    <p className="javis-disclaimer">
                        Javis can make mistakes. Check important information.
                    </p>
                </footer>
            </div>
        </section>
    );
}

export default JavisAI;
