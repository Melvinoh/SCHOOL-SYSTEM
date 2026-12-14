
import { Tokenizer } from "../src/tokenizer.js";

import { Embeddings } from "../src/embeddings.js";

// Create tokenizer
const tokenizer = new Tokenizer();

tokenizer.train("Hello NOVA AI");

// Convert text into token IDs
const sentence = "Hello";

const tokenIds = tokenizer.encode(sentence);

// Create embedding system
const embeddingSize = 4;

const embedding = new Embeddings(
    tokenizer.vocab.length,
    embeddingSize
);

// Convert token IDs into vectors
const vectors = embedding.encode(tokenIds);

console.log("Original text:");
console.log(sentence);

console.log("\nToken IDs:");
console.log(tokenIds);

console.log("\nEmbedding vectors:");

vectors.forEach((vector, index) => {
    console.log(
        `Token ${tokenIds[index]}:`,
        vector
    );
});

console.log("\nEmbedding dimensions:");
console.log(embeddingSize);
