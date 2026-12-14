export class EvidenceFormatter {
    format(answer, contradictions = []) {
        if (!contradictions.length) {
            return answer;
        }

        const lines = [
            answer,
            "",
            "WARNING: Conflicting information was found in the knowledge base.",
            "The following statements disagree:"
        ];

        for (const conflict of contradictions) {
            lines.push(
                `- Statement 1: ${conflict.statements[0]}`,
                `- Statement 2: ${conflict.statements[1]}`
            );

            for (const source of conflict.sources ?? []) {
                lines.push(
                    `  Source: ${source.title ?? "Unknown document"}`
                );
            }
        }

        lines.push(
            "",
            "Please verify these sources before relying on the information."
        );

        return lines.join("\n");
    }
}
