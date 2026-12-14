import assert from "node:assert/strict";
import { Tokenizer } from "../src/tokenizer.js";

const tokenizer = new Tokenizer();

tokenizer.train(
    "Scratch AI learns language. Scratch AI learns patterns!"
);

assert.deepEqual(
    tokenizer.tokenize("Hello, world!"),
    ["hello", ",", "world", "!"]
);

const original = "Scratch AI learns language!";
const encoded = tokenizer.encode(original, {
    addBos: true,
    addEos: true
});

assert.equal(encoded[0], 2);
assert.equal(encoded.at(-1), 3);
assert.equal(
    tokenizer.decode(encoded),
    original.toLowerCase()
);

const unknown = tokenizer.encode("unseenword");
assert.equal(unknown[0], 1);

const saved = tokenizer.export();
const restored = new Tokenizer();
restored.import(saved);

assert.deepEqual(
    restored.encode(original),
    tokenizer.encode(original)
);

assert.equal(
    restored.decode(restored.encode(original)),
    original.toLowerCase()
);

console.log("Word tokenization: PASS");
console.log("Punctuation handling: PASS");
console.log("BOS/EOS handling: PASS");
console.log("Unknown token handling: PASS");
console.log("Vocabulary export/import: PASS");
console.log("Tokenizer tests: ALL PASS");
