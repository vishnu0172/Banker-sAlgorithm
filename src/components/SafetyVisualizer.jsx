import { motion, AnimatePresence } from 'framer-motion';
import { FiCheckCircle, FiAlertTriangle, FiArrowRight } from 'react-icons/fi';

/**
 * SafetyVisualizer – displays the result of the safety algorithm
 * with an animated safe sequence or unsafe warning.
 *
 * Props:
 *  - result: { isSafe, safeSequence, steps } | null
 *  - darkMode: boolean
 */
export default function SafetyVisualizer({ result }) {
  if (!result) return null;

  const { isSafe, safeSequence } = result;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className={`rounded-2xl border-2 p-6 ${
        isSafe
          ? 'border-green-400 dark:border-green-600 bg-green-50 dark:bg-green-900/20'
          : 'border-red-400 dark:border-red-600 bg-red-50 dark:bg-red-900/20'
      }`}
    >
      {/* Badge */}
      <div className="flex items-center gap-3 mb-4">
        {isSafe ? (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-green-200 dark:bg-green-800 text-green-800 dark:text-green-200 font-bold text-sm"
          >
            <FiCheckCircle className="text-lg" />
            SAFE STATE
          </motion.div>
        ) : (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-200 dark:bg-red-800 text-red-800 dark:text-red-200 font-bold text-sm"
          >
            <FiAlertTriangle className="text-lg" />
            UNSAFE STATE
          </motion.div>
        )}
      </div>

      {/* Safe sequence visualization */}
      {isSafe && safeSequence?.length > 0 && (
        <div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Safe Sequence:
          </p>
          <div className="flex flex-wrap items-center gap-1">
            <AnimatePresence>
              {safeSequence.map((proc, idx) => (
                <motion.div
                  key={`${proc}-${idx}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.15, duration: 0.3 }}
                  className="flex items-center"
                >
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold text-sm shadow-md">
                    P{proc}
                  </span>
                  {idx < safeSequence.length - 1 && (
                    <FiArrowRight className="mx-1 text-gray-400 dark:text-gray-500" />
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Unsafe message */}
      {!isSafe && (
        <p className="text-sm text-red-600 dark:text-red-400 mt-2">
          No safe sequence exists. The system may deadlock — resource requests cannot be safely
          fulfilled for all processes.
        </p>
      )}
    </motion.div>
  );
}
