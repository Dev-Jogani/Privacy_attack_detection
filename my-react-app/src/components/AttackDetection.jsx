import React, { useState } from 'react';
import axios from 'axios';
import DataTable from './DataTable';
import AttackDetectionFlow from './AttackDetectionFlow';
import { motion } from 'framer-motion';
import { 
  FaExclamationTriangle, 
  FaCheckCircle, 
  FaInfoCircle,
  FaDatabase,
  FaUserShield,
  FaLink,
  FaShieldAlt,
  FaArrowRight
} from 'react-icons/fa';

const attackDefinitions = [
  {
    name: 'attribute_disclosure',
    title: 'Attribute Disclosure',
    icon: <FaDatabase className="text-blue-500 text-2xl mr-4" />,
    description: 'Reveals sensitive information through specific data patterns',
    example: 'A researcher queries average salaries filtered by rare medical conditions',
    mitigation: 'Apply differential privacy or data aggregation',
    severity: 'high',
    impact: 'May reveal sensitive attributes about individuals that should remain private',
    immediate_actions: ['Implement data aggregation', 'Apply noise to statistical queries', 'Establish minimum threshold rules']
  },
  {
    name: 'linkage_attack',
    title: 'Linkage Attack',
    icon: <FaLink className="text-purple-500 text-2xl mr-4" />,
    description: 'Combines datasets to identify individuals',
    example: 'Matching anonymized medical records with public census data',
    mitigation: 'Enforce k-anonymity and remove unique combinations',
    severity: 'critical',
    impact: 'Can fully re-identify individuals by connecting anonymized data with public sources',
    immediate_actions: ['Remove quasi-identifiers', 'Implement k-anonymity (k≥5)', 'Reduce dataset granularity']
  },
  {
    name: 'hipaa_identifier_disclosure',
    title: 'HIPAA Violation',
    icon: <FaUserShield className="text-red-500 text-2xl mr-4" />,
    description: 'Contains protected health information (PHI)',
    example: 'Unencrypted patient IDs or Social Security Numbers in dataset',
    mitigation: 'Remove direct identifiers and encrypt sensitive fields',
    severity: 'critical',
    impact: 'Direct violation of healthcare privacy regulations with potential legal penalties',
    immediate_actions: ['Immediately remove PHI identifiers', 'Encrypt sensitive fields', 'Implement data access controls']
  },
  {
    name: 'rare_condition_identification',
    title: 'Rare Condition Identification',
    icon: <FaUserShield className="text-orange-500 text-2xl mr-4" />,
    description: 'Identifying individuals with rare medical conditions',
    example: 'Filtering for patients with uncommon diagnoses reduces anonymity',
    mitigation: 'Group rare conditions and apply suppression thresholds',
    severity: 'high',
    impact: 'Individuals with rare conditions can be easily re-identified from the data',
    immediate_actions: ['Group rare conditions into broader categories', 'Implement suppression thresholds', 'Apply generalization techniques']
  },
  {
    name: 'temporal_sequence_attack',
    title: 'Temporal Sequence Attack',
    icon: <FaLink className="text-yellow-500 text-2xl mr-4" />,
    description: 'Tracing personal histories over time',
    example: 'Analyzing sequential hospital visits to identify specific patients',
    mitigation: 'Apply time-based noise and aggregate temporal data',
    severity: 'medium',
    impact: 'Allows tracking of individual behavior patterns over time, eroding privacy',
    immediate_actions: ['Add noise to temporal data', 'Aggregate visit sequences', 'Remove exact timestamps']
  },
  {
    name: 'unknown_attack',
    title: 'Unknown Attack',
    icon: <FaExclamationTriangle className="text-red-500 text-2xl mr-4" />,
    description: 'Potential privacy threat with unknown pattern',
    example: 'Novel query pattern detected that may compromise privacy',
    mitigation: 'Apply comprehensive access controls and investigate patterns',
    severity: 'high',
    impact: 'Unidentified privacy risk that requires further investigation',
    immediate_actions: ['Restrict access to the data', 'Investigate unusual patterns', 'Apply general privacy safeguards']
  }
];

