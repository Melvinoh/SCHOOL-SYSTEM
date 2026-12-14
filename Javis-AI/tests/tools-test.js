import { ToolRegistry } from "../src/tools.js";

console.log("SCRATCH-AI TOOL SYSTEM TEST");

const tools = new ToolRegistry();

// Calculator test
const calculation = await tools.execute("calculator", {
    expression: "(10 + 5) * 2"
});

console.log("Calculator:", calculation.result);

if (calculation.result !== 30) {
    throw new Error("Calculator test failed");
}

// Time test
const time = await tools.execute("get_time");

console.log("Current time:", time.time);

// File writing approval test
let approvalBlocked = false;

try {
    await tools.execute("write_file", {
        filename: "test.txt",
        content: "Hello from SCRATCH-AI"
    });
} catch (error) {
    approvalBlocked = error.message.includes("Approval required");
}

if (!approvalBlocked) {
    throw new Error("Approval protection failed");
}

// Approved file writing
await tools.execute(
    "write_file",
    {
        filename: "test.txt",
        content: "Hello from SCRATCH-AI"
    },
    { approved: true }
);

// File reading
const file = await tools.execute("read_file", {
    filename: "test.txt"
});

console.log("File content:", file.content);

if (file.content !== "Hello from SCRATCH-AI") {
    throw new Error("File reading failed");
}

// File listing
const listing = await tools.execute("list_files");

console.log("Workspace files:", listing.files);

// Path protection
let blocked = false;

try {
    await tools.execute("read_file", {
        filename: "../../package.json"
    });
} catch {
    blocked = true;
}

if (!blocked) {
    throw new Error("Path protection failed");
}

console.log("\nTOOLS TEST: PASS");
