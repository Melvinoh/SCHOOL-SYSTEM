export class ProgrammingFollowUpResolver {
    constructor() {
        this.lastTopic = null;
        this.lastLanguage = null;
        this.lastContent = null;
    }

    remember(result) {
        if (!result) return;

        this.lastTopic = result.topic;
        this.lastLanguage = result.language;
        this.lastContent = result.content;
    }

    resolve(message) {
        const text = String(message).trim().toLowerCase();

        if (!this.lastTopic) return null;

        const followUps = [
            /\b(give me|show me|provide)\b.*\b(example|examples)\b/,
            /\b(example|examples)\b/,
            /\b(explain more|tell me more|elaborate)\b/,
            /\b(why|how does it work)\b/,
            /\b(practice|exercise|quiz|test me)\b/,
            /\b(another|more)\b.*\b(example|examples)\b/
        ];

        if (!followUps.some(pattern => pattern.test(text))) {
            return null;
        }

        return {
            topic: this.lastTopic,
            language: this.lastLanguage,
            content: this.lastContent,
            request: text
        };
    }

    clear() {
        this.lastTopic = null;
        this.lastLanguage = null;
        this.lastContent = null;
    }
}
