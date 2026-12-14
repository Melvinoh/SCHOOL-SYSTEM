
import { Matrix } from "../src/matrix.js";

const A = [
    [1, 2],
    [3, 4]
];

const B = [
    [5, 6],
    [7, 8]
];

console.log("Matrix A:");
Matrix.print(A);

console.log("\nMatrix B:");
Matrix.print(B);

console.log("\nMultiplication A x B:");

const result = Matrix.multiply(A, B);

Matrix.print(result);

console.log("\nTranspose of A:");

Matrix.print(Matrix.transpose(A));
