import { motion } from 'framer-motion';
import { parseCell, resourceLabel } from '../utils/matrixHelpers';

/**
 * MatrixTable – renders an editable grid for Allocation, Max, or Need matrices.
 *
 * Props:
 *  - title: string     – Table heading
 *  - matrix: number[][]
 *  - setMatrix: (matrix) => void  – updater (null for read-only)
 *  - processes: number
 *  - resources: number
 *  - readOnly: boolean
 *  - highlight: number | null  – row index to highlight
 *  - darkMode: boolean
 */
export default function MatrixTable({
  title,
  matrix,
  setMatrix,
  processes,
  resources,
  readOnly = false,
  highlight = null,
  darkMode = false,
}) {
  const handleChange = (i, j, value) => {
    if (readOnly || !setMatrix) return;
    const newMatrix = matrix.map(row => [...row]);
    newMatrix[i][j] = parseCell(value);
    setMatrix(newMatrix);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="overflow-auto"
    >
      <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
        {title}
      </h3>

      <div className="inline-block min-w-full">
        <table className="border-collapse">
          <thead>
            <tr>
              <th className="px-2 py-1 text-xs font-medium text-gray-500 dark:text-gray-400 text-center">
                {/* empty corner */}
              </th>
              {Array.from({ length: resources }, (_, j) => (
                <th
                  key={j}
                  className="px-2 py-1 text-xs font-bold text-blue-600 dark:text-blue-400 text-center"
                >
                  {resourceLabel(j)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: processes }, (_, i) => (
              <tr
                key={i}
                className={`transition-colors duration-300 ${
                  highlight === i
                    ? 'step-highlight bg-blue-50 dark:bg-blue-900/20'
                    : ''
                }`}
              >
                <td className="px-2 py-1 text-xs font-bold text-gray-600 dark:text-gray-300 text-center whitespace-nowrap">
                  P{i}
                </td>
                {Array.from({ length: resources }, (_, j) => (
                  <td key={j} className="px-1 py-1">
                    <input
                      type="number"
                      min={0}
                      max={99}
                      value={matrix?.[i]?.[j] ?? 0}
                      onChange={e => handleChange(i, j, e.target.value)}
                      readOnly={readOnly}
                      className={`w-14 h-9 text-center text-sm font-mono rounded-lg border transition-all duration-200
                        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                        ${readOnly
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 cursor-default'
                          : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600 hover:border-blue-400'
                        }
                        ${highlight === i ? 'ring-2 ring-blue-400/50' : ''}
                      `}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
