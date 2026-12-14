export class TaskPlanner {
    constructor() {
        this.currentPlan = null;
        this.nextPlanId = 1;
    }

    createPlan(goal, customSteps = null) {
        if (typeof goal !== "string" || !goal.trim()) {
            throw new Error("A valid goal is required");
        }

        let steps;

        if (customSteps && customSteps.length > 0) {
            steps = customSteps;
        } else {
            steps = this.generateSteps(goal);
        }

        this.currentPlan = {
            id: this.nextPlanId++,
            goal,
            status: "in_progress",
            createdAt: Date.now(),
            steps: steps.map((description, index) => ({
                id: index + 1,
                description,
                status: "pending"
            }))
        };

        return this.getPlan();
    }

    generateSteps(goal) {
        const text = goal.toLowerCase();

        if (
            text.includes("build") ||
            text.includes("create") ||
            text.includes("develop") ||
            text.includes("code")
        ) {
            return [
                "Understand the project requirements",
                "Design the project structure",
                "Implement the required components",
                "Test the implementation",
                "Review and improve the result"
            ];
        }

        if (
            text.includes("learn") ||
            text.includes("study") ||
            text.includes("understand")
        ) {
            return [
                "Identify the learning objectives",
                "Gather learning materials",
                "Study the concepts",
                "Practice with exercises",
                "Review what has been learned"
            ];
        }

        if (
            text.includes("research") ||
            text.includes("investigate")
        ) {
            return [
                "Define the research question",
                "Identify reliable information sources",
                "Collect relevant information",
                "Analyze the findings",
                "Prepare a summary"
            ];
        }

        return [
            "Understand the goal",
            "Identify the required resources",
            "Plan the necessary actions",
            "Complete the actions",
            "Review the result"
        ];
    }

    startNextStep() {
        if (!this.currentPlan) {
            throw new Error("Create a plan first");
        }

        const step = this.currentPlan.steps.find(
            item => item.status === "pending"
        );

        if (!step) {
            return null;
        }

        step.status = "in_progress";

        return { ...step };
    }

    completeStep(id) {
        if (!this.currentPlan) {
            throw new Error("No active plan");
        }

        const step = this.currentPlan.steps.find(
            item => item.id === id
        );

        if (!step) {
            throw new Error("Step not found");
        }

        step.status = "completed";

        this.updatePlanStatus();

        return { ...step };
    }

    updatePlanStatus() {
        const allCompleted = this.currentPlan.steps.every(
            step => step.status === "completed"
        );

        this.currentPlan.status = allCompleted
            ? "completed"
            : "in_progress";
    }

    getPlan() {
        if (!this.currentPlan) {
            return null;
        }

        return {
            ...this.currentPlan,
            steps: this.currentPlan.steps.map(step => ({
                ...step
            }))
        };
    }

    getProgress() {
        if (!this.currentPlan) {
            return 0;
        }

        const total = this.currentPlan.steps.length;

        const completed = this.currentPlan.steps.filter(
            step => step.status === "completed"
        ).length;

        return total === 0
            ? 0
            : Math.round((completed / total) * 100);
    }

    reset() {
        this.currentPlan = null;
    }
}
