/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Dashboard from './components/Dashboard';
import AttackDetection from './components/AttackDetection';
import KAnonymityTool from './components/KAnonymityTool';
import RiskAssessment from './components/RiskAssessment';
import DataUpload from './components/DataUpload';

// Custom animated link component
const AnimatedLink = ({ to, children }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link to={to} className="relative px-3 py-2">
      <motion.span 
        className={`relative z-10 text-sm font-medium ${
          isActive ? 'text-white' : 'text-white/90 hover:text-white'
        }`}
      >
        {children}
      </motion.span>
      {isActive && (
        <motion.div
          layoutId="nav-pill"
          className="absolute inset-0 bg-white/20 rounded-md z-0"
          initial={false}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
      )}
    </Link>
  );
};

function App() {
  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);

  const handleDataUpload = (uploadedData) => {
    if (!uploadedData || uploadedData.length === 0) {
      console.error("Received empty data");
      return;
    }
    setData(uploadedData);
    if (uploadedData[0]) {
      const forbidden = ['patient_id', 'ssn', 'email'];
      setColumns(
        Object.keys(uploadedData[0]).filter(col => !forbidden.includes(col))
      );
    }
  };

  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Animated gradient header */}
      <motion.header 
        className="bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <motion.h1 
              className="text-3xl font-bold text-white mb-4 md:mb-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              Privacy Protection Suite
            </motion.h1>
            <nav className="flex space-x-1 md:space-x-2">
              <AnimatedLink to="/">Dashboard</AnimatedLink>
              <AnimatedLink to="/detect">Attack Detection</AnimatedLink>
              <AnimatedLink to="/anonymize">K-Anonymity</AnimatedLink>
              <AnimatedLink to="/risk">Risk Assessment</AnimatedLink>
            </nav>
          </div>
        </div>
      </motion.header>

      {/* Main content with page transitions */}
      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          className="flex-grow container mx-auto px-4 py-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Routes location={location}>
            <Route path="/" element={
              data.length > 0 ? 
                <Dashboard data={data} columns={columns} /> : 
                <DataUpload onDataUpload={handleDataUpload} />
            } />
            <Route path="/detect" element={
              <AttackDetection data={data} columns={columns} />
            } />
            <Route path="/anonymize" element={
              <KAnonymityTool data={data} columns={columns} />
            } />
            <Route path="/risk" element={
              <RiskAssessment data={data} columns={columns} />
            } />
          </Routes>
        </motion.main>
      </AnimatePresence>

      {/* Animated footer */}
      <motion.footer 
        className="bg-white shadow-inner py-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <div className="container mx-auto px-4 text-center">
          <motion.p 
            className="text-sm text-gray-600"
            whileHover={{ scale: 1.02 }}
          >
            Privacy Protection Suite © {new Date().getFullYear()} • Securing your data
          </motion.p>
          <motion.div 
            className="flex justify-center space-x-4 mt-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <motion.a 
              href="#" 
              className="text-xs text-indigo-500 hover:text-indigo-700"
              whileHover={{ y: -2 }}
            >
              Privacy Policy
            </motion.a>
            <motion.a 
              href="#" 
              className="text-xs text-indigo-500 hover:text-indigo-700"
              whileHover={{ y: -2 }}
            >
              Documentation
            </motion.a>
            <motion.a 
              href="#" 
              className="text-xs text-indigo-500 hover:text-indigo-700"
              whileHover={{ y: -2 }}
            >
              Contact
            </motion.a>
          </motion.div>
        </div>
      </motion.footer>
    </div>
  );
}

export default function WrappedApp() {
  return (
    <Router>
      <App />
    </Router>
  );
}