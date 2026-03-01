import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiSend,
  FiCheckCircle,
  FiXCircle,
  FiAlertTriangle,
} from 'react-icons/fi';
import { resourceLabel, parseCell, createVector } from '../utils/matrixHelpers';
import { resourceRequestAlgorithm } from '../algorithms/resourceRequest';

/**
 * RequestSimulator – UI for submitting resource requests and viewing results.
 *
 * Props:
 *  - allocation, need, available, processes, resources
 *  - onApply: callback when the request is granted and user wants to apply it
 */
export default function RequestSimulator({
  allocation,
  need,
  available,
  processes,
  resources,
  onApply,
}) {
  const [selectedProcess, setSelectedProcess] = useState(0);
  const [request, setRequest] = useState(createVector(resources));
  const [result, setResult] = useState(null);

  // Sync request length when resources change
  if (request.length !== resources) {
    setRequest(prev => Array.from({ length: resources }, (_, j) => prev[j] ?? 0));
  }

  const handleSubmit = () => {
    const res = resourceRequestAlgorithm(
      selectedProcess,
      request,
      allocation,
      need,
      available
    );
    setResult(res);
  };

  const handleApply = () => {
    if (result?.canGrant && onApply) {
      onApply(result.newAllocation, result.newNeed, result.newAvailable);
      setResult(null);
      setRequest(createVector(resources));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Process selector */}
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Requesting Process
          </label>
          <select
            value={selectedProcess}
            onChange={e => {
              setSelectedProcess(Number(e.target.value));
              setResult(null);
            }}
            className="h-10 px-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            {Array.from({ length: processes }, (_, i) => (
              <option key={i} value={i}>
                P{i}
              </option>
            ))}
          </select>
        </div>

        {/* Request vector inputs */}
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: resources }, (_, j) => (
            <div key={j} className="flex flex-col items-center gap-1">
              <label className="text-xs font-bold text-blue-600 dark:text-blue-400">
                {resourceLabel(j)}
              </label>
              <input
                type="number"
                min={0}
                max={99}
                value={request[j] ?? 0}
                onChange={e => {
                  const newReq = [...request];
                  newReq[j] = parseCell(e.target.value);
                  setRequest(newReq);
                  setResult(null);
                }}
                className="w-14 h-9 text-center text-sm font-mono rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none hover:border-blue-400 transition-all"
              />
            </div>
          ))}
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSubmit}
          className="h-10 px-5 flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium text-sm shadow-md hover:shadow-lg transition-all"
        >
          <FiSend />
          Submit Request
        </motion.button>
      </div>

      {/* Result */}
      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key={result.canGrant ? 'granted' : 'denied'}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`rounded-xl border-2 p-5 ${
              result.canGrant
                ? 'border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/10'
                : 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/10'
            }`}
          >
            {/* Steps */}
            <div className="space-y-3 mb-4">
              {result.steps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="mt-0.5">
                    {step.passed ? (
                      <FiCheckCircle className="text-green-500 text-lg" />
                    ) : (
                      <FiXCircle className="text-red-500 text-lg" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-gray-800 dark:text-gray-200">
                      Step {step.step}: {step.title}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                      {step.description}
                    </p>
                    <p
                      className={`text-xs mt-1 font-medium ${
                        step.passed
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {step.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div className="flex items-center gap-3 pt-3 border-t border-gray-200 dark:border-gray-700">
              {result.canGrant ? (
                <>
                  <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-200 dark:bg-green-800 text-green-800 dark:text-green-200 font-bold text-sm">
                    <FiCheckCircle /> Granted
                  </span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {result.message}
                  </span>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleApply}
                    className="ml-auto px-4 py-1.5 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition-colors"
                  >
                    Apply Changes
                  </motion.button>
                </>
              ) : (
                <>
                  <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-200 dark:bg-red-800 text-red-800 dark:text-red-200 font-bold text-sm">
                    <FiAlertTriangle /> Denied
                  </span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {result.message}
                  </span>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
