import fs from "node:fs/promises";
import path from "node:path";
import { calculate } from "./calculator.js";

export class ToolRegistry {
    constructor() {
        this.tools = new Map();
        this.workspace = path.resolve(process.cwd(), "workspace");

        this.registerDefaults();
    }

    register(name, description, execute, requiresApproval = false) {
        if (this.tools.has(name)) {
            throw new Error(`Tool already exists: ${name}`);
        }

        this.tools.set(name, {
            name,
            description,
            execute,
            requiresApproval
        });
    }

    async registerDefaults() {
        await fs.mkdir(this.workspace, { recursive: true });

        this.register(
            "calculator",
            "Calculate a mathematical expression",
            async ({ expression }) => ({
                result: calculate(expression)
            })
        );

        this.register(
            "get_time",
            "Get the current date and time",
            async () => ({
                time: new Date().toISOString()
            })
        );

        this.register(
            "list_files",
            "List files in the workspace",
            async () => ({
                files: await fs.readdir(this.workspace)
            })
        );

        this.register(
            "read_file",
            "Read a text file in the workspace",
            async ({ filename }) => {
                const target = this.resolvePath(filename);
                return { content: await fs.readFile(target, "utf8") };
            }
        );

        this.register(
            "write_file",
            "Create or update a workspace text file",
            async ({ filename, content }) => {
                const target = this.resolvePath(filename);

                if (typeof content !== "string") {
                    throw new Error("File content must be text");
                }

                await fs.writeFile(target, content, "utf8");
                return { message: `Saved ${filename}` };
            },
            true
        );

        this.register(
            "delete_file",
            "Delete a file from the workspace",
            async ({ filename }) => {
                const target = this.resolvePath(filename);
                await fs.unlink(target);
                return { message: `Deleted ${filename}` };
            },
            true
        );
    }

    resolvePath(filename) {
        if (typeof filename !== "string" || !filename.trim()) {
            throw new Error("A valid filename is required");
        }

        const target = path.resolve(this.workspace, filename);

        if (
            target !== this.workspace &&
            !target.startsWith(this.workspace + path.sep)
        ) {
            throw new Error("Access outside the workspace is forbidden");
        }

        if (target === this.workspace) {
            throw new Error("A filename is required");
        }

        return target;
    }

    async execute(name, args = {}, options = {}) {
        await fs.mkdir(this.workspace, { recursive: true });

        const tool = this.tools.get(name);

        if (!tool) {
            throw new Error(`Unknown tool: ${name}`);
        }

        if (tool.requiresApproval && options.approved !== true) {
            throw new Error(
                `Approval required before using ${name}`
            );
        }

        return await tool.execute(args);
    }

    listTools() {
        return [...this.tools.values()].map(tool => ({
            name: tool.name,
            description: tool.description,
            requiresApproval: tool.requiresApproval
        }));
    }
}
