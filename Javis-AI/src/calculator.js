
export function calculate(expression) {
    if (typeof expression !== "string" || !expression.trim()) {
        throw new Error("Enter a mathematical expression");
    }

    const tokens = expression.match(
        /\d+(?:\.\d+)?|[()+\-*/]|\s+/g
    );

    if (!tokens) {
        throw new Error("Invalid expression");
    }

    const cleaned = tokens.filter(
        token => !/^\s+$/.test(token)
    );

    const original = expression.replace(/\s+/g, "");

    if (cleaned.join("") !== original) {
        throw new Error("Unsupported characters");
    }

    let position = 0;

    function factor() {
        const token = cleaned[position];

        if (token === "+" || token === "-") {
            position++;
            const value = factor();
            return token === "-" ? -value : value;
        }

        if (token === "(") {
            position++;

            const value = expressionValue();

            if (cleaned[position] !== ")") {
                throw new Error("Missing closing parenthesis");
            }

            position++;
            return value;
        }

        if (token !== undefined && /^\d/.test(token)) {
            position++;
            return Number(token);
        }

        throw new Error("Invalid mathematical expression");
    }

    function term() {
        let value = factor();

        while (
            cleaned[position] === "*" ||
            cleaned[position] === "/"
        ) {
            const operator = cleaned[position++];
            const right = factor();

            if (operator === "/" && right === 0) {
                throw new Error("Cannot divide by zero");
            }

            value = operator === "*"
                ? value * right
                : value / right;
        }

        return value;
    }

    function expressionValue() {
        let value = term();

        while (
            cleaned[position] === "+" ||
            cleaned[position] === "-"
        ) {
            const operator = cleaned[position++];
            const right = term();

            value = operator === "+"
                ? value + right
                : value - right;
        }

        return value;
    }

    const result = expressionValue();

    if (
        position !== cleaned.length ||
        !Number.isFinite(result)
    ) {
        throw new Error("Invalid or out-of-range expression");
    }

    return result;
}

