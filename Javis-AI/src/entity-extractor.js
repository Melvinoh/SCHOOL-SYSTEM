export class EntityExtractor {
    extract(text) {
        if (typeof text !== "string" || !text.trim()) {
            return { entities: [], relations: [] };
        }

        const entities = new Map();
        const relations = [];

        const patterns = [
            {
                regex: /^(.+?)\s+is\s+(?:a|an)\s+(.+?)\.?$/i,
                relation: "is a"
            },
            {
                regex: /^(.+?)\s+has\s+(.+?)\.?$/i,
                relation: "has"
            },
            {
                regex: /^(.+?)\s+uses\s+(.+?)\.?$/i,
                relation: "uses"
            },
            {
                regex: /^(.+?)\s+contains?\s+(.+?)\.?$/i,
                relation: "contains"
            },
            {
                regex: /^(.+?)\s+is used for\s+(.+?)\.?$/i,
                relation: "is used for"
            }
        ];

        const addEntity = name => {
            const clean = name.trim().replace(/[.!?]+$/, "");

            if (!clean) return null;

            const key = clean.toLowerCase();

            if (!entities.has(key)) {
                entities.set(key, {
                    name: clean,
                    type: "concept"
                });
            }

            return entities.get(key);
        };

        for (const sentence of text.split(/[.!?\n]+/)) {
            const cleanSentence = sentence.trim();

            if (!cleanSentence) continue;

            for (const pattern of patterns) {
                const match = cleanSentence.match(pattern.regex);

                if (!match) continue;

                const subject = addEntity(match[1]);
                const object = addEntity(match[2]);

                if (!subject || !object) break;

                const duplicate = relations.some(item =>
                    item.from.toLowerCase() === subject.name.toLowerCase() &&
                    item.to.toLowerCase() === object.name.toLowerCase() &&
                    item.relation === pattern.relation
                );

                if (!duplicate) {
                    relations.push({
                        from: subject.name,
                        relation: pattern.relation,
                        to: object.name
                    });
                }

                break;
            }
        }

        return {
            entities: [...entities.values()],
            relations
        };
    }
}