function AttackDetection({ data = [], columns }) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedAttack, setSelectedAttack] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/detect';

  const detectAttacks = async () => {
    if (!data || data.length === 0) {
      setError('No data available for analysis.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(API_URL, { data });
      if (response.data.status === 'success') {
        setResults(response.data.results || []);
        // Select the first attack to show details by default if attacks are detected
        const attacks = (response.data.results || []).filter(r => r.is_attack);
        if (attacks.length > 0) {
          setSelectedAttack(attacks[0].attack_type);
        }
      } else {
        setError(response.data.message || 'Error detecting attacks');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error connecting to the server');
      console.error('API Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getAttackExplanation = (attackType) => {
    const attackDef = attackDefinitions.find(def => def.name === attackType);
    return attackDef ? attackDef.description : 'Unknown risk detected.';
  };

  const detectedAttacks = results.filter((r) => r.is_attack);
  
  const getAttackDefinition = (attackType) => {
    return attackDefinitions.find(def => def.name === attackType);
  };

  const renderAttackExplanation = () => {
    if (!selectedAttack) return null;
    
    const attackDef = getAttackDefinition(selectedAttack);
    if (!attackDef) return null;
    
    const severityColor = 
      attackDef.severity === 'critical' ? 'red' : 
      attackDef.severity === 'high' ? 'orange' : 'yellow';
    
    return (
      <motion.div 
        className="mt-6 p-6 bg-white rounded-lg shadow-md border-l-4"
        style={{ borderColor: `${severityColor}-500` }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center mb-4">
          {attackDef.icon}
          <div>
            <h4 className="text-xl font-bold text-gray-800">{attackDef.title}</h4>
            <div className="flex items-center mt-1">
              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                attackDef.severity === 'critical' ? 'bg-red-100 text-red-800' : 
                attackDef.severity === 'high' ? 'bg-orange-100 text-orange-800' : 
                'bg-yellow-100 text-yellow-800'
              }`}>
                {attackDef.severity.toUpperCase()} SEVERITY
              </span>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h5 className="font-semibold text-gray-700 mb-2">What is it?</h5>
            <p className="text-gray-600 mb-4">{attackDef.description}</p>
            
            <h5 className="font-semibold text-gray-700 mb-2">Potential Impact</h5>
            <p className="text-gray-600 mb-4">{attackDef.impact}</p>
            
            <h5 className="font-semibold text-gray-700 mb-2">Example Scenario</h5>
            <div className="bg-gray-50 p-3 rounded-md mb-4">
              <p className="text-gray-600 italic">"{attackDef.example}"</p>
            </div>
          </div>
          
          <div className="bg-blue-50 p-4 rounded-lg">
            <h5 className="font-semibold text-blue-700 mb-3">Recommended Mitigation</h5>
            <p className="text-gray-700 mb-4">{attackDef.mitigation}</p>
            
            <h5 className="font-semibold text-blue-700 mb-2">Immediate Actions</h5>
            <ul className="space-y-2">
              {attackDef.immediate_actions.map((action, idx) => (
                <li key={idx} className="flex items-start">
                  <FaArrowRight className="text-blue-500 mt-1 mr-2 flex-shrink-0" />
                  <span className="text-gray-700">{action}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-gray-200">
          <h5 className="font-semibold text-gray-700 mb-2">Related Data Records</h5>
          <p className="text-gray-600 mb-2">
            The following records in your dataset contribute to this privacy risk:
          </p>
        </div>
      </motion.div>
    );
  };

  const renderExplanationSection = () => (
    <motion.div 
      className="mt-16 bg-gray-50 rounded-xl p-8 shadow-inner"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
    >
      <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
        <FaInfoCircle className="mr-2 text-indigo-600" />
        Understanding Privacy Attacks
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {attackDefinitions.map((attack, index) => (
          <motion.div
            key={attack.name}
            className={`p-6 rounded-lg bg-white shadow-md border-l-4 ${
              attack.severity === 'critical' ? 'border-red-500' : 
              attack.severity === 'high' ? 'border-orange-500' : 'border-yellow-500'
            }`}
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-start mb-4">
              {attack.icon}
              <div>
                <h4 className="text-lg font-semibold text-gray-800">{attack.title}</h4>
                <p className="text-sm text-gray-600">{attack.description}</p>
              </div>
            </div>
            
            <div className="mb-4">
              <p className="text-sm font-semibold text-gray-700 mb-2">Example Scenario:</p>
              <div className="bg-gray-100 p-3 rounded-md">
                <p className="text-sm text-gray-600 italic">"{attack.example}"</p>
              </div>
            </div>

            <div className="border-t pt-4">
              <p className="text-sm font-semibold text-green-600 mb-2">Mitigation Strategy:</p>
              <p className="text-sm text-gray-600 flex items-center">
                <FaCheckCircle className="mr-2 text-green-500" />
                {attack.mitigation}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-8 p-6 bg-indigo-50 rounded-lg">
        <h4 className="text-lg font-semibold text-indigo-800 mb-3">
          Real-World Impact Example
        </h4>
        <p className="text-gray-600 mb-2">
          In 2020, a major hospital dataset was re-identified through linkage attacks, 
          exposing treatment details of 15,000 cancer patients.
        </p>
        <ul className="list-disc pl-5 text-gray-600 space-y-2">
          <li>Combined with public voter registration records</li>
          <li>Used zip codes and birth dates as linkage points</li>
          <li>Resulted in $3.2M GDPR fine</li>
        </ul>
      </div>
    </motion.div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <motion.div className="text-center mb-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
        <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">Privacy Attack Detection</h2>
        <p className="mt-3 max-w-2xl mx-auto text-xl text-gray-500 sm:mt-4">
          Our system scans your dataset for potential privacy threats using AI-powered anomaly detection.
        </p>
      </motion.div>

      {/* Detection Button */}
      <motion.div className="text-center mb-8" whileHover={{ scale: 1.05 }}>
        <button
          onClick={detectAttacks}
          disabled={loading || data.length === 0}
          className={`inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 transition-all duration-300 ${
            loading || data.length === 0 ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {loading ? 'Analyzing...' : 'Detect Privacy Attacks'}
        </button>
      </motion.div>

      {error && (
        <motion.div 
          className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md text-red-700"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="flex items-center">
            <FaExclamationTriangle className="mr-2" />
            <p>{error}</p>
          </div>
        </motion.div>
      )}

      {results.length > 0 && (
        <motion.div className="mb-10 space-y-6 animate-slide-up" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
          <h3 className="text-2xl font-bold text-gray-900">Detection Results</h3>
          {detectedAttacks.length > 0 ? (
            <motion.div className="rounded-lg bg-red-100 p-6 shadow-lg" initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
              <div className="flex items-center text-red-800">
                <FaExclamationTriangle className="text-3xl mr-3" />
                <h3 className="text-lg font-semibold">Warning: Potential Privacy Attacks Detected</h3>
              </div>
              <p className="mt-2 text-gray-700">Your dataset contains {detectedAttacks.length} instances of suspicious activity.</p>
              
              {/* Attack Type Selection Tabs */}
              <div className="mt-4 border-b border-gray-200">
                <nav className="flex -mb-px space-x-8">
                  {detectedAttacks.map((attack, index) => {
                    const attackDef = getAttackDefinition(attack.attack_type);
                    return (
                      <button
                        key={index}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${
                          selectedAttack === attack.attack_type
                            ? 'border-indigo-500 text-indigo-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                        onClick={() => setSelectedAttack(attack.attack_type)}
                      >
                        {attackDef?.title || attack.attack_type.replace(/_/g, ' ')}
                      </button>
                    );
                  })}
                </nav>
              </div>
              
              {/* Affected Data Records Table */}
              <div className="mt-4">
                <h4 className="text-lg font-medium text-gray-900 mb-2">Affected Data Records</h4>
                <DataTable 
                  data={detectedAttacks
                    .filter(r => r.attack_type === selectedAttack)
                    .map(r => data[r.row_index])} 
                  columns={columns} 
                />
              </div>
              
              {/* Attack-Specific Explanation */}
              {renderAttackExplanation()}
            </motion.div>
          ) : (
            <motion.div className="rounded-lg bg-green-100 p-6 shadow-lg" initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
              <div className="flex items-center text-green-800">
                <FaCheckCircle className="text-3xl mr-3" />
                <h3 className="text-lg font-semibold">Great! No Privacy Attacks Found</h3>
              </div>
              <p className="mt-2 text-gray-700">Your dataset appears secure, with no detected privacy threats.</p>
            </motion.div>
          )}
        </motion.div>
      )}
      
      <motion.div className="flex flex-col items-center mb-10" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}>
        <h3 className="text-2xl font-bold text-gray-800 mb-4">How It Works</h3>
        <p className="text-gray-600 text-center max-w-2xl mb-4">
          Our system analyzes data patterns and flags anomalies based on known privacy attack techniques. It uses AI models to detect irregular query behaviors and identify high-risk activities.
        </p>
        <AttackDetectionFlow />
      </motion.div>

      {renderExplanationSection()}

      <motion.div 
        className="mt-12 bg-white rounded-xl shadow-lg p-8"
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <h3 className="text-2xl font-bold text-gray-800 mb-4">
          Best Practices for Prevention
        </h3>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="p-4 bg-green-50 rounded-lg">
            <p className="font-semibold text-green-700 mb-2">✓ Recommended Actions</p>
            <ul className="space-y-2">
              <li className="flex items-center">
                <FaCheckCircle className="mr-2 text-green-500" />
                Implement k-anonymity with k ≥ 5
              </li>
              <li className="flex items-center">
                <FaCheckCircle className="mr-2 text-green-500" />
                Regular privacy audits
              </li>
              <li className="flex items-center">
                <FaCheckCircle className="mr-2 text-green-500" />
                Data minimization principles
              </li>
            </ul>
          </div>
          
          <div className="p-4 bg-red-50 rounded-lg">
            <p className="font-semibold text-red-700 mb-2">✗ Avoid These Practices</p>
            <ul className="space-y-2">
              <li className="flex items-center">
                <FaExclamationTriangle className="mr-2 text-red-500" />
                Storing direct identifiers
              </li>
              <li className="flex items-center">
                <FaExclamationTriangle className="mr-2 text-red-500" />
                Unlimited data exports
              </li>
              <li className="flex items-center">
                <FaExclamationTriangle className="mr-2 text-red-500" />
                Unmonitored query patterns
              </li>
            </ul>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default AttackDetection;