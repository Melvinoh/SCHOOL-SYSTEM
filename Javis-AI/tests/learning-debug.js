import { ScratchAgent } from "../src/agent.js";

const ai = new ScratchAgent();

await ai.clearLongTermMemory();

console.log("LEARNED:", await ai.learnFromMessage(
    "I am learning JavaScript."
));

console.log("\nSAVED MEMORIES:");
console.log(await ai.getLongTermMemory());

console.log("\nRECALL RESULTS:");
console.log(await ai.recallMemories(
    "What programming language am I learning?"
));
