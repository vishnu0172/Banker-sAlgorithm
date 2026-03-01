import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiPlay,
  FiSkipForward,
  FiRotateCcw,
  FiCheckCircle,
  FiAlertTriangle,
} from 'react-icons/fi';
import { resourceLabel } from '../utils/matrixHelpers';

/**
 * StepExecution – step-by-step visualization of the Safety Algorithm.
 *
 * Props:
 *  - steps: array of step objects from safetyAlgorithm()
 *  - resources: number
 *  - processes: number
 *  - onHighlight: (processIndex | null) => void
 */
export default function StepExecution({ steps, resources, processes, onHighlight }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);

  if (!steps || steps.length === 0) return null;

  const step = steps[currentStep];
  const isLast = currentStep === steps.length - 1;

  // Auto-play timer
  const handleAutoPlay = () => {
    if (autoPlay) {
      setAutoPlay(false);
      return;
    }
    setAutoPlay(true);
    let idx = currentStep;
    const timer = setInterval(() => {
      idx++;
      if (idx >= steps.length) {
        clearInterval(timer);
        setAutoPlay(false);
        return;
      }
      setCurrentStep(idx);
      onHighlight?.(steps[idx]?.activeProcess ?? null);
    }, 1200);
  };

  const handleNext = () => {
    if (isLast) return;
    const next = currentStep + 1;
    setCurrentStep(next);
    onHighlight?.(steps[next]?.activeProcess ?? null);
  };

  const handleReset = () => {
    setCurrentStep(0);
    setAutoPlay(false);
    onHighlight?.(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Controls */}
      <div className="flex items-center gap-2 flex-wrap">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleAutoPlay}
          className={`px-4 py-2 flex items-center gap-2 rounded-lg text-sm font-medium transition-all shadow-sm ${
            autoPlay
              ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border border-yellow-300 dark:border-yellow-700'
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-md'
          }`}
        >
          <FiPlay />
          {autoPlay ? 'Playing…' : 'Auto Play'}
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleNext}
          disabled={isLast}
          className="px-4 py-2 flex items-center gap-2 rounded-lg text-sm font-medium bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
        >
          <FiSkipForward />
          Next Step
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleReset}
          className="px-4 py-2 flex items-center gap-2 rounded-lg text-sm font-medium bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all shadow-sm"
        >
          <FiRotateCcw />
          Reset
        </motion.button>

        {/* Progress bar */}
        <div className="flex-1 flex items-center gap-2 ml-2 min-w-[120px]">
          <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
            {currentStep + 1} / {steps.length}
          </span>
        </div>
      </div>

      {/* Current step card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25 }}
          className={`rounded-xl border-2 p-4 ${
            step.phase === 'result'
              ? step.isSafe
                ? 'border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/10'
                : 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/10'
              : step.canAllocate === true
                ? 'border-blue-300 dark:border-blue-700 bg-blue-50 dark:bg-blue-900/10'
                : step.canAllocate === false
                  ? 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800'
                  : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
          }`}
        >
          {/* Phase badge */}
          <div className="flex items-center gap-2 mb-2">
            <span
              className={`px-2 py-0.5 rounded-md text-xs font-bold uppercase ${
                step.phase === 'init'
                  ? 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  : step.phase === 'check'
                    ? 'bg-blue-200 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300'
                    : step.phase === 'execute'
                      ? 'bg-green-200 dark:bg-green-900/40 text-green-700 dark:text-green-300'
                      : step.isSafe
                        ? 'bg-green-200 dark:bg-green-900/40 text-green-700 dark:text-green-300'
                        : 'bg-red-200 dark:bg-red-900/40 text-red-700 dark:text-red-300'
              }`}
            >
              {step.phase}
            </span>
            {step.activeProcess !== null && step.activeProcess !== undefined && (
              <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-indigo-200 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300">
                P{step.activeProcess}
              </span>
            )}
          </div>

          {/* Message */}
          <p className="text-sm text-gray-800 dark:text-gray-200 font-medium whitespace-pre-wrap">
            {step.message}
          </p>

          {/* Work & Finish arrays */}
          {step.work && step.finish && (
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-white/80 dark:bg-gray-900/60 rounded-lg p-2">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">
                  Work Vector
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {step.work.map((w, j) => (
                    <span
                      key={j}
                      className="inline-flex flex-col items-center text-xs px-2 py-1 rounded-md bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                    >
                      <span className="font-bold text-[10px] text-blue-500">
                        {resourceLabel(j)}
                      </span>
                      {w}
                    </span>
                  ))}
                </div>
              </div>
              <div className="bg-white/80 dark:bg-gray-900/60 rounded-lg p-2">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">
                  Finish Array
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {step.finish.map((f, i) => (
                    <span
                      key={i}
                      className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md ${
                        f
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                      }`}
                    >
                      P{i}: {f ? <FiCheckCircle /> : '✗'}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Safe sequence so far */}
          {step.safeSequence?.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">
                Safe Sequence (so far)
              </p>
              <div className="flex flex-wrap items-center gap-1">
                {step.safeSequence.map((p, idx) => (
                  <span
                    key={idx}
                    className="text-xs font-bold px-2 py-1 rounded-md bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300"
                  >
                    P{p}
                  </span>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
