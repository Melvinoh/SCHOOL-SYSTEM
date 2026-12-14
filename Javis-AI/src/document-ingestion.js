import fs from "node:fs/promises";
import path from "node:path";

export class DocumentIngestion {
    constructor(
        knowledgeBase,
        workspace = path.join(process.cwd(), "workspace")
    ) {
        this.knowledgeBase = knowledgeBase;
        this.workspace = path.resolve(workspace);
        this.onIngest = null;
    }

    async resolveSafePath(filePath) {
        const fullPath = path.resolve(this.workspace, filePath);
        const relative = path.relative(this.workspace, fullPath);

        if (
            relative === ".." ||
            relative.startsWith(`..${path.sep}`) ||
            path.isAbsolute(relative)
        ) {
            throw new Error("Access outside workspace is not allowed");
        }

        const realWorkspace = await fs.realpath(this.workspace);
        const realPath = await fs.realpath(fullPath);
        const safeRelative = path.relative(realWorkspace, realPath);

        if (
            safeRelative === ".." ||
            safeRelative.startsWith(`..${path.sep}`) ||
            path.isAbsolute(safeRelative)
        ) {
            throw new Error("Path is outside workspace");
        }

        return realPath;
    }

    async ingestFile(filePath) {
        const fullPath = await this.resolveSafePath(filePath);
        const extension = path.extname(fullPath).toLowerCase();

        if (![".txt", ".md"].includes(extension)) {
            throw new Error("Only .txt and .md files are supported");
        }

        const content = (
            await fs.readFile(fullPath, "utf8")
        ).trim();

        if (!content) {
            throw new Error("Document is empty");
        }

        const title = path.basename(fullPath, extension);

        // Check for an exact duplicate before importing.
        const existing = await this.knowledgeBase.list();

        const duplicate = existing.find(document =>
            document.title === title &&
            document.content === content
        );

        if (duplicate) {
            return null;
        }

        const document = await this.knowledgeBase.add(title, content);

        if (typeof this.onIngest === "function") {
            await this.onIngest({
                title,
                content,
                document
            });
        }

        return document;
    }

    async ingestFolder(folderPath = "documents") {
        const root = await this.resolveSafePath(folderPath);
        const stats = await fs.stat(root);

        if (!stats.isDirectory()) {
            throw new Error("The supplied path is not a folder");
        }

        const files = [];

        async function scan(directory) {
            const entries = await fs.readdir(directory, {
                withFileTypes: true
            });

            for (const entry of entries) {
                const fullPath = path.join(directory, entry.name);

                if (entry.isDirectory()) {
                    await scan(fullPath);
                } else if (entry.isFile()) {
                    const extension = path.extname(entry.name).toLowerCase();

                    if ([".txt", ".md"].includes(extension)) {
                        files.push(fullPath);
                    }
                }
            }
        }

        await scan(root);

        const report = {
            total: files.length,
            imported: 0,
            skipped: 0,
            errors: []
        };

        for (const file of files) {
            const relativePath = path.relative(this.workspace, file);

            try {
                const document = await this.ingestFile(relativePath);

                if (document) {
                    report.imported++;
                } else {
                    report.skipped++;
                }
            } catch (error) {
                report.skipped++;
                report.errors.push({
                    file: relativePath,
                    error: error.message
                });
            }
        }

        return report;
    }
}
