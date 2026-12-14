import fs from "node:fs/promises";
import path from "node:path";

export class KnowledgeGraph {
    constructor(options = {}) {
        this.filePath = options.filePath ??
            path.join(process.cwd(), "workspace", "knowledge-graph.json");

        this.nodes = [];
        this.edges = [];

        this.ready = this.load();
    }

    async load() {
        await fs.mkdir(path.dirname(this.filePath), {
            recursive: true
        });

        try {
            const data = JSON.parse(
                await fs.readFile(this.filePath, "utf8")
            );

            this.nodes = Array.isArray(data.nodes) ? data.nodes : [];
            this.edges = Array.isArray(data.edges) ? data.edges : [];
        } catch (error) {
            if (error.code !== "ENOENT") {
                throw error;
            }

            this.nodes = [];
            this.edges = [];
            await this.save();
        }

        return { nodes: this.nodes.map(node => ({ ...node })), edges: this.edges.map(edge => ({ ...edge })) };
    }

    async save() {
        await fs.mkdir(path.dirname(this.filePath), {
            recursive: true
        });

        const temporaryFile = this.filePath + ".tmp";

        await fs.writeFile(
            temporaryFile,
            JSON.stringify({
                nodes: this.nodes,
                edges: this.edges
            }, null, 2)
        );

        await fs.rename(temporaryFile, this.filePath);
    }

    async addEntity(name, type = "concept", description = "") {
        await this.ready;

        if (!name || !name.trim()) {
            throw new Error("Entity name is required");
        }

        const normalized = name.trim().toLowerCase();

        const existing = this.nodes.find(
            node => node.name.toLowerCase() === normalized
        );

        if (existing) {
            return { ...existing, duplicate: true };
        }

        const entity = {
            id: `node_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
            name: name.trim(),
            type,
            description,
            createdAt: new Date().toISOString()
        };

        this.nodes.push(entity);
        await this.save();

        return { ...entity, duplicate: false };
    }

    async addRelation(from, relation, to) {
        await this.ready;

        const source = this.findEntity(from);
        const target = this.findEntity(to);

        if (!source || !target) {
            throw new Error("Both entities must exist first");
        }

        if (!relation || !relation.trim()) {
            throw new Error("Relationship is required");
        }

        const normalizedRelation = relation.trim().toLowerCase();

        const existing = this.edges.find(edge =>
            edge.from === source.id &&
            edge.to === target.id &&
            edge.relation.toLowerCase() === normalizedRelation
        );

        if (existing) {
            return { ...existing, duplicate: true };
        }

        const edge = {
            id: `edge_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
            from: source.id,
            to: target.id,
            relation: relation.trim(),
            createdAt: new Date().toISOString()
        };

        this.edges.push(edge);
        await this.save();

        return { ...edge, duplicate: false };
    }

    findEntity(name) {
        if (!name) return null;

        return this.nodes.find(
            node => node.name.toLowerCase() === name.trim().toLowerCase()
        ) ?? null;
    }

    async getRelations(name) {
        await this.ready;

        const entity = this.findEntity(name);

        if (!entity) return [];

        return this.edges.map(edge => {
            if (edge.from === entity.id) {
                const target = this.nodes.find(
                    node => node.id === edge.to
                );

                return target ? {
                    direction: "outgoing",
                    relation: edge.relation,
                    entity: target.name
                } : null;
            }

            if (edge.to === entity.id) {
                const source = this.nodes.find(
                    node => node.id === edge.from
                );

                return source ? {
                    direction: "incoming",
                    relation: edge.relation,
                    entity: source.name
                } : null;
            }

            return null;
        }).filter(Boolean);
    }

    async search(query) {
        await this.ready;

        const words = query.toLowerCase()
            .split(/[^a-z0-9]+/)
            .filter(Boolean);

        if (!words.length) return [];

        return this.nodes
            .map(node => {
                const searchable = [
                    node.name,
                    node.type,
                    node.description
                ].join(" ").toLowerCase();

                const score = words.filter(word =>
                    searchable.includes(word)
                ).length;

                return { ...node, score };
            })
            .filter(node => node.score > 0)
            .sort((a, b) => b.score - a.score);
    }

    async getGraph() {
        await this.ready;

        return {
            nodes: this.nodes.map(node => ({ ...node })),
            edges: this.edges.map(edge => ({ ...edge }))
        };
    }

    async clear() {
        await this.ready;

        this.nodes = [];
        this.edges = [];

        await this.save();
    }
}
