import { FiCpu, FiHeart } from 'react-icons/fi';

/**
 * Footer component
 */
export default function Footer() {
  return (
    <footer className="mt-auto py-6 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-gray-500 dark:text-gray-400">
        <div className="flex items-center gap-2">
          <FiCpu className="text-blue-500" />
          <span className="font-medium text-gray-700 dark:text-gray-300">
            Banker's Algorithm Simulator
          </span>
        </div>
        <p className="flex items-center gap-1">
          Built with <FiHeart className="text-red-500" /> for OS Education
        </p>
        <p>Dijkstra's Deadlock Avoidance &copy; {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
