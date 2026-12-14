import { TaskPlanner } from "../src/planner.js";

console.log("SCRATCH-AI TASK PLANNER TEST");

const planner = new TaskPlanner();

const plan = planner.createPlan(
    "Build a JavaScript AI chatbot"
);

console.log("\nGoal:", plan.goal);
console.log("\nGenerated steps:");

plan.steps.forEach(step => {
    console.log(`${step.id}. ${step.description}`);
});

console.log("\nExecuting plan...");

while (true) {
    const step = planner.startNextStep();

    if (!step) {
        break;
    }

    console.log("Working on:", step.description);

    planner.completeStep(step.id);

    console.log("Progress:", planner.getProgress() + "%");
}

console.log("\nFinal status:", planner.getPlan().status);

if (
    planner.getProgress() !== 100 ||
    planner.getPlan().status !== "completed"
) {
    throw new Error("Planner test failed");
}

console.log("\nPLANNER TEST: PASS");
