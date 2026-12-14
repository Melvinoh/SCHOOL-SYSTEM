import { EntityExtractor } from "./entity-extractor.js";

export class KnowledgeGraphLearner {
    constructor(knowledgeGraph) {
        if (!knowledgeGraph) {
            throw new Error("KnowledgeGraph is required");
        }

        this.graph = knowledgeGraph;
        this.extractor = new EntityExtractor();
    }

    async learn(text) {
        await this.graph.ready;

        const extracted = this.extractor.extract(text);

        const addedEntities = [];
        const addedRelations = [];
        const errors = [];

        for (const entity of extracted.entities) {
            try {
                const result = await this.graph.addEntity(
                    entity.name,
                    entity.type,
                    ""
                );

                if (!result.duplicate) {
                    addedEntities.push(result);
                }
            } catch (error) {
                errors.push(error.message);
            }
        }

        for (const relation of extracted.relations) {
            try {
                const result = await this.graph.addRelation(
                    relation.from,
                    relation.relation,
                    relation.to
                );

                if (!result.duplicate) {
                    addedRelations.push(result);
                }
            } catch (error) {
                errors.push(error.message);
            }
        }

        return {
            extractedEntities: extracted.entities.length,
            extractedRelations: extracted.relations.length,
            addedEntities: addedEntities.length,
            addedRelations: addedRelations.length,
            errors
        };
    }

    async recall(entityName) {
        const entity = this.graph.findEntity(entityName);

        if (!entity) {
            return {
                found: false,
                entity: null,
                relations: []
            };
        }

        const relations = await this.graph.getRelations(entityName);

        return {
            found: true,
            entity,
            relations
        };
    }
}
