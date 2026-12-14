export class ConversationContext {
    constructor() {
        this.lastTopic = "";
        this.lastQuestion = "";
        this.lastAnswer = "";
    }

    isFollowUp(message) {
        const text = String(message).toLowerCase().trim();

        const patterns = [
            /^(what|why|how|when|where|which|who)\s+(does|do|is|are|was|were|can|could|would|will)\s+(it|they|this|that|these|those)\b/,
            /^(what|why|how|when|where|which|who)\s+(about|if)\b/,
            /^(what|why|how|when|where|which|who)\s+(is|are|was|were)\s+(that|this|it|they)\b/,
            /^(and|also|then|so)\b/,
            /^(explain|describe|tell me more)\b/,
            /^(give me|show me)\s+(an example|another example|more details)\b/,
            /^(what|how|why)\s+(does|do|is|are)\s+it\b/,
            /^(why|how|what|when|where)\s+(is|are|does|do|can|could)\s+(that|this|it|they)\b/,
            /^(what about|how about|why not)\b/,
            /^(its|their|his|her)\s+(advantages|disadvantages|benefits|uses|features)\b/
        ];

        return text.split(/\s+/).length <= 15 &&
            patterns.some(pattern => pattern.test(text));
    }

    resolve(message) {
        const input = String(message).trim();

        if (!this.isFollowUp(input)) {
            return input;
        }

        const context = [
            this.lastTopic,
            this.lastQuestion
        ].filter(Boolean).join(" ");

        if (!context) {
            return input;
        }

        return `${input} ${context}`;
    }

    update(question, result) {
        const sources = result?.sources ?? [];

        if (sources.length > 0) {
            const topic = sources
                .map(source => source.title)
                .filter(Boolean)
                .join(" ");

            if (topic) {
                this.lastTopic = topic;
            }
        }

        if (result?.answer) {
            this.lastQuestion = String(question);
            this.lastAnswer = String(result.answer);

            if (!this.lastTopic) {
                this.lastTopic = String(question);
            }
        }
    }

    clear() {
        this.lastTopic = "";
        this.lastQuestion = "";
        this.lastAnswer = "";
    }

    getContext() {
        return {
            lastTopic: this.lastTopic,
            lastQuestion: this.lastQuestion,
            lastAnswer: this.lastAnswer
        };
    }
}
