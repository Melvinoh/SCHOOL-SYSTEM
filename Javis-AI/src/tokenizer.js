export class Tokenizer {
    constructor() {
        Object.defineProperty(this, "vocab", {
            get: () => this.vocabulary,
            set: value => this.setVocabulary(value)
        });
        this.specialTokens = ["<PAD>", "<UNK>", "<BOS>", "<EOS>"];

        this.vocabulary = [...this.specialTokens];
        this.tokenToId = new Map();

        this.specialTokens.forEach((token, index) => {
            this.tokenToId.set(token, index);
        });
    }

    tokenize(text) {
        if (typeof text !== "string") {
            throw new TypeError("Tokenizer input must be a string.");
        }

        return text
            .toLowerCase()
            .match(/<[^>]+>|[a-z0-9]+(?:['’-][a-z0-9]+)*|[^\s]/g) ?? [];
    }

    train(text) {
        const tokens = this.tokenize(text);

        for (const token of tokens) {
            if (!this.tokenToId.has(token)) {
                const id = this.vocabulary.length;

                this.vocabulary.push(token);
                this.tokenToId.set(token, id);
            }
        }

        return this.vocabulary.length;
    }

    encode(text, options = {}) {
        const {
            addBos = false,
            addEos = false
        } = options;

        const tokens = this.tokenize(text);
        const ids = tokens.map(token =>
            this.tokenToId.get(token) ?? 1
        );

        if (addBos) ids.unshift(2);
        if (addEos) ids.push(3);

        return ids;
    }

    decode(ids) {
        return ids
            .map(id => this.vocabulary[id] ?? "<UNK>")
            .filter(token => !["<PAD>", "<BOS>", "<EOS>"].includes(token))
            .map((token, index, array) => {
                if (/^[.,!?;:%)}\]]$/.test(token)) {
                    return token;
                }

                if (index > 0 && /^[({\[]$/.test(array[index - 1])) {
                    return token;
                }

                if (index === 0) return token;

                return " " + token;
            })
            .join("");
    }

    setVocabulary(vocabulary) {
        if (!Array.isArray(vocabulary)) {
            throw new Error("Vocabulary must be an array.");
        }

        this.import({ vocabulary });
    }

    getVocabularySize() {
        return this.vocabulary.length;
    }

    getVocabulary() {
        return [...this.vocabulary];
    }

    getTokenId(token) {
        return this.tokenToId.get(token) ?? 1;
    }

    getToken(id) {
        return this.vocabulary[id] ?? "<UNK>";
    }

    export() {
        return {
            vocabulary: [...this.vocabulary]
        };
    }

    import(data) {
        if (!data || !Array.isArray(data.vocabulary)) {
            throw new Error("Invalid tokenizer data.");
        }

        if (
            this.specialTokens.some(
                (token, index) => data.vocabulary[index] !== token
            )
        ) {
            throw new Error("Tokenizer special tokens are incompatible.");
        }

        if (new Set(data.vocabulary).size !== data.vocabulary.length) {
            throw new Error("Tokenizer vocabulary contains duplicates.");
        }

        this.vocabulary = [...data.vocabulary];
        this.tokenToId = new Map(
            this.vocabulary.map((token, index) => [token, index])
        );
    }
}
