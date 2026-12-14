import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
    randomUUID,
    randomBytes,
    scrypt as scryptCallback,
    timingSafeEqual
} from "node:crypto";
import { promisify } from "node:util";

import { ScratchAgent } from "./src/agent.js";
import { GraphEnabledAssistant } from "./src/graph-enabled-assistant.js";
import { ModelCheckpoint } from "./src/model-checkpoint.js";

const scrypt = promisify(scryptCallback);

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND = path.join(ROOT, "frontend");
const WORKSPACE = path.join(ROOT, "workspace");
const USERS_DIR = path.join(WORKSPACE, "users");

try {
    process.loadEnvFile(path.join(ROOT, ".env"));
} catch (error) {
    if (error.code !== "ENOENT") throw error;
}

const ACCOUNTS_FILE = path.join(WORKSPACE, "accounts.json");
const CHATS_FILE = path.join(WORKSPACE, "chats.json");

const PORT = Number(process.env.PORT || 3001);
const HOST = "127.0.0.1";
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

await fs.promises.mkdir(WORKSPACE, { recursive: true });
await fs.promises.mkdir(USERS_DIR, { recursive: true });

async function readStore(file, fallback) {
    try {
        return JSON.parse(await fs.promises.readFile(file, "utf8"));
    } catch (error) {
        if (error.code === "ENOENT") return fallback;
        throw error;
    }
}

async function atomicWrite(file, data) {
    const temporary = `${file}.${process.pid}.tmp`;

    await fs.promises.writeFile(
        temporary,
        JSON.stringify(data, null, 2),
        "utf8"
    );

    await fs.promises.rename(temporary, file);
}

let accounts = await readStore(ACCOUNTS_FILE, []);
let chats = await readStore(CHATS_FILE, {});

let accountsWrite = Promise.resolve();
let chatsWrite = Promise.resolve();

function saveAccounts() {
    accountsWrite = accountsWrite.then(
        () => atomicWrite(ACCOUNTS_FILE, accounts)
    );

    return accountsWrite;
}

function saveChats() {
    chatsWrite = chatsWrite.then(
        () => atomicWrite(CHATS_FILE, chats)
    );

    return chatsWrite;
}

console.log("Loading trained language model...");

const MODEL_PATH = path.join(ROOT, "models", "scratch-ai.json");
const model = await ModelCheckpoint.load(MODEL_PATH);

console.log("Trained language model loaded.");
console.log("Vocabulary size:", model.tokenizer.vocab.length);
console.log("Transformer layers:", model.numberOfLayers);

// Each account gets its own assistant memory and knowledge files.
const userAgents = new Map();
const conversations = new Map();

async function getUserAgent(userId) {
    if (!userAgents.has(userId)) {
        const promise = (async () => {
            const directory = path.join(USERS_DIR, userId);

            await fs.promises.mkdir(directory, { recursive: true });

            const agent = new ScratchAgent(model, {
                name: "SCRATCH-AI",

                memoryPath: path.join(directory, "memory.json"),

                knowledgeBasePath: path.join(
                    directory,
                    "knowledge.json"
                ),

                knowledgeGraphPath: path.join(
                    directory,
                    "knowledge-graph.json"
                )
            });

            await agent.knowledgeGraph.ready;

            return agent;
        })();

        userAgents.set(userId, promise);
    }

    return userAgents.get(userId);
}

async function getAssistant(userId, conversationId) {
    const key = `${userId}:${conversationId}`;

    if (!conversations.has(key)) {
        const agent = await getUserAgent(userId);

        conversations.set(
            key,
            new GraphEnabledAssistant(agent)
        );
    }

    return conversations.get(key);
}

// HTTP helpers

function sendJSON(response, status, data, extraHeaders = {}) {
    response.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        ...extraHeaders
    });

    response.end(JSON.stringify(data));
}

class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

function readJSON(request) {
    return new Promise((resolve, reject) => {
        let body = "";
        let size = 0;
        let tooLarge = false;

        request.on("data", chunk => {
            size += chunk.length;

            if (size > 1024 * 1024) {
                tooLarge = true;
                return;
            }

            if (!tooLarge) {
                body += chunk.toString();
            }
        });

        request.on("end", () => {
            if (tooLarge) {
                reject(new HttpError(413, "Request body is too large."));
                return;
            }

            try {
                resolve(JSON.parse(body || "{}"));
            } catch {
                reject(new HttpError(400, "Invalid JSON request."));
            }
        });

        request.on("error", reject);
    });
}

function getCookies(request) {
    const cookies = {};

    for (const item of (request.headers.cookie || "").split(";")) {
        const separator = item.indexOf("=");

        if (separator === -1) continue;

        const name = item.slice(0, separator).trim();
        const value = item.slice(separator + 1).trim();

        cookies[name] = value;
    }

    return cookies;
}

const sessions = new Map();

function createSession(userId) {
    const token = randomBytes(32).toString("hex");

    sessions.set(token, {
        userId,
        expiresAt: Date.now() + SESSION_DURATION
    });

    return token;
}

