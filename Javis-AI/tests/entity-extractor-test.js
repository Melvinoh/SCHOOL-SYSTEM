import assert from "node:assert/strict";
import { EntityExtractor } from "../src/entity-extractor.js";

console.log("SCRATCH-AI ENTITY EXTRACTION TEST\n");

const extractor = new EntityExtractor();

const result = extractor.extract(`
JavaScript is a programming language.
JavaScript has functions.
Functions contain reusable code.
JavaScript uses variables.
`);

assert.equal(result.entities.length, 5);
console.log("Entity extraction: PASS");

assert.equal(result.relations.length, 4);
console.log("Relationship extraction: PASS");

assert.ok(result.relations.some(item =>
    item.from === "JavaScript" &&
    item.relation === "is a" &&
    item.to === "programming language"
));

console.log("Relationship identification: PASS");

const duplicate = extractor.extract(
    "Python has modules. Python has modules."
);

assert.equal(duplicate.relations.length, 1);
console.log("Duplicate relationship prevention: PASS");

const empty = extractor.extract("");

assert.equal(empty.entities.length, 0);
assert.equal(empty.relations.length, 0);

console.log("Empty input protection: PASS");

console.log("\nENTITY EXTRACTOR TEST: PASS");
