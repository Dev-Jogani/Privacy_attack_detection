/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import axios from 'axios';
import { Chart } from 'react-google-charts';

const RiskAssessment = ({ data, columns }) => {
  const [quasiIdentifiers, setQuasiIdentifiers] = useState([]);
  const [kValues, setKValues] = useState([2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const [riskAssessments, setRiskAssessments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [chartData, setChartData] = useState([]);

  const handleColumnSelect = (column) => {
    if (quasiIdentifiers.includes(column)) {
      setQuasiIdentifiers(quasiIdentifiers.filter(col => col !== column));
    } else {
      setQuasiIdentifiers([...quasiIdentifiers, column]);
    }
  };

  const assessRisk = async () => {
    if (quasiIdentifiers.length === 0) {
      setError("Please select at least one quasi-identifier");
      return;
    }

    setLoading(true);
    setError(null);
    setRiskAssessments([]);
    
    try {
      const assessments = [];
      
      for (const k of kValues) {
        const response = await axios.post('http://localhost:5000/api/assess-risk', {
          data: data,
          k_value: k,
          quasi_identifiers: quasiIdentifiers
        });
        
        if (response.data.status === 'success') {
          assessments.push({
            k_value: k,
            ...response.data.risk_assessment
          });
        }
      }
      
      setRiskAssessments(assessments);
      
      // Prepare chart data
      const chartData = [
        ['K Value', 'Risk Percentage', 'Attack Probability'],
        ...assessments.map(assessment => [
          assessment.k_value,
          assessment.risk_percentage,
          assessment.attack_probability
        ])
      ];
      
      setChartData(chartData);
    } catch (err) {
      setError(err.response?.data?.message || 'Error connecting to the server');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
          Privacy Risk Assessment
        </h2>
        <p className="mt-3 max-w-2xl mx-auto text-xl text-gray-500 sm:mt-4">
          Evaluate privacy risks across different K-values to find optimal protection
        </p>
      </div>

      <div className="bg-white shadow rounded-lg p-6 mb-8">
        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-3">Select Quasi-Identifiers</h3>
          <p className="text-sm text-gray-500 mb-4">
            Choose attributes that together could identify an individual (e.g., age, zipcode, gender)
          </p>
          <div className="space-y-2 max-h-60 overflow-y-auto p-2 border border-gray-200 rounded-md">
            {columns.map(column => (
              <div key={column} className="flex items-center">
                <input
                  id={`qi-${column}`}
                  type="checkbox"
                  checked={quasiIdentifiers.includes(column)}
                  onChange={() => handleColumnSelect(column)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor={`qi-${column}`} className="ml-3 text-sm text-gray-700">
                  {column}
                </label>
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-md bg-red-50 p-4 mb-6 animate-fade-in">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">{error}</h3>
              </div>
            </div>
          </div>
        )}

        <div className="text-center">
          <button
            onClick={assessRisk}
            disabled={loading || data.length === 0 || quasiIdentifiers.length === 0}
            className={`inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-300 ${
              (loading || data.length === 0 || quasiIdentifiers.length === 0) ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Assessing Risks...
              </>
            ) : (
              'Assess Privacy Risk'
            )}
          </button>
        </div>
      </div>

      {riskAssessments.length > 0 && (
        <div className="space-y-8 animate-slide-up">
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Risk Assessment Results</h3>
            
            <div className="mb-8">
              <div className="h-96">
                <Chart
                  width={'100%'}
                  height={'100%'}
                  chartType="LineChart"
                  loader={<div className="flex justify-center items-center h-full">Loading Chart...</div>}
                  data={chartData}
                  options={{
                    title: 'Privacy Risk by K Value',
                    titleTextStyle: { fontSize: 18 },
                    curveType: 'function',
                    legend: { position: 'bottom' },
                    hAxis: { 
                      title: 'K Value',
                      titleTextStyle: { italic: false }
                    },
                    vAxis: { 
                      title: 'Percentage', 
                      minValue: 0, 
                      maxValue: 100,
                      titleTextStyle: { italic: false }
                    },
                    series: {
                      0: { color: '#EF4444' },  // Risk percentage (red)
                      1: { color: '#F59E0B' }   // Attack probability (yellow)
                    },
                    chartArea: { width: '85%', height: '75%' },
                    animation: {
                      duration: 1000,
                      easing: 'out',
                      startup: true
                    }
                  }}
                />
              </div>
            </div>

            <div className="overflow-x-auto shadow-sm rounded-lg">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">K Value</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Risk %</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Records at Risk</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Attack Prob.</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">K-Anonymous</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {riskAssessments.map((assessment, index) => (
                    <tr key={index} className={assessment.is_k_anonymous ? 'bg-green-50' : 'hover:bg-gray-50'}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{assessment.k_value}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{assessment.risk_percentage.toFixed(1)}%</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {assessment.records_at_risk} of {assessment.total_records}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{assessment.attack_probability.toFixed(1)}%</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {assessment.is_k_anonymous ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Yes
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            No
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Recommendation</h3>
            {(() => {
              const kAnonymous = riskAssessments.find(a => a.is_k_anonymous);
              
              if (kAnonymous) {
                return (
                  <div className="rounded-md bg-green-50 p-4">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-green-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-green-800">Recommended K value: {kAnonymous.k_value}</h3>
                        <div className="mt-2 text-sm text-green-700">
                          <p>This is the smallest K value that makes your dataset K-anonymous with the selected quasi-identifiers.</p>
                          <p className="mt-1">Risk reduced from {riskAssessments[0].risk_percentage.toFixed(1)}% to {kAnonymous.risk_percentage.toFixed(1)}%.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              } else {
                return (
                  <div className="rounded-md bg-yellow-50 p-4">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-yellow-800">No K-anonymity achieved with tested values</h3>
                        <div className="mt-2 text-sm text-yellow-700">
                          <p>None of the tested K values (2-10) make your dataset fully K-anonymous.</p>
                          <p className="mt-1">Consider using higher K values or applying additional privacy protection techniques like suppression or generalization.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

export default RiskAssessment;