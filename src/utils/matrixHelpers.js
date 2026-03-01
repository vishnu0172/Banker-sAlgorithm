/**
 * Matrix and Vector helper utilities
 */

/**
 * Create a zero-filled 2D matrix of size rows × cols
 */
export function createMatrix(rows, cols, fill = 0) {
  return Array.from({ length: rows }, () => new Array(cols).fill(fill));
}

/**
 * Create a zero-filled vector of length n
 */
export function createVector(n, fill = 0) {
  return new Array(n).fill(fill);
}

/**
 * Deep clone a 2D matrix
 */
export function cloneMatrix(matrix) {
  return matrix.map(row => [...row]);
}

/**
 * Resize a matrix to newRows × newCols, preserving existing values
 */
export function resizeMatrix(matrix, newRows, newCols, fill = 0) {
  return Array.from({ length: newRows }, (_, i) =>
    Array.from({ length: newCols }, (_, j) => matrix?.[i]?.[j] ?? fill)
  );
}

/**
 * Resize a vector to newLen, preserving existing values
 */
export function resizeVector(vector, newLen, fill = 0) {
  return Array.from({ length: newLen }, (_, i) => vector?.[i] ?? fill);
}

/**
 * Parse a numeric cell value – clamps to [min, max] and defaults to 0
 */
export function parseCell(value, min = 0, max = 99) {
  const n = parseInt(value, 10);
  if (isNaN(n)) return 0;
  return Math.max(min, Math.min(max, n));
}

/**
 * Generate resource labels: A, B, C, …, Z, R1, R2, …
 */
export function resourceLabel(index) {
  if (index < 26) return String.fromCharCode(65 + index);
  return `R${index + 1}`;
}

/**
 * Format a vector as a bracketed string "[1, 2, 3]"
 */
export function formatVector(vec) {
  return `[${vec.join(', ')}]`;
}

/**
 * Sample preset data for quick demo
 */
export const SAMPLE_DATA = {
  processes: 5,
  resources: 3,
  total: [10, 5, 7],
  allocation: [
    [0, 1, 0],
    [2, 0, 0],
    [3, 0, 2],
    [2, 1, 1],
    [0, 0, 2],
  ],
  max: [
    [7, 5, 3],
    [3, 2, 2],
    [9, 0, 2],
    [2, 2, 2],
    [4, 3, 3],
  ],
};
