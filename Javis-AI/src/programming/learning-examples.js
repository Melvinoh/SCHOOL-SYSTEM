export class ProgrammingLearningExamples {
    getExample(topic, language) {
        const key = `${language}:${topic}`.toLowerCase();

        const examples = {
            "javascript:javascript variables": `const name = "Alex";
let age = 20;

console.log(name);
console.log(age);`,

            "javascript:javascript functions": `function add(a, b) {
    return a + b;
}

console.log(add(5, 3));`,

            "javascript:javascript arrays": `const fruits = ["Apple", "Banana"];

fruits.push("Orange");

console.log(fruits);`,

            "javascript:javascript loops": `for (let i = 0; i < 5; i++) {
    console.log(i);
}`,

            "python:python variables": `name = "Alex"
age = 20

print(name)
print(age)`,

            "python:python functions": `def add(a, b):
    return a + b

print(add(5, 3))`,

            "python:python loops": `for number in range(5):
    print(number)`,

            "php:php variables": `<?php
$name = "Alex";
$age = 20;

echo $name;
echo $age;
?>`,

            "css:css flexbox": `.container {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 20px;
}`,

            "css:css grid": `.container {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
}`
        };

        return examples[key] ?? null;
    }

    createExercise(topic, language) {
        return `Practice exercise: ${topic}

Write a small ${language} program or example that demonstrates ${topic.toLowerCase()}.

Try solving it yourself first. Then ask me to check your solution.`;
    }
}
