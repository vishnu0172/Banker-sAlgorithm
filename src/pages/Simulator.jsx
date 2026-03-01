import { useState, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiPlay,
  FiRotateCcw,
  FiDatabase,
  FiDownload,
  FiUpload,
  FiFileText,
  FiChevronDown,
  FiChevronUp,
  FiSettings,
  FiGrid,
  FiShield,
  FiSend,
} from 'react-icons/fi';
import jsPDF from 'jspdf';

import MatrixTable from '../components/MatrixTable';
import ResourceInput from '../components/ResourceInput';
import SafetyVisualizer from '../components/SafetyVisualizer';
import RequestSimulator from '../components/RequestSimulator';
import StepExecution from '../components/StepExecution';

import { safetyAlgorithm, calculateNeed, calculateAvailable } from '../algorithms/bankers';
import {
  createMatrix,
  createVector,
  resizeMatrix,
  resizeVector,
  SAMPLE_DATA,
  cloneMatrix,
} from '../utils/matrixHelpers';
import { validateAll } from '../utils/validation';

/**
 * Simulator page – main interactive page for Banker's Algorithm.
 */
export default function Simulator({ darkMode }) {
  // ── Configuration ─────────────────────────────────────────────────────────
  const [processes, setProcesses] = useState(5);
  const [resources, setResources] = useState(3);

  // ── Matrices & Vectors ────────────────────────────────────────────────────
  const [total, setTotal] = useState(SAMPLE_DATA.total);
  const [allocation, setAllocation] = useState(SAMPLE_DATA.allocation);
  const [max, setMax] = useState(SAMPLE_DATA.max);

  // ── Computed values ───────────────────────────────────────────────────────
  const need = useMemo(() => calculateNeed(max, allocation), [max, allocation]);
  const available = useMemo(() => calculateAvailable(total, allocation), [total, allocation]);

  // ── Safety result ─────────────────────────────────────────────────────────
  const [safetyResult, setSafetyResult] = useState(null);
  const [highlightRow, setHighlightRow] = useState(null);

  // ── UI state ──────────────────────────────────────────────────────────────
  const [showConfig, setShowConfig] = useState(true);
  const [showMatrices, setShowMatrices] = useState(true);
  const [showSafety, setShowSafety] = useState(false);
  const [showRequest, setShowRequest] = useState(false);
  const [errors, setErrors] = useState([]);

  const fileInputRef = useRef(null);

  // ── Resize handlers ───────────────────────────────────────────────────────
  const handleProcessChange = (n) => {
    const val = Math.max(1, Math.min(10, n));
    setProcesses(val);
    setAllocation(prev => resizeMatrix(prev, val, resources));
    setMax(prev => resizeMatrix(prev, val, resources));
    setSafetyResult(null);
  };

  const handleResourceChange = (n) => {
    const val = Math.max(1, Math.min(10, n));
    setResources(val);
    setTotal(prev => resizeVector(prev, val));
    setAllocation(prev => resizeMatrix(prev, processes, val));
    setMax(prev => resizeMatrix(prev, processes, val));
    setSafetyResult(null);
  };

  // ── Run Safety Algorithm ──────────────────────────────────────────────────
  const runSafety = useCallback(() => {
    const v = validateAll(allocation, max, total, processes, resources);
    if (!v.valid) {
      setErrors(v.errors);
      setSafetyResult(null);
      return;
    }
    setErrors([]);

    // Check if available vector has any negative values
    const avail = calculateAvailable(total, allocation);
    if (avail.some(a => a < 0)) {
      setErrors(['Total allocation exceeds total resources. Available vector contains negative values.']);
      setSafetyResult(null);
      return;
    }

    const result = safetyAlgorithm(allocation, need, avail);
    setSafetyResult(result);
    setShowSafety(true);
    setHighlightRow(null);
  }, [allocation, max, total, need, processes, resources]);

  // ── Reset ─────────────────────────────────────────────────────────────────
  const handleReset = () => {
    setProcesses(5);
    setResources(3);
    setTotal(createVector(3));
    setAllocation(createMatrix(5, 3));
    setMax(createMatrix(5, 3));
    setSafetyResult(null);
    setErrors([]);
    setHighlightRow(null);
    setShowRequest(false);
    setShowSafety(false);
  };

  // ── Load sample data ─────────────────────────────────────────────────────
  const loadSample = () => {
    setProcesses(SAMPLE_DATA.processes);
    setResources(SAMPLE_DATA.resources);
    setTotal([...SAMPLE_DATA.total]);
    setAllocation(cloneMatrix(SAMPLE_DATA.allocation));
    setMax(cloneMatrix(SAMPLE_DATA.max));
    setSafetyResult(null);
    setErrors([]);
  };

  // ── Export JSON ───────────────────────────────────────────────────────────
  const exportJSON = () => {
    const data = {
      processes,
      resources,
      total,
      allocation,
      max,
      safetyResult: safetyResult
        ? { isSafe: safetyResult.isSafe, safeSequence: safetyResult.safeSequence }
        : null,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bankers-simulation.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  // ── Import JSON ───────────────────────────────────────────────────────────
  const importJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (data.processes) setProcesses(data.processes);
        if (data.resources) setResources(data.resources);
        if (data.total) setTotal(data.total);
        if (data.allocation) setAllocation(data.allocation);
        if (data.max) setMax(data.max);
        setSafetyResult(null);
        setErrors([]);
      } catch {
        setErrors(['Invalid JSON file.']);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // ── Download PDF report ───────────────────────────────────────────────────
  const downloadPDF = () => {
    const doc = new jsPDF();
    const lm = 15;
    let y = 20;

    doc.setFontSize(18);
    doc.setTextColor(30, 58, 138);
    doc.text("Banker's Algorithm - Simulation Report", lm, y);
    y += 12;

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated: ${new Date().toLocaleString()}`, lm, y);
    y += 10;

    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text(`Processes: ${processes}   |   Resources: ${resources}`, lm, y);
    y += 10;

    // Total
    doc.setFontSize(11);
    doc.setTextColor(30, 58, 138);
    doc.text('Total Resources:', lm, y);
    y += 6;
    doc.setTextColor(0);
    doc.setFontSize(10);
    doc.text(`[${total.join(', ')}]`, lm + 5, y);
    y += 8;

    // Available
    doc.setFontSize(11);
    doc.setTextColor(30, 58, 138);
    doc.text('Available:', lm, y);
    y += 6;
    doc.setTextColor(0);
    doc.setFontSize(10);
    doc.text(`[${available.join(', ')}]`, lm + 5, y);
    y += 10;

    // Allocation
    doc.setFontSize(11);
    doc.setTextColor(30, 58, 138);
    doc.text('Allocation Matrix:', lm, y);
    y += 6;
    doc.setFontSize(9);
    doc.setTextColor(0);
    allocation.forEach((row, i) => {
      doc.text(`P${i}: [${row.join(', ')}]`, lm + 5, y);
      y += 5;
    });
    y += 5;

    // Max
    doc.setFontSize(11);
    doc.setTextColor(30, 58, 138);
    doc.text('Max Matrix:', lm, y);
    y += 6;
    doc.setFontSize(9);
    doc.setTextColor(0);
    max.forEach((row, i) => {
      doc.text(`P${i}: [${row.join(', ')}]`, lm + 5, y);
      y += 5;
    });
    y += 5;

    // Need
    doc.setFontSize(11);
    doc.setTextColor(30, 58, 138);
    doc.text('Need Matrix:', lm, y);
    y += 6;
    doc.setFontSize(9);
    doc.setTextColor(0);
    need.forEach((row, i) => {
      doc.text(`P${i}: [${row.join(', ')}]`, lm + 5, y);
      y += 5;
    });
    y += 5;

    // Safety Result
    if (safetyResult) {
      doc.setFontSize(11);
      doc.setTextColor(30, 58, 138);
      doc.text('Safety Algorithm Result:', lm, y);
      y += 7;
      doc.setFontSize(10);
      doc.setTextColor(safetyResult.isSafe ? 22 : 185, safetyResult.isSafe ? 163 : 28, safetyResult.isSafe ? 74 : 28);
      doc.text(
        safetyResult.isSafe
          ? `SAFE - Sequence: ${safetyResult.safeSequence.map(p => `P${p}`).join(' → ')}`
          : 'UNSAFE - No safe sequence exists.',
        lm + 5,
        y
      );
      y += 10;

      // Steps
      if (safetyResult.steps) {
        doc.setFontSize(10);
        doc.setTextColor(0);
        safetyResult.steps.forEach((step) => {
          if (y > 270) {
            doc.addPage();
            y = 20;
          }
          doc.setFontSize(8);
          doc.text(step.message, lm + 5, y);
          y += 4.5;
        });
      }
    }

    doc.save('bankers-report.pdf');
  };

  // ── Apply resource request ────────────────────────────────────────────────
  const applyRequest = (newAlloc, newNeed, newAvail) => {
    setAllocation(newAlloc);
    // Recalculate max from new allocation and new need
    const newMax = newAlloc.map((row, i) =>
      row.map((val, j) => val + newNeed[i][j])
    );
    setMax(newMax);
    // Recalculate total from newAvail + sum of newAlloc
    const newTotal = newAvail.map((a, j) =>
      a + newAlloc.reduce((sum, row) => sum + row[j], 0)
    );
    setTotal(newTotal);
    setSafetyResult(null);
  };

  // ── Section wrapper ───────────────────────────────────────────────────────
  const Section = ({ title, icon, open, toggle, children, badge }) => (
    <motion.div
      layout
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
    >
      <button
        onClick={toggle}
        className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
      >
        <span className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
          {icon}
        </span>
        <span className="flex-1 font-semibold text-gray-800 dark:text-gray-200">
          {title}
        </span>
        {badge}
        {open ? (
          <FiChevronUp className="text-gray-400" />
        ) : (
          <FiChevronDown className="text-gray-400" />
        )}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 pt-1">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* ── Error list ──────────────────────────────────────────────────── */}
      <AnimatePresence>
        {errors.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700"
          >
            <p className="font-semibold text-red-700 dark:text-red-400 text-sm mb-1">
              Validation Errors:
            </p>
            <ul className="list-disc list-inside text-sm text-red-600 dark:text-red-400 space-y-0.5">
              {errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Configuration section ───────────────────────────────────────── */}
      <Section
        title="Configuration"
        icon={<FiSettings />}
        open={showConfig}
        toggle={() => setShowConfig(!showConfig)}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-6 items-end">
            {/* Processes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Number of Processes
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={processes}
                onChange={e => handleProcessChange(Number(e.target.value))}
                className="w-24 h-10 px-3 text-center text-sm font-mono rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            {/* Resources */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Number of Resource Types
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={resources}
                onChange={e => handleResourceChange(Number(e.target.value))}
                className="w-24 h-10 px-3 text-center text-sm font-mono rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={loadSample}
              className="px-4 py-2 flex items-center gap-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 text-sm font-medium hover:bg-indigo-200 dark:hover:bg-indigo-800/40 transition-all"
            >
              <FiDatabase />
              Load Sample Data
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleReset}
              className="px-4 py-2 flex items-center gap-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-all"
            >
              <FiRotateCcw />
              Reset All
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={exportJSON}
              className="px-4 py-2 flex items-center gap-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-all"
            >
              <FiDownload />
              Export JSON
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 flex items-center gap-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-all"
            >
              <FiUpload />
              Import JSON
            </motion.button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={importJSON}
              className="hidden"
            />

            {safetyResult && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={downloadPDF}
                className="px-4 py-2 flex items-center gap-2 rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 text-sm font-medium hover:bg-purple-200 dark:hover:bg-purple-800/40 transition-all"
              >
                <FiFileText />
                Download PDF
              </motion.button>
            )}
          </div>
        </div>
      </Section>

      {/* ── Matrices section ────────────────────────────────────────────── */}
      <Section
        title="Matrices & Resources"
        icon={<FiGrid />}
        open={showMatrices}
        toggle={() => setShowMatrices(!showMatrices)}
      >
        <div className="space-y-6">
          {/* Total Resources */}
          <ResourceInput
            title="Total Resources"
            vector={total}
            setVector={setTotal}
            resources={resources}
          />

          {/* Available (auto-calculated) */}
          <ResourceInput
            title="Available = Total − Σ Allocation"
            vector={available}
            resources={resources}
            readOnly
            variant={available.some(a => a < 0) ? 'default' : 'success'}
          />

          {/* Allocation, Max, Need in a responsive grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <MatrixTable
              title="Allocation Matrix"
              matrix={allocation}
              setMatrix={setAllocation}
              processes={processes}
              resources={resources}
              highlight={highlightRow}
              darkMode={darkMode}
            />
            <MatrixTable
              title="Max Matrix"
              matrix={max}
              setMatrix={setMax}
              processes={processes}
              resources={resources}
              highlight={highlightRow}
              darkMode={darkMode}
            />
            <MatrixTable
              title="Need Matrix (Max − Allocation)"
              matrix={need}
              processes={processes}
              resources={resources}
              readOnly
              highlight={highlightRow}
              darkMode={darkMode}
            />
          </div>

          {/* Run Safety button */}
          <div className="flex justify-center pt-2">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={runSafety}
              className="px-8 py-3 flex items-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-base shadow-lg hover:shadow-xl transition-all"
            >
              <FiPlay className="text-lg" />
              Run Safety Algorithm
            </motion.button>
          </div>
        </div>
      </Section>

      {/* ── Safety Result section ───────────────────────────────────────── */}
      {safetyResult && (
        <Section
          title="Safety Algorithm Result"
          icon={<FiShield />}
          open={showSafety}
          toggle={() => setShowSafety(!showSafety)}
          badge={
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                safetyResult.isSafe
                  ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                  : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
              }`}
            >
              {safetyResult.isSafe ? 'SAFE' : 'UNSAFE'}
            </span>
          }
        >
          <div className="space-y-6">
            <SafetyVisualizer result={safetyResult} />
            <StepExecution
              steps={safetyResult.steps}
              resources={resources}
              processes={processes}
              onHighlight={setHighlightRow}
            />
          </div>
        </Section>
      )}

      {/* ── Resource Request section ────────────────────────────────────── */}
      <Section
        title="Resource Request"
        icon={<FiSend />}
        open={showRequest}
        toggle={() => setShowRequest(!showRequest)}
      >
        <RequestSimulator
          allocation={allocation}
          need={need}
          available={available}
          processes={processes}
          resources={resources}
          onApply={applyRequest}
        />
      </Section>
    </div>
  );
}
