import fs from "node:fs/promises";
import path from "node:path";

export class PersistentMemory {
    constructor(options = {}) {
        this.maxMemory = options.maxMemory ?? 100;

        this.filePath = path.resolve(
            options.filePath ??
            path.join(process.cwd(), "workspace", "memory.json")
        );

        this.memory = [];
        this.ready = this.load();
    }

    async load() {
        await fs.mkdir(path.dirname(this.filePath), {
            recursive: true
        });

        try {
            const data = await fs.readFile(
                this.filePath,
                "utf8"
            );

            const parsed = JSON.parse(data);

            if (!Array.isArray(parsed)) {
                throw new Error("Invalid memory file format");
            }

            this.memory = parsed.slice(-this.maxMemory);
        } catch (error) {
            if (error.code === "ENOENT") {
                this.memory = [];
                await this.save();
            } else {
                throw error;
            }
        }

        return this.memory.map(item => ({ ...item }));
    }

    async save() {
        await fs.mkdir(path.dirname(this.filePath), {
            recursive: true
        });

        const temporaryPath = this.filePath + ".tmp";

        await fs.writeFile(
            temporaryPath,
            JSON.stringify(this.memory, null, 2),
            "utf8"
        );

        await fs.rename(temporaryPath, this.filePath);
    }

    async remember(role, content) {
        await this.ready;

        if (typeof role !== "string" || !role.trim()) {
            throw new Error("A valid role is required");
        }

        if (typeof content !== "string") {
            throw new Error("Memory content must be text");
        }

        this.memory.push({
            role,
            content,
            timestamp: Date.now()
        });

        if (this.memory.length > this.maxMemory) {
            this.memory = this.memory.slice(-this.maxMemory);
        }

        await this.save();

        return this.getMemory();
    }

    async getMemory() {
        await this.ready;

        return this.memory.map(item => ({ ...item }));
    }

    async clear() {
        await this.ready;

        this.memory = [];
        await this.save();

        return true;
    }

    async buildContext(message) {
        await this.ready;

        const history = this.memory
            .map(item => `${item.role}: ${item.content}`)
            .join("\n");

        return history
            ? `${history}\nuser: ${message}\nassistant:`
            : `user: ${message}\nassistant:`;
    }
}
