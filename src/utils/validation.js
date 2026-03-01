/**
 * Input validation helpers for the Banker's Algorithm Simulator
 */

/**
 * Validate that the Allocation matrix doesn't exceed Max matrix
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateAllocationVsMax(allocation, max, processes, resources) {
  const errors = [];

  for (let i = 0; i < processes; i++) {
    for (let j = 0; j < resources; j++) {
      const alloc = allocation?.[i]?.[j] ?? 0;
      const maxVal = max?.[i]?.[j] ?? 0;
      if (alloc > maxVal) {
        errors.push(
          `P${i}: Allocation[${i}][${j}] (${alloc}) exceeds Max[${i}][${j}] (${maxVal})`
        );
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validate that total allocation doesn't exceed total resources
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateTotalResources(allocation, total, processes, resources) {
  const errors = [];

  for (let j = 0; j < resources; j++) {
    const allocated = Array.from({ length: processes }, (_, i) => allocation?.[i]?.[j] ?? 0)
      .reduce((a, b) => a + b, 0);
    const tot = total?.[j] ?? 0;
    if (allocated > tot) {
      errors.push(
        `Resource ${j}: Total allocated (${allocated}) exceeds total available (${tot})`
      );
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validate that all matrix/vector values are non-negative integers
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateNonNegative(matrix, name) {
  const errors = [];

  if (Array.isArray(matrix[0])) {
    // 2D matrix
    matrix.forEach((row, i) => {
      row.forEach((val, j) => {
        if (!Number.isInteger(val) || val < 0) {
          errors.push(`${name}[${i}][${j}] must be a non-negative integer (got ${val})`);
        }
      });
    });
  } else {
    // 1D vector
    matrix.forEach((val, j) => {
      if (!Number.isInteger(val) || val < 0) {
        errors.push(`${name}[${j}] must be a non-negative integer (got ${val})`);
      }
    });
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Run all validations and return combined result
 */
export function validateAll(allocation, max, total, processes, resources) {
  const allErrors = [];

  const r1 = validateNonNegative(allocation.flat(), 'Allocation');
  const r2 = validateNonNegative(max.flat(), 'Max');
  const r3 = validateNonNegative(total, 'Total');
  const r4 = validateAllocationVsMax(allocation, max, processes, resources);
  const r5 = validateTotalResources(allocation, total, processes, resources);

  [r1, r2, r3, r4, r5].forEach(r => allErrors.push(...r.errors));

  return { valid: allErrors.length === 0, errors: allErrors };
}

/**
 * Validate a resource request
 */
export function validateRequest(request, need, available, processIndex) {
  const errors = [];

  if (request.some(v => !Number.isInteger(v) || v < 0)) {
    errors.push('Request values must be non-negative integers.');
  }
  if (request.some((v, j) => v > need[processIndex][j])) {
    errors.push(`Request exceeds Need for P${processIndex}.`);
  }
  if (request.some((v, j) => v > available[j])) {
    errors.push(`Request exceeds Available resources.`);
  }

  return { valid: errors.length === 0, errors };
}
