import fs from "node:fs/promises";
import path from "node:path";

export class KnowledgeBase {
    constructor(options = {}) {
        this.maxDocuments = options.maxDocuments ?? 500;

        this.filePath = path.resolve(
            options.filePath ??
            path.join(process.cwd(), "workspace", "knowledge.json")
        );

        this.documents = [];
        this.ready = this.load();
    }

    async load() {
        await fs.mkdir(path.dirname(this.filePath), {
            recursive: true
        });

        try {
            const data = await fs.readFile(this.filePath, "utf8");
            const parsed = JSON.parse(data);

            if (!Array.isArray(parsed)) {
                throw new Error("Knowledge file must contain an array.");
            }

            this.documents = parsed.slice(-this.maxDocuments);
        } catch (error) {
            if (error.code !== "ENOENT") {
                throw error;
            }

            this.documents = [];
            await this.save();
        }

        return this.documents.map(document => ({ ...document }));
    }

    async save() {
        const temporaryFile = `${this.filePath}.tmp`;

        await fs.writeFile(
            temporaryFile,
            JSON.stringify(this.documents, null, 2),
            "utf8"
        );

        await fs.rename(temporaryFile, this.filePath);
    }

    async add(title, content) {
        await this.ready;

        title = String(title).trim();
        content = String(content).trim();

        if (!title || !content) {
            throw new Error("Title and content are required.");
        }

        const duplicate = this.documents.find(document =>
            document.title.toLowerCase() === title.toLowerCase() &&
            document.content.toLowerCase() === content.toLowerCase()
        );

        if (duplicate) {
            return {
                ...duplicate,
                duplicate: true
            };
        }

        const document = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            title,
            content,
            createdAt: new Date().toISOString()
        };

        this.documents.push(document);

        if (this.documents.length > this.maxDocuments) {
            this.documents.shift();
        }

        await this.save();

        return { ...document, duplicate: false };
    }

    async get(id) {
        await this.ready;

        const document = this.documents.find(item => item.id === id);

        return document ? { ...document } : null;
    }

    async list() {
        await this.ready;

        return this.documents.map(item => ({ ...item }));
    }

    async search(query, limit = 3) {
        await this.ready;

        const stopWords = new Set([
            "what", "is", "are", "the", "a", "an",
            "and", "or", "of", "to", "in", "on",
            "how", "does", "do", "explain", "tell",
            "me", "about", "please", "can", "you"
        ]);

        const keywords = String(query)
            .toLowerCase()
            .match(/[a-z0-9]+/g) || [];

        const usefulWords = [...new Set(
            keywords.filter(word =>
                word.length > 1 && !stopWords.has(word)
            )
        )];

        if (usefulWords.length === 0) {
            return [];
        }

        return this.documents
            .map(document => {
                const title = document.title.toLowerCase();
                const content = document.content.toLowerCase();

                let score = 0;

                for (const word of usefulWords) {
                    if (title.includes(word)) score += 3;
                    if (content.includes(word)) score += 1;
                }

                return {
                    ...document,
                    score
                };
            })
            .filter(document => document.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, limit)
            .map(({ score, ...document }) => ({
                ...document,
                score
            }));
    }

    async delete(id) {
        await this.ready;

        const index = this.documents.findIndex(
            document => document.id === id
        );

        if (index === -1) {
            return false;
        }

        this.documents.splice(index, 1);
        await this.save();

        return true;
    }

    async clear() {
        await this.ready;

        this.documents = [];
        await this.save();

        return true;
    }
}