function sessionCookie(token) {
    return [
        `scratch_session=${token}`,
        "HttpOnly",
        "SameSite=Strict",
        "Path=/",
        `Max-Age=${Math.floor(SESSION_DURATION / 1000)}`
    ].join("; ");
}

function clearSessionCookie() {
    return [
        "scratch_session=",
        "HttpOnly",
        "SameSite=Strict",
        "Path=/",
        "Max-Age=0"
    ].join("; ");
}

function authenticatedUser(request) {
    const token = getCookies(request).scratch_session;

    if (!token) return null;

    const session = sessions.get(token);

    if (!session) return null;

    if (session.expiresAt <= Date.now()) {
        sessions.delete(token);
        return null;
    }

    return accounts.find(
        account => account.id === session.userId
    ) || null;
}

function requireUser(request) {
    const expectedSecret = process.env.JAVIS_INTERNAL_SECRET || "";
    const suppliedSecret = request.headers["x-javis-internal-secret"];
    const schoolUserId = request.headers["x-javis-user-id"];

    if (
        expectedSecret &&
        typeof suppliedSecret === "string" &&
        typeof schoolUserId === "string" &&
        /^\d+$/.test(schoolUserId)
    ) {
        const expected = Buffer.from(expectedSecret);
        const supplied = Buffer.from(suppliedSecret);

        if (
            expected.length === supplied.length &&
            timingSafeEqual(expected, supplied)
        ) {
            return {
                id: `pcea-${schoolUserId}`,
                name: "PCEA Academy Administrator",
                email: ""
            };
        }
    }

    const user = authenticatedUser(request);

    if (!user) {
        throw new HttpError(401, "Please sign in to continue.");
    }

    return user;
}

function publicUser(user) {
    return {
        id: user.id,
        name: user.name,
        email: user.email
    };
}

// Password security

async function hashPassword(password, salt) {
    const derived = await scrypt(password, salt, 64);

    return Buffer.from(derived).toString("hex");
}

async function verifyPassword(password, user) {
    const candidate = Buffer.from(
        await hashPassword(password, user.salt),
        "hex"
    );

    const original = Buffer.from(user.passwordHash, "hex");

    return (
        candidate.length === original.length &&
        timingSafeEqual(candidate, original)
    );
}

// Frontend serving

const contentTypes = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml"
};

async function serveFrontend(request, response, pathname) {
    const requestedPath =
        pathname === "/" ? "/index.html" : pathname;

    const filePath = path.resolve(
        FRONTEND,
        "." + requestedPath
    );

    if (!filePath.startsWith(FRONTEND + path.sep)) {
        sendJSON(response, 403, {
            success: false,
            error: "Access denied."
        });
        return;
    }

    try {
        const file = await fs.promises.readFile(filePath);
        const extension = path.extname(filePath);

        response.writeHead(200, {
            "Content-Type":
                contentTypes[extension] || "application/octet-stream",
            "Cache-Control": "no-cache"
        });

        response.end(request.method === "HEAD" ? undefined : file);
    } catch {
        sendJSON(response, 404, {
            success: false,
            error: "File not found."
        });
    }
}

// Main HTTP server

