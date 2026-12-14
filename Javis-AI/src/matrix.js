
export class Matrix {

    // Matrix multiplication
    static multiply(A, B) {

        const rowsA = A.length;
        const colsA = A[0].length;

        const rowsB = B.length;
        const colsB = B[0].length;

        if (colsA !== rowsB) {
            throw new Error(
                "Matrix dimensions do not match"
            );
        }

        const result = Array.from(
            { length: rowsA },
            () => Array(colsB).fill(0)
        );

        for (let i = 0; i < rowsA; i++) {

            for (let j = 0; j < colsB; j++) {

                for (let k = 0; k < colsA; k++) {

                    result[i][j] +=
                        A[i][k] * B[k][j];
                }
            }
        }

        return result;
    }

    // Matrix addition
    static add(A, B) {

        return A.map((row, i) =>
            row.map((value, j) =>
                value + B[i][j]
            )
        );
    }

    // Transpose
    static transpose(A) {

        return A[0].map((_, column) =>
            A.map(row => row[column])
        );
    }

    // Print matrix
    static print(A) {

        A.forEach(row => {
            console.log(
                row.map(x => x.toFixed(2)).join("  ")
            );
        });
    }
}
