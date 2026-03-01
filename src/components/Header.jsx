import { motion } from 'framer-motion';
import { FiCpu, FiMoon, FiSun, FiGithub, FiBookOpen } from 'react-icons/fi';
import { Link, useLocation } from 'react-router-dom';

/**
 * Header component with gradient background, navigation, and dark mode toggle.
 */
export default function Header({ darkMode, toggleDark }) {
  const { pathname } = useLocation();

  const navLinks = [
    { to: '/', label: 'Simulator', icon: <FiCpu /> },
    { to: '/learn', label: 'Learn', icon: <FiBookOpen /> },
  ];

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="sticky top-0 z-50 bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-700 shadow-lg"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <motion.div
              whileHover={{ rotate: 20 }}
              className="p-2 bg-white/20 rounded-xl backdrop-blur-sm"
            >
              <FiCpu className="text-white text-xl" />
            </motion.div>
            <div className="hidden sm:block">
              <p className="text-white font-bold text-lg leading-tight">
                Banker's Algorithm
              </p>
              <p className="text-blue-200 text-xs">OS Deadlock Avoidance Simulator</p>
            </div>
          </Link>

          {/* Nav */}
          <nav className="flex items-center gap-2">
            {navLinks.map(({ to, label, icon }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  pathname === to
                    ? 'bg-white text-blue-700 shadow'
                    : 'text-white/80 hover:text-white hover:bg-white/20'
                }`}
              >
                {icon}
                <span className="hidden sm:inline">{label}</span>
              </Link>
            ))}

            {/* Dark mode toggle */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={toggleDark}
              className="ml-2 p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/20 transition-all"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <FiSun className="text-lg" /> : <FiMoon className="text-lg" />}
            </motion.button>
          </nav>
        </div>
      </div>
    </motion.header>
  );
}
