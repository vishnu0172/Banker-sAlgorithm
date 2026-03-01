/**
 * Banker's Algorithm - Safety Algorithm
 *
 * Determines whether the system is in a safe state by finding a safe sequence
 * of process execution. Uses the classic Banker's Algorithm by Dijkstra.
 *
 * @param {number[][]} allocation - Allocation matrix [processes][resources]
 * @param {number[][]} need       - Need matrix [processes][resources]
 * @param {number[]}   available  - Available resources vector
 * @returns {object} result containing:
 *   - isSafe: boolean
 *   - safeSequence: number[] (process indices in safe order)
 *   - steps: array of step-by-step execution data
 */
export function safetyAlgorithm(allocation, need, available) {
  const n = allocation.length;       // number of processes
  const m = available.length;        // number of resource types

  // Work = copy of available; Finish = all false
  let work = [...available];
  let finish = new Array(n).fill(false);
  const safeSequence = [];
  const steps = [];

  // Record initial state
  steps.push({
    phase: 'init',
    work: [...work],
    finish: [...finish],
    safeSequence: [],
    message: `Initializing: Work = [${work.join(', ')}], Finish = [${finish.map(() => 'false').join(', ')}]`,
    activeProcess: null,
  });

  let found = true;

  while (found) {
    found = false;

    for (let i = 0; i < n; i++) {
      if (finish[i]) continue; // already finished

      // Check if Need[i] <= Work
      const canAllocate = need[i].every((val, j) => val <= work[j]);

      // Record evaluation step
      steps.push({
        phase: 'check',
        processIndex: i,
        work: [...work],
        finish: [...finish],
        safeSequence: [...safeSequence],
        needRow: [...need[i]],
        message: `Checking P${i}: Need[${i}] = [${need[i].join(', ')}] ${canAllocate ? '≤' : '>'} Work = [${work.join(', ')}] → ${canAllocate ? 'Can execute ✓' : 'Cannot execute ✗'}`,
        activeProcess: i,
        canAllocate,
      });

      if (canAllocate) {
        // Simulate allocation: Work = Work + Allocation[i]
        work = work.map((w, j) => w + allocation[i][j]);
        finish[i] = true;
        safeSequence.push(i);
        found = true;

        steps.push({
          phase: 'execute',
          processIndex: i,
          work: [...work],
          finish: [...finish],
          safeSequence: [...safeSequence],
          message: `P${i} executes → Work = Work + Allocation[${i}] = [${work.join(', ')}], Finish[${i}] = true`,
          activeProcess: i,
          canAllocate: true,
        });

        break; // restart scan from P0
      }
    }
  }

  const isSafe = finish.every(Boolean);

  steps.push({
    phase: 'result',
    work: [...work],
    finish: [...finish],
    safeSequence: [...safeSequence],
    isSafe,
    message: isSafe
      ? `✅ System is in a SAFE state. Safe sequence: ${safeSequence.map(p => `P${p}`).join(' → ')}`
      : `⚠️ System is in an UNSAFE state. No safe sequence exists.`,
    activeProcess: null,
  });

  return { isSafe, safeSequence, steps };
}

/**
 * Calculate the Need matrix from Max and Allocation matrices.
 * Need[i][j] = Max[i][j] - Allocation[i][j]
 *
 * @param {number[][]} max        - Max matrix
 * @param {number[][]} allocation - Allocation matrix
 * @returns {number[][]} need matrix
 */
export function calculateNeed(max, allocation) {
  return max.map((row, i) =>
    row.map((val, j) => Math.max(0, val - (allocation[i]?.[j] ?? 0)))
  );
}

/**
 * Calculate the Available vector.
 * Available[j] = Total[j] - sum of Allocation[i][j] for all i
 *
 * @param {number[]}   total      - Total resources vector
 * @param {number[][]} allocation - Allocation matrix
 * @returns {number[]} available vector
 */
export function calculateAvailable(total, allocation) {
  return total.map((tot, j) =>
    tot - allocation.reduce((sum, row) => sum + (row[j] ?? 0), 0)
  );
}
