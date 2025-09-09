/* eslint-disable no-unused-vars */
import React from 'react';
import { motion } from 'framer-motion';
import { FaSearch, FaShieldAlt, FaExclamationTriangle, FaDatabase, FaCheckCircle } from 'react-icons/fa';

const steps = [
    {
        icon: <FaSearch className="text-4xl text-indigo-600" />, 
        title: 'Data Analysis',
        description: 'Analyze incoming data for patterns.'
    },
    {
        icon: <FaDatabase className="text-4xl text-indigo-600" />, 
        title: 'Query Processing',
        description: 'Inspect and preprocess data queries.'
    },
    {
        icon: <FaExclamationTriangle className="text-4xl text-red-600" />, 
        title: 'Anomaly Detection',
        description: 'Identify suspicious query patterns.'
    },
    {
        icon: <FaShieldAlt className="text-4xl text-green-600" />, 
        title: 'Privacy Protection',
        description: 'Mitigate identified threats.'
    },
    {
        icon: <FaCheckCircle className="text-4xl text-blue-600" />, 
        title: 'Secure Data',
        description: 'Ensure safe and private data usage.'
    }
];

const AttackDetectionFlow = () => {
    return (
        <motion.div 
            className="w-full max-w-5xl mx-auto flex flex-col items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
        >
            <motion.h1 
                className="text-3xl font-extrabold text-gray-900 text-center mb-8"
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8 }}
            >
                Attack Detection Process
            </motion.h1>

            {/* Horizontal Flowchart */}
            <div className="flex items-center justify-center space-x-6 overflow-x-auto px-4">
                {steps.map((step, index) => (
                    <div key={index} className="flex items-center space-x-6">
                        <motion.div 
                            className="flex flex-col items-center bg-white p-4 rounded-lg shadow-md w-32"
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.6, delay: index * 0.2 }}
                        >
                            <div className="mb-2">{step.icon}</div>
                            <h2 className="text-sm font-semibold text-gray-800 text-center">{step.title}</h2>
                            <p className="text-xs text-gray-500 text-center mt-1">{step.description}</p>
                        </motion.div>
                        {/* Arrow (except for the last step) */}
                        {index < steps.length - 1 && (
                            <motion.div 
                                className="text-gray-500 text-xl"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.6, delay: (index + 0.5) * 0.2 }}
                            >
                                ➝
                            </motion.div>
                        )}
                    </div>
                ))}
            </div>
        </motion.div>
    );
};

export default AttackDetectionFlow;
