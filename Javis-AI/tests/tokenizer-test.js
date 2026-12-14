import assert from "node:assert/strict";
import { Tokenizer } from "../src/tokenizer.js";

console.log("\nSCRATCH-AI TOKENIZER TEST\n");

const tokenizer = new Tokenizer();

const trainingData = `
Hello world.
I am an artificial intelligence.
I am learning language.
`;

tokenizer.train(trainingData);

// Test 1: Standard vocabulary exists.
assert.ok(tokenizer.vocab.includes("a"));
assert.ok(tokenizer.vocab.includes("Z"));
assert.ok(tokenizer.vocab.includes("5"));
assert.ok(tokenizer.vocab.includes("?"));

console.log("Standard vocabulary: PASS");

// Test 2: Special unknown token exists.
assert.equal(tokenizer.vocab[0], "<UNK>");

console.log("Unknown token: PASS");

// Test 3: Encoding produces valid token IDs.
const sentence = "Hello world.";
const tokens = tokenizer.encode(sentence);

assert.ok(tokens.every(id =>
    Number.isInteger(id) &&
    id >= 0 &&
    id < tokenizer.vocab.length
));

console.log("Token encoding: PASS");

// Test 4: Decoding restores the original sentence.
const decoded = tokenizer.decode(tokens);

assert.equal(decoded, sentence);

console.log("Token decoding: PASS");

// Test 5: Unknown characters use token zero.
const unknownTokens = tokenizer.encode("🙂");

assert.deepEqual(unknownTokens, [0]);

console.log("Unknown character handling: PASS");

// Test 6: Additional training characters are included.
const extraTokenizer = new Tokenizer();

extraTokenizer.train("Hello €");

assert.ok(extraTokenizer.vocab.includes("€"));

console.log("Additional vocabulary learning: PASS");

console.log("\nTOKENIZER TEST: PASS");