const server = http.createServer(async (request, response) => {
    try {
        const url = new URL(
            request.url,
            `http://${request.headers.host || "localhost"}`
        );

        const pathname = decodeURIComponent(url.pathname);
        const method = request.method;

        // Public health endpoint

        if (pathname === "/api/health" && method === "GET") {
            sendJSON(response, 200, {
                success: true,
                name: "SCRATCH-AI",
                status: "online",
                authentication: "enabled"
            });
            return;
        }

        // Account registration

        if (pathname === "/api/auth/signup" && method === "POST") {
            const body = await readJSON(request);

            const name = String(body.name || "").trim();
            const email = String(body.email || "").trim().toLowerCase();
            const password = String(body.password || "");

            if (name.length < 2 || name.length > 60) {
                throw new HttpError(
                    400,
                    "Name must contain 2 to 60 characters."
                );
            }

            if (
                email.length > 254 ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
            ) {
                throw new HttpError(400, "Enter a valid email address.");
            }

            if (password.length < 8 || password.length > 128) {
                throw new HttpError(
                    400,
                    "Password must contain 8 to 128 characters."
                );
            }

            if (accounts.some(account => account.email === email)) {
                throw new HttpError(
                    409,
                    "An account with this email already exists."
                );
            }

            const salt = randomBytes(16).toString("hex");
            const passwordHash = await hashPassword(password, salt);

            // Check again after asynchronous hashing.
            if (accounts.some(account => account.email === email)) {
                throw new HttpError(
                    409,
                    "An account with this email already exists."
                );
            }

            const user = {
                id: randomUUID(),
                name,
                email,
                salt,
                passwordHash,
                createdAt: new Date().toISOString()
            };

            accounts.push(user);
            chats[user.id] = [];

            await Promise.all([
                saveAccounts(),
                saveChats()
            ]);

            const token = createSession(user.id);

            sendJSON(
                response,
                201,
                {
                    success: true,
                    user: publicUser(user)
                },
                {
                    "Set-Cookie": sessionCookie(token)
                }
            );

            return;
        }

        // Account login

        if (pathname === "/api/auth/login" && method === "POST") {
            const body = await readJSON(request);

            const email = String(body.email || "").trim().toLowerCase();
            const password = String(body.password || "");

            const user = accounts.find(
                account => account.email === email
            );

            if (!user || !(await verifyPassword(password, user))) {
                throw new HttpError(
                    401,
                    "Incorrect email or password."
                );
            }

            const token = createSession(user.id);

            sendJSON(
                response,
                200,
                {
                    success: true,
                    user: publicUser(user)
                },
                {
                    "Set-Cookie": sessionCookie(token)
                }
            );

            return;
        }

        // Current account

        if (pathname === "/api/auth/me" && method === "GET") {
            const user = authenticatedUser(request);

            sendJSON(response, 200, {
                success: true,
                authenticated: Boolean(user),
                user: user ? publicUser(user) : null
            });

            return;
        }

        // Logout

        if (pathname === "/api/auth/logout" && method === "POST") {
            const token = getCookies(request).scratch_session;

            if (token) sessions.delete(token);

            sendJSON(
                response,
                200,
                { success: true },
                { "Set-Cookie": clearSessionCookie() }
            );

            return;
        }

        // All chat endpoints require authentication.

        if (pathname.startsWith("/api/chats")) {
            const user = requireUser(request);

            if (pathname === "/api/chats" && method === "GET") {
                sendJSON(response, 200, {
                    success: true,
                    chats: chats[user.id] || []
                });
                return;
            }

            if (pathname === "/api/chats" && method === "POST") {
                const chat = {
                    id: randomUUID(),
                    title: "New chat",
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    messages: []
                };

                if (!chats[user.id]) chats[user.id] = [];

                chats[user.id].unshift(chat);
                await saveChats();

                sendJSON(response, 201, {
                    success: true,
                    chat
                });

                return;
            }

            if (
                pathname.startsWith("/api/chats/") &&
                method === "DELETE"
            ) {
                const chatId = pathname.slice("/api/chats/".length);

                const userChats = chats[user.id] || [];
                const index = userChats.findIndex(
                    chat => chat.id === chatId
                );

                if (index === -1) {
                    throw new HttpError(404, "Chat not found.");
                }

                userChats.splice(index, 1);

                conversations.delete(`${user.id}:${chatId}`);

                await saveChats();

                sendJSON(response, 200, {
                    success: true
                });

                return;
            }

            throw new HttpError(404, "Chat endpoint not found.");
        }

        // Main AI chat endpoint

        if (pathname === "/api/chat" && method === "POST") {
            const user = requireUser(request);
            const body = await readJSON(request);

            const message = String(body.message || "").trim();

            if (!message) {
                throw new HttpError(400, "Message cannot be empty.");
            }

            if (message.length > 10000) {
                throw new HttpError(400, "Message is too long.");
            }

            let conversationId =
                typeof body.conversationId === "string" &&
                body.conversationId.length <= 100
                    ? body.conversationId
                    : "";

            if (!conversationId) {
                conversationId = randomUUID();
            }

            if (!chats[user.id]) chats[user.id] = [];

            let chat = chats[user.id].find(
                item => item.id === conversationId
            );

            if (!chat) {
                chat = {
                    id: conversationId,
                    title: message.slice(0, 35),
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    messages: []
                };

                chats[user.id].unshift(chat);
            }

            chat.messages.push({
                role: "user",
                content: message,
                timestamp: new Date().toISOString()
            });

            const assistant = await getAssistant(
                user.id,
                conversationId
            );

            const result = await assistant.process(message);

            const answer = String(
                result.answer || "I could not generate an answer."
            );

            chat.messages.push({
                role: "assistant",
                content: answer,
                timestamp: new Date().toISOString()
            });

            chat.updatedAt = new Date().toISOString();

            await saveChats();

            sendJSON(response, 200, {
                ...result,
                answer,
                conversationId
            });

            return;
        }

        // Serve frontend files.

        if (method === "GET" || method === "HEAD") {
            await serveFrontend(request, response, pathname);
            return;
        }

        throw new HttpError(405, "Method not allowed.");

    } catch (error) {
        console.error("Server error:", error.message);

        if (!response.headersSent && !response.destroyed) {
            sendJSON(response, error.status || 500, {
                success: false,
                error: error.status
                    ? error.message
                    : "Internal server error."
            });
        }
    }
});

// Clean expired sessions periodically when requests arrive.
setInterval(() => {
    const now = Date.now();

    for (const [token, session] of sessions) {
        if (session.expiresAt <= now) {
            sessions.delete(token);
        }
    }
}, 60 * 60 * 1000).unref();

server.listen(PORT, HOST, () => {
    console.log("");
    console.log("==================================");
    console.log("       SCRATCH-AI SERVER");
    console.log("==================================");
    console.log(`Frontend: http://${HOST}:${PORT}`);
    console.log(`API:      http://${HOST}:${PORT}/api/chat`);
    console.log("Engine:   GraphEnabledAssistant");
    console.log("Auth:     Enabled");
    console.log("Storage:  Account-specific");
    console.log("Status:   ONLINE");
    console.log("==================================");
    console.log("");
});
