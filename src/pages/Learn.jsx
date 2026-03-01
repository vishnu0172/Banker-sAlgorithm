import { motion } from 'framer-motion';
import {
  FiBookOpen,
  FiShield,
  FiAlertTriangle,
  FiCheckCircle,
  FiCpu,
  FiLayers,
  FiTarget,
  FiZap,
} from 'react-icons/fi';

/**
 * Learn page – educational content about Banker's Algorithm.
 */
export default function Learn() {
  const fadeUp = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.5 },
  };

  const concepts = [
    {
      icon: <FiAlertTriangle className="text-2xl" />,
      title: 'Deadlock',
      color: 'red',
      description:
        'A deadlock occurs when two or more processes are each waiting for the other to release resources, resulting in all of them being blocked indefinitely.',
      details: [
        'Mutual Exclusion: At least one resource is non-sharable',
        'Hold and Wait: Process holds resources while waiting for others',
        'No Preemption: Resources cannot be forcibly taken away',
        'Circular Wait: A circular chain of processes exists',
      ],
    },
    {
      icon: <FiShield className="text-2xl" />,
      title: "Banker's Algorithm",
      color: 'blue',
      description:
        "Dijkstra's Banker's Algorithm is a deadlock avoidance algorithm that tests for safety by simulating the allocation of maximum possible resources, then checks if the system remains in a safe state.",
      details: [
        'Prevents deadlock by checking resource allocation safety',
        'Simulates "worst case" resource needs before granting requests',
        'Named after a banker who ensures sufficient cash reserves',
        'Works with multiple resource types simultaneously',
      ],
    },
    {
      icon: <FiCheckCircle className="text-2xl" />,
      title: 'Safe State',
      color: 'green',
      description:
        'A state is safe if the system can allocate resources to each process (up to its maximum) in some order and still avoid deadlock. A safe sequence guarantees all processes can complete.',
      details: [
        'At least one safe sequence exists',
        'Every safe state is deadlock-free',
        'Not every unsafe state leads to deadlock',
        'The algorithm finds one possible safe sequence',
      ],
    },
    {
      icon: <FiTarget className="text-2xl" />,
      title: 'Safety Algorithm',
      color: 'indigo',
      description:
        'The Safety Algorithm determines if the current system state is safe by simulating process execution using Work and Finish vectors.',
      details: [
        '1. Initialize: Work = Available, Finish[i] = false',
        '2. Find process i: Finish[i] = false AND Need[i] ≤ Work',
        '3. Execute: Work = Work + Allocation[i], Finish[i] = true',
        '4. Repeat until all finished (safe) or no process found (unsafe)',
      ],
    },
  ];

  const matrices = [
    {
      name: 'Allocation Matrix',
      icon: <FiLayers />,
      desc: 'Shows resources currently allocated to each process. Allocation[i][j] = number of instances of resource j allocated to process i.',
    },
    {
      name: 'Max Matrix',
      icon: <FiTarget />,
      desc: 'Maximum demand of each process. Max[i][j] = maximum instances of resource j that process i may ever need.',
    },
    {
      name: 'Need Matrix',
      icon: <FiZap />,
      desc: 'Remaining resource need. Need[i][j] = Max[i][j] − Allocation[i][j]. This is what each process still needs to complete.',
    },
    {
      name: 'Available Vector',
      icon: <FiCpu />,
      desc: 'Available[j] = Total[j] − Σ Allocation[i][j]. The number of available instances of each resource type.',
    },
  ];

  const colorMap = {
    red: 'from-red-500 to-rose-600',
    blue: 'from-blue-500 to-indigo-600',
    green: 'from-green-500 to-emerald-600',
    indigo: 'from-indigo-500 to-purple-600',
  };

  const bgMap = {
    red: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
    blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
    green: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
    indigo: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400',
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Hero */}
      <motion.div {...fadeUp} className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-sm font-medium">
          <FiBookOpen /> Educational Guide
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
          Understanding the Banker's Algorithm
        </h1>
        <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Learn the fundamentals of deadlock avoidance in operating systems through
          Dijkstra's Banker's Algorithm — a cornerstone of resource management theory.
        </p>
      </motion.div>

      {/* Concept cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {concepts.map((concept, idx) => (
          <motion.div
            key={idx}
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: idx * 0.1 }}
            className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden hover:shadow-lg transition-shadow"
          >
            <div className={`h-1.5 bg-gradient-to-r ${colorMap[concept.color]}`} />
            <div className="p-6 space-y-3">
              <div className="flex items-center gap-3">
                <span className={`p-2.5 rounded-xl ${bgMap[concept.color]}`}>
                  {concept.icon}
                </span>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  {concept.title}
                </h2>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                {concept.description}
              </p>
              <ul className="space-y-1.5">
                {concept.details.map((d, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300"
                  >
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-gray-400 dark:bg-gray-500 shrink-0" />
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Data structures */}
      <motion.div {...fadeUp} className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white text-center">
          Key Data Structures
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {matrices.map((m, idx) => (
            <motion.div
              key={idx}
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: idx * 0.1 }}
              className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-blue-500">{m.icon}</span>
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                  {m.name}
                </h3>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                {m.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Resource Request Algorithm */}
      <motion.div
        {...fadeUp}
        className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 rounded-2xl border border-indigo-200 dark:border-indigo-700 p-6 space-y-4"
      >
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          Resource Request Algorithm
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          When process P<sub>i</sub> makes a request, the system validates it through
          three checks:
        </p>
        <div className="space-y-3">
          {[
            {
              step: '1',
              title: 'Request ≤ Need',
              desc: 'Ensure the request does not exceed the process\'s declared maximum need.',
            },
            {
              step: '2',
              title: 'Request ≤ Available',
              desc: 'Ensure sufficient resources are currently available to fulfill the request.',
            },
            {
              step: '3',
              title: 'Safety Simulation',
              desc: 'Temporarily grant the request and run the Safety Algorithm. If safe → grant; if unsafe → deny and rollback.',
            },
          ].map((s) => (
            <div
              key={s.step}
              className="flex items-start gap-3 bg-white/60 dark:bg-gray-800/60 rounded-xl p-3"
            >
              <span className="w-8 h-8 rounded-lg bg-indigo-500 text-white flex items-center justify-center font-bold text-sm shrink-0">
                {s.step}
              </span>
              <div>
                <p className="font-semibold text-sm text-gray-800 dark:text-gray-200">
                  {s.title}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Example */}
      <motion.div
        {...fadeUp}
        className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-4"
      >
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          Classic Example
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Consider a system with 5 processes (P0–P4) and 3 resource types (A, B, C)
          with total instances [10, 5, 7]:
        </p>

        <div className="overflow-x-auto">
          <table className="text-sm font-mono bg-gray-50 dark:bg-gray-900 rounded-lg">
            <thead>
              <tr className="text-xs text-gray-500">
                <th className="px-3 py-2"></th>
                <th className="px-3 py-2" colSpan={3}>Allocation</th>
                <th className="px-3 py-2" colSpan={3}>Max</th>
                <th className="px-3 py-2" colSpan={3}>Need</th>
              </tr>
              <tr className="text-xs text-blue-500">
                <th className="px-3 py-1"></th>
                <th className="px-3 py-1">A</th>
                <th className="px-3 py-1">B</th>
                <th className="px-3 py-1">C</th>
                <th className="px-3 py-1">A</th>
                <th className="px-3 py-1">B</th>
                <th className="px-3 py-1">C</th>
                <th className="px-3 py-1">A</th>
                <th className="px-3 py-1">B</th>
                <th className="px-3 py-1">C</th>
              </tr>
            </thead>
            <tbody className="text-gray-700 dark:text-gray-300">
              {[
                ['P0', 0,1,0, 7,5,3, 7,4,3],
                ['P1', 2,0,0, 3,2,2, 1,2,2],
                ['P2', 3,0,2, 9,0,2, 6,0,0],
                ['P3', 2,1,1, 2,2,2, 0,1,1],
                ['P4', 0,0,2, 4,3,3, 4,3,1],
              ].map((row, i) => (
                <tr key={i} className="border-t border-gray-200 dark:border-gray-700">
                  <td className="px-3 py-1.5 font-bold">{row[0]}</td>
                  {row.slice(1).map((v, j) => (
                    <td key={j} className="px-3 py-1.5 text-center">{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-400">
          <strong>Available</strong> = [10, 5, 7] − [7, 2, 5] = <strong>[3, 3, 2]</strong>
        </p>
        <p className="text-sm text-green-600 dark:text-green-400 font-medium">
          Safe sequence: P1 → P3 → P4 → P0 → P2 (or other valid orderings)
        </p>
      </motion.div>
    </div>
  );
}
