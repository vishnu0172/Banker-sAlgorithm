import { motion } from 'framer-motion';
import { parseCell, resourceLabel } from '../utils/matrixHelpers';

/**
 * ResourceInput – renders an editable horizontal vector (Total Resources, Available, etc.)
 *
 * Props:
 *  - title: string
 *  - vector: number[]
 *  - setVector: callback | null
 *  - resources: number
 *  - readOnly: boolean
 *  - darkMode: boolean
 *  - variant: "default" | "success" | "info"
 */
export default function ResourceInput({
  title,
  vector,
  setVector,
  resources,
  readOnly = false,
  variant = 'default',
}) {
  const handleChange = (j, value) => {
    if (readOnly || !setVector) return;
    const newVec = [...vector];
    newVec[j] = parseCell(value);
    setVector(newVec);
  };

  const variantStyles = {
    default: 'border-gray-200 dark:border-gray-700',
    success: 'border-green-300 dark:border-green-700 bg-green-50/30 dark:bg-green-900/10',
    info: 'border-blue-300 dark:border-blue-700 bg-blue-50/30 dark:bg-blue-900/10',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`rounded-xl border p-3 ${variantStyles[variant]}`}
    >
      <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
        {title}
      </h3>
      <div className="flex flex-wrap gap-2 items-center">
        {Array.from({ length: resources }, (_, j) => (
          <div key={j} className="flex flex-col items-center gap-1">
            <label className="text-xs font-bold text-blue-600 dark:text-blue-400">
              {resourceLabel(j)}
            </label>
            <input
              type="number"
              min={0}
              max={99}
              value={vector?.[j] ?? 0}
              onChange={e => handleChange(j, e.target.value)}
              readOnly={readOnly}
              className={`w-14 h-9 text-center text-sm font-mono rounded-lg border transition-all duration-200
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                ${readOnly
                  ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 cursor-default'
                  : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600 hover:border-blue-400'
                }
              `}
            />
          </div>
        ))}
      </div>
    </motion.div>
  );
}
