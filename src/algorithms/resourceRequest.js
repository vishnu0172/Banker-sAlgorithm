import { safetyAlgorithm } from './bankers.js';

/**
 * Resource Request Algorithm
 *
 * Handles a resource request from a process and determines if it can be granted
 * while keeping the system in a safe state.
 *
 * @param {number}     requestingProcess - Index of requesting process
 * @param {number[]}   request           - Request vector
 * @param {number[][]} allocation        - Current allocation matrix
 * @param {number[][]} need              - Current need matrix
 * @param {number[]}   available         - Current available vector
 * @returns {object} result with:
 *   - canGrant: boolean
 *   - steps: detailed validation steps
 *   - newAllocation / newNeed / newAvailable (if granted)
 *   - safetyResult (if granted and safe)
 */
export function resourceRequestAlgorithm(
  requestingProcess,
  request,
  allocation,
  need,
  available
) {
  const pi = requestingProcess;
  const steps = [];

  // ── Step 1: Check Request ≤ Need[pi] ──────────────────────────────────────
  const exceedsNeed = request.some((req, j) => req > need[pi][j]);

  steps.push({
    step: 1,
    title: 'Check: Request ≤ Need',
    description: `Verify that P${pi}'s request [${request.join(', ')}] does not exceed its maximum claim Need[${pi}] = [${need[pi].join(', ')}]`,
    passed: !exceedsNeed,
    detail: exceedsNeed
      ? `❌ Request [${request.join(', ')}] exceeds Need [${need[pi].join(', ')}] — process has exceeded its maximum claim.`
      : `✅ Request [${request.join(', ')}] ≤ Need [${need[pi].join(', ')}] — check passed.`,
  });

  if (exceedsNeed) {
    return {
      canGrant: false,
      reason: 'request_exceeds_need',
      steps,
      message: `Request denied: P${pi} requested more than its maximum need.`,
    };
  }

  // ── Step 2: Check Request ≤ Available ─────────────────────────────────────
  const exceedsAvailable = request.some((req, j) => req > available[j]);

  steps.push({
    step: 2,
    title: 'Check: Request ≤ Available',
    description: `Verify that P${pi}'s request [${request.join(', ')}] can be satisfied from Available = [${available.join(', ')}]`,
    passed: !exceedsAvailable,
    detail: exceedsAvailable
      ? `⏳ Request [${request.join(', ')}] exceeds Available [${available.join(', ')}] — process must wait.`
      : `✅ Request [${request.join(', ')}] ≤ Available [${available.join(', ')}] — check passed.`,
  });

  if (exceedsAvailable) {
    return {
      canGrant: false,
      reason: 'request_exceeds_available',
      steps,
      message: `Request denied: Insufficient resources available. P${pi} must wait.`,
    };
  }

  // ── Step 3: Pretend to allocate and run Safety Algorithm ─────────────────
  const newAvailable = available.map((a, j) => a - request[j]);
  const newAllocation = allocation.map((row, i) =>
    i === pi ? row.map((val, j) => val + request[j]) : [...row]
  );
  const newNeed = need.map((row, i) =>
    i === pi ? row.map((val, j) => val - request[j]) : [...row]
  );

  steps.push({
    step: 3,
    title: 'Simulate Allocation',
    description: `Temporarily allocate resources to P${pi} and check safety.`,
    passed: true,
    detail: `Tentative state:\n  Available = [${newAvailable.join(', ')}]\n  Allocation[${pi}] = [${newAllocation[pi].join(', ')}]\n  Need[${pi}] = [${newNeed[pi].join(', ')}]`,
    newAvailable,
    newAllocation: newAllocation[pi],
    newNeedRow: newNeed[pi],
  });

  const safetyResult = safetyAlgorithm(newAllocation, newNeed, newAvailable);

  steps.push({
    step: 4,
    title: 'Safety Check',
    description: 'Run Safety Algorithm on simulated state to verify system remains safe.',
    passed: safetyResult.isSafe,
    detail: safetyResult.isSafe
      ? `✅ System remains SAFE after allocation. Safe sequence: ${safetyResult.safeSequence.map(p => `P${p}`).join(' → ')}`
      : `⚠️ System would become UNSAFE. Request denied — resources not allocated.`,
    safetyResult,
  });

  if (!safetyResult.isSafe) {
    return {
      canGrant: false,
      reason: 'unsafe_state',
      steps,
      message: `Request denied: Granting this request would lead to an unsafe state.`,
      safetyResult,
    };
  }

  return {
    canGrant: true,
    steps,
    message: `✅ Request granted for P${pi}. System remains in a safe state.`,
    newAllocation,
    newNeed,
    newAvailable,
    safetyResult,
  };
}
