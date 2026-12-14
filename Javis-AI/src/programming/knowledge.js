export const programmingKnowledge = [
    {
        id: "html-basics",
        language: "HTML",
        topic: "HTML basics",
        keywords: ["html", "markup", "web page", "structure"],
        content: `HTML stands for HyperText Markup Language. It structures web pages using elements such as headings, paragraphs, links, images, forms and buttons. HTML describes page content; CSS styles it and JavaScript adds interaction.`
    },
    {
        id: "html-elements",
        language: "HTML",
        topic: "HTML elements and tags",
        keywords: ["html tags", "elements", "opening tag", "closing tag"],
        content: `HTML elements are building blocks of a web page. Most use an opening tag, content and a closing tag. For example, <p>Hello</p> creates a paragraph. Some elements, such as <img>, are void elements and do not need a closing tag.`
    },
    {
        id: "html-forms",
        language: "HTML",
        topic: "HTML forms",
        keywords: ["form", "input", "submit", "label"],
        content: `HTML forms collect user information. A form can contain input fields, labels, buttons and other controls. The input element supports types such as text, email, password and number.`
    },
    {
        id: "css-basics",
        language: "CSS",
        topic: "CSS basics",
        keywords: ["css", "styling", "stylesheet", "colors", "fonts"],
        content: `CSS stands for Cascading Style Sheets. It controls the appearance of HTML elements, including colors, fonts, spacing, borders, backgrounds and layouts. A CSS rule contains a selector and declarations.`
    },
    {
        id: "css-flexbox",
        language: "CSS",
        topic: "CSS Flexbox",
        keywords: ["flexbox", "display flex", "alignment", "justify-content", "align-items"],
        content: `Flexbox is a CSS layout system for arranging elements in a row or column. Set display: flex on a container. Use justify-content to distribute items along the main axis and align-items to align them along the cross axis.`
    },
    {
        id: "css-grid",
        language: "CSS",
        topic: "CSS Grid",
        keywords: ["css grid", "grid layout", "columns", "rows"],
        content: `CSS Grid is a two-dimensional layout system. Set display: grid on a container and define columns with grid-template-columns. Use gap to control spacing between grid items.`
    },
    {
        id: "javascript-basics",
        language: "JavaScript",
        topic: "JavaScript basics",
        keywords: ["javascript", "js", "browser", "interactive"],
        content: `JavaScript is a programming language used to create interactive web pages and applications. It can respond to events, update HTML, validate forms and communicate with servers. It also runs outside browsers using Node.js.`
    },
    {
        id: "javascript-variables",
        language: "JavaScript",
        topic: "JavaScript variables",
        keywords: ["variable", "let", "const", "var"],
        content: `Variables store values. Use let when a variable needs reassignment and const when the variable binding should not be reassigned. Example: const name = "Alex"; let age = 20;`
    },
    {
        id: "javascript-functions",
        language: "JavaScript",
        topic: "JavaScript functions",
        keywords: ["function", "parameter", "return", "arrow function"],
        content: `A function is a reusable block of code. It can accept parameters and return a result. Example: function add(a, b) { return a + b; }. Call it with add(2, 3).`
    },
    {
        id: "javascript-arrays",
        language: "JavaScript",
        topic: "JavaScript arrays",
        keywords: ["array", "list", "push", "index", "map", "filter"],
        content: `An array stores an ordered collection of values. Example: const fruits = ["apple", "banana"]; Access the first item with fruits[0]. Use push() to add an item. Arrays also support methods such as map() and filter().`
    },
    {
        id: "javascript-loops",
        language: "JavaScript",
        topic: "JavaScript loops",
        keywords: ["loop", "for loop", "while loop", "iteration"],
        content: `Loops repeat instructions. A for loop is useful when you know how many repetitions are needed. A while loop continues while its condition is true. Example: for (let i = 0; i < 5; i++) { console.log(i); }.`
    },
    {
        id: "python-basics",
        language: "Python",
        topic: "Python basics",
        keywords: ["python", "indentation", "syntax"],
        content: `Python is a general-purpose programming language used in automation, backend development, data analysis and artificial intelligence. Python uses indentation to define code blocks. Example: print("Hello, world!").`
    },
    {
        id: "python-variables",
        language: "Python",
        topic: "Python variables",
        keywords: ["python variable", "assignment", "data types"],
        content: `A Python variable stores a value. Example: name = "Alex" and age = 20. Common data types include strings, integers, floating-point numbers and booleans. Python usually infers the type from the assigned value.`
    },
    {
        id: "python-functions",
        language: "Python",
        topic: "Python functions",
        keywords: ["python function", "def", "parameter", "return"],
        content: `Define a Python function with def. Example: def add(a, b): return a + b. Functions organize reusable instructions and can accept parameters and return results.`
    },
    {
        id: "python-loops",
        language: "Python",
        topic: "Python loops",
        keywords: ["python loop", "for loop", "while loop", "range"],
        content: `Python supports for and while loops. A for loop iterates over a sequence. Example: for number in range(5): print(number). A while loop repeats while its condition remains true.`
    },
    {
        id: "php-basics",
        language: "PHP",
        topic: "PHP basics",
        keywords: ["php", "server side", "backend", "echo"],
        content: `PHP is a server-side programming language often used for web development. PHP code can process forms, work with databases, manage sessions and generate dynamic HTML. Example: <?php echo "Hello, world!"; ?>`
    },
    {
        id: "php-variables",
        language: "PHP",
        topic: "PHP variables",
        keywords: ["php variable", "dollar sign", "assignment"],
        content: `PHP variables begin with a dollar sign. Example: $name = "Alex";. Variables can store strings, numbers, arrays and other values.`
    },
    {
        id: "php-functions",
        language: "PHP",
        topic: "PHP functions",
        keywords: ["php function", "function", "return"],
        content: `PHP functions are reusable blocks of code. Example: function add($a, $b) { return $a + $b; }. Call the function with add(2, 3).`
    },
    {
        id: "programming-variables",
        language: "General",
        topic: "Programming variables",
        keywords: ["variable", "store data", "value", "assignment"],
        content: `A variable is a named place used by a program to refer to a value. Variables allow programs to store and reuse information. Their syntax and rules differ between programming languages.`
    },
    {
        id: "programming-functions",
        language: "General",
        topic: "Programming functions",
        keywords: ["function", "reusable code", "parameter", "return"],
        content: `A function is a reusable section of code designed to perform a task. Functions can accept inputs called parameters and may return an output. They help organize programs and reduce repeated code.`
    },
    {
        id: "programming-loops",
        language: "General",
        topic: "Programming loops",
        keywords: ["loop", "repeat", "iteration", "for", "while"],
        content: `A loop repeats a block of instructions. Common types include for loops and while loops. Loops are useful for processing lists, repeating calculations and automating repetitive tasks.`
    }
];
