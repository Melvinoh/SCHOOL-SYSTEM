export class ToolSelector {

    select(message) {
        if (typeof message !== "string" || !message.trim()) {
            throw new Error("Enter a valid request");
        }

        const text = message.trim();
        const lower = text.toLowerCase();

        // 1. List files
        if (
            lower.includes("list files") ||
            lower.includes("show my files") ||
            lower.includes("show me my files") ||
            lower.includes("show files") ||
            lower.includes("show me the files") ||
            lower.includes("display files") ||
            lower.includes("what files") ||
            lower.includes("which files")
        ) {
            return {
                tool: "list_files",
                args: {}
            };
        }

        // 2. Get date and time
        if (
            lower.includes("what time") ||
            lower.includes("current time") ||
            lower.includes("what date") ||
            lower.includes("today's date")
        ) {
            return {
                tool: "get_time",
                args: {}
            };
        }

        // 3. Calculator
        if (
            lower.includes("calculate") ||
            lower.includes("what is") ||
            lower.includes("solve")
        ) {
            const match = text.match(
                /-?\d+(?:\.\d+)?(?:\s*[+\-*/]\s*-?\d+(?:\.\d+)?|\s*[()]|\s*)*/
            );

            if (match) {
                return {
                    tool: "calculator",
                    args: {
                        expression: match[0].trim()
                    }
                };
            }
        }

        // 4. Read a file
        const readMatch = text.match(
            /^(?:read|open|show)\s+(?:the\s+)?(?:file\s+)?([a-zA-Z0-9_.-]+)$/i
        );

        if (readMatch) {
            return {
                tool: "read_file",
                args: {
                    filename: readMatch[1]
                }
            };
        }

        // 5. Write a file
        const writeMatch = text.match(
            /^(?:write|create|save)\s+(?:the\s+)?file\s+([a-zA-Z0-9_.-]+)\s+(?:with content|containing)\s+([\s\S]+)$/i
        );

        if (writeMatch) {
            return {
                tool: "write_file",
                args: {
                    filename: writeMatch[1],
                    content: writeMatch[2]
                },
                requiresApproval: true
            };
        }

        // 6. Delete a file
        const deleteMatch = text.match(
            /^(?:delete|remove)\s+(?:the\s+)?(?:file\s+)?([a-zA-Z0-9_.-]+)$/i
        );

        if (deleteMatch) {
            return {
                tool: "delete_file",
                args: {
                    filename: deleteMatch[1]
                },
                requiresApproval: true
            };
        }

        return null;
    }
}
