import React, { useState } from 'react';
import axios from 'axios';
import DataTable from './DataTable';

function KAnonymityTool({ data, columns }) {
  const [kValue, setKValue] = useState(2);
  const [quasiIdentifiers, setQuasiIdentifiers] = useState([]);
  const [sensitiveAttributes, setSensitiveAttributes] = useState([]);
  const [anonymizedData, setAnonymizedData] = useState([]);
  const [originalRisk, setOriginalRisk] = useState(null);
  const [newRisk, setNewRisk] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [suppressedCount, setSuppressedCount] = useState(0);
  const [step, setStep] = useState(1); // Track step in the process

  
  const forbiddenColumns = ['patient_id', 'ssn', 'email', 'phone'];

  const handleColumnSelect = (column, type) => {
    if (type === 'quasi') {
      if (quasiIdentifiers.includes(column)) {
        setQuasiIdentifiers(quasiIdentifiers.filter(col => col !== column));
      } else {
        setQuasiIdentifiers([...quasiIdentifiers, column]);
      }
    } else if (type === 'sensitive') {
      if (sensitiveAttributes.includes(column)) {
        setSensitiveAttributes(sensitiveAttributes.filter(col => col !== column));
      } else {
        setSensitiveAttributes([...sensitiveAttributes, column]);
      }
    }
  };

  const applyKAnonymity = async () => {
    if (quasiIdentifiers.length === 0) {
      setError("Please select at least one quasi-identifier");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post('http://localhost:5000/api/anonymize', {
        data: data,
        k_value: kValue,
        quasi_identifiers: quasiIdentifiers,
        sensitive_attributes: sensitiveAttributes
      });

      if (response.data.status === 'success') {
        setAnonymizedData(response.data.anonymized_data);
        setOriginalRisk(response.data.original_risk);
        setNewRisk(response.data.new_risk);
        setSuppressedCount(response.data.suppressed_records);
        setStep(2); // Move to results step
      } else {
        setError(response.data.message || 'Anonymization failed. Please check your parameters');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Server connection failed');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setAnonymizedData([]);
    setStep(1);
  };

  // Recommended quasi-identifiers
  const recommendedQuasi = ['age', 'zipcode', 'gender', 'admission_date'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-slate-50 min-h-screen">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent">
          K-Anonymity Protection Tool
        </h2>
        <p className="mt-3 max-w-2xl mx-auto text-xl text-gray-600 sm:mt-4">
          Protect sensitive data through advanced anonymization techniques
        </p>
      </div>

      {step === 1 && (
        <div className="bg-white shadow-lg rounded-2xl overflow-hidden mb-8 transition-all duration-300 transform hover:shadow-xl">
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 py-4 px-6">
            <h3 className="text-xl font-bold text-white">Configure Anonymization Settings</h3>
            <p className="text-blue-100 text-sm">Select parameters carefully to balance privacy and data utility</p>
          </div>

          <div className="p-6">
            <div className="mb-8">
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="k-value" className="block text-sm font-medium text-gray-700">
                  K Value
                </label>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800">
                  {kValue}
                </span>
              </div>
              <input
                type="range"
                id="k-value"
                min="2"
                max="20"
                value={kValue}
                onChange={(e) => setKValue(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>2 (Minimum Protection)</span>
                <span>20 (Maximum Protection)</span>
              </div>
              <p className="text-xs text-gray-500 mt-2 italic">
                Higher K values provide stronger privacy but may result in more data suppression
              </p>
            </div>

            {quasiIdentifiers.length === 0 && (
              <div className="rounded-md bg-amber-50 p-4 mb-6 border-l-4 border-amber-400">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-amber-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-amber-800">Required Selection</h3>
                    <p className="text-sm text-amber-700 mt-1">Select at least one quasi-identifier to proceed with anonymization</p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
                <div className="flex items-center mb-4">
                  <div className="p-2 rounded-full bg-blue-100 text-blue-600 mr-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">Quasi-Identifiers</h3>
                    <p className="text-sm text-gray-500">Attributes that together could identify an individual</p>
                  </div>
                </div>
                
                <div className="space-y-1 max-h-64 overflow-y-auto p-3 border border-gray-200 rounded-md bg-white">
                  {recommendedQuasi.length > 0 && (
                    <div className="mb-2 pb-2 border-b border-gray-200">
                      <p className="text-xs text-blue-600 font-medium mb-2">RECOMMENDED</p>
                      {columns
                        .filter(col => recommendedQuasi.includes(col.toLowerCase()))
                        .map(column => (
                          <div key={`quasi-rec-${column}`} className="flex items-center py-1 px-2 rounded hover:bg-blue-50">
                            <input
                              id={`quasi-${column}`}
                              type="checkbox"
                              checked={quasiIdentifiers.includes(column)}
                              onChange={() => handleColumnSelect(column, 'quasi')}
                              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            />
                            <label htmlFor={`quasi-${column}`} className="ml-3 text-sm text-gray-700 font-medium">
                              {column}
                            </label>
                            <span className="ml-auto inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                              Recommended
                            </span>
                          </div>
                        ))}
                    </div>
                  )}
                  
                  {columns
                    .filter(col => !forbiddenColumns.includes(col) && !recommendedQuasi.includes(col.toLowerCase()))
                    .map(column => (
                      <div key={`quasi-${column}`} className="flex items-center py-1 px-2 rounded hover:bg-gray-50">
                        <input
                          id={`quasi-${column}`}
                          type="checkbox"
                          checked={quasiIdentifiers.includes(column)}
                          onChange={() => handleColumnSelect(column, 'quasi')}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <label htmlFor={`quasi-${column}`} className="ml-3 text-sm text-gray-700">
                          {column}
                        </label>
                      </div>
                    ))}
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  Selected: {quasiIdentifiers.length} columns
                </div>
              </div>

              <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
                <div className="flex items-center mb-4">
                  <div className="p-2 rounded-full bg-purple-100 text-purple-600 mr-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">Sensitive Attributes</h3>
                    <p className="text-sm text-gray-500">Attributes containing sensitive information to protect</p>
                  </div>
                </div>
                
                <div className="space-y-1 max-h-64 overflow-y-auto p-3 border border-gray-200 rounded-md bg-white">
                  {columns.map(column => (
                    <div key={`sensitive-${column}`} className="flex items-center py-1 px-2 rounded hover:bg-gray-50">
                      <input
                        id={`sensitive-${column}`}
                        type="checkbox"
                        checked={sensitiveAttributes.includes(column)}
                        onChange={() => handleColumnSelect(column, 'sensitive')}
                        className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                      />
                      <label htmlFor={`sensitive-${column}`} className="ml-3 text-sm text-gray-700">
                        {column}
                      </label>
                      {forbiddenColumns.includes(column) && (
                        <span className="ml-auto inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                          Direct Identifier
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  Selected: {sensitiveAttributes.length} columns
                </div>
              </div>
            </div>

            <div className="bg-indigo-50 rounded-xl p-4 border-l-4 border-indigo-500 mb-8">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-indigo-600" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-indigo-800">Best Practices</h3>
                  <div className="mt-2 text-sm text-indigo-700">
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Never select direct identifiers (patient_id, SSN, email, etc.)</li>
                      <li>Recommended: age, zipcode, gender, admission_date as quasi-identifiers</li>
                      <li>Higher K values increase privacy but reduce data utility</li>
                      <li>Medical diagnoses and treatments are typically sensitive attributes</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div className="rounded-md bg-red-50 p-4 mb-6 border-l-4 border-red-500 animate-pulse">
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

            <div className="flex justify-center mt-8">
              <button
                onClick={applyKAnonymity}
                disabled={loading || data.length === 0 || quasiIdentifiers.length === 0}
                className={`flex items-center px-8 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-300 ${
                  (loading || data.length === 0 || quasiIdentifiers.length === 0) ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                    </svg>
                    Apply K-Anonymity Protection
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 2 && anonymizedData.length > 0 && (
        <div className="space-y-8 animate-fade-in">
          <div className="bg-white shadow-lg rounded-2xl overflow-hidden mb-8">
            <div className="bg-gradient-to-r from-green-500 to-teal-600 py-4 px-6">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-white">Anonymization Results</h3>
                <button
                  onClick={resetForm}
                  className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-green-800 bg-opacity-30 hover:bg-opacity-40 focus:outline-none"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Back to Settings
                </button>
              </div>
              <p className="text-green-100 text-sm">K-Anonymity successfully applied to your dataset</p>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm hover:shadow transition-shadow">
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Records Analyzed</h4>
                  <p className="text-3xl font-bold text-gray-800">{originalRisk?.total_records || 0}</p>
                </div>
                <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm hover:shadow transition-shadow">
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Records Suppressed</h4>
                  <p className="text-3xl font-bold text-indigo-600">{suppressedCount}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {((suppressedCount / (originalRisk?.total_records || 1)) * 100).toFixed(1)}% of total
                  </p>
                </div>
                <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm hover:shadow transition-shadow">
                  <h4 className="text-sm font-medium text-gray-500 mb-1">K Value Applied</h4>
                  <p className="text-3xl font-bold text-indigo-600">{kValue}</p>
                </div>
                <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm hover:shadow transition-shadow">
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Effective K Value</h4>
                  <p className="text-3xl font-bold text-green-600">{newRisk?.effective_k || kValue}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white rounded-xl p-5 border border-red-200 shadow-sm">
                  <div className="flex items-center mb-4">
                    <div className="p-2 rounded-full bg-red-100 text-red-600 mr-3">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <h4 className="text-lg font-medium text-gray-900">Original Risk Assessment</h4>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="bg-red-50 rounded-lg p-4">
                      <div className="flex items-baseline">
                        <div className="text-3xl font-bold text-red-600">
                          {(originalRisk?.risk_percentage?.toFixed(1) || '0.0')}%
                        </div>
                        <div className="ml-2 text-sm text-red-600">
                          Risk Percentage
                        </div>
                      </div>
                      <div className="mt-1 text-xs text-red-500">
                        {originalRisk?.records_at_risk || 0} records at risk of re-identification
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-500 mb-1">Attack Probability</p>
                        <p className="text-xl font-semibold text-gray-800">
                          {(originalRisk?.attack_probability?.toFixed(1) || '0.0')}%
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-500 mb-1">K-Anonymous</p>
                        {originalRisk?.is_k_anonymous ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-green-100 text-green-800">
                            <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Yes
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-red-100 text-red-800">
                            <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            No
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-5 border border-green-200 shadow-sm">
                  <div className="flex items-center mb-4">
                    <div className="p-2 rounded-full bg-green-100 text-green-600 mr-3">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <h4 className="text-lg font-medium text-gray-900">New Risk Assessment</h4>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="bg-green-50 rounded-lg p-4">
                      <div className="flex items-baseline">
                        <div className="text-3xl font-bold text-green-600">
                          {(newRisk?.risk_percentage?.toFixed(1) || '0.0')}%
                        </div>
                        <div className="ml-2 text-sm text-green-600">
                          Risk Percentage
                        </div>
                      </div>
                      <div className="mt-1 text-xs text-green-500">
                        {newRisk?.records_at_risk || 0} records at risk of re-identification
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-500 mb-1">Attack Probability</p>
                        <p className="text-xl font-semibold text-gray-800">
                          {(newRisk?.attack_probability?.toFixed(1) || '0.0')}%
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-500 mb-1">K-Anonymous</p>
                        {newRisk?.is_k_anonymous ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-green-100 text-green-800">
                            <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Yes
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-red-100 text-red-800">
                            <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            No
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white shadow rounded-lg p-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4">Original Data Preview</h4>
              <div className="shadow-sm rounded-lg overflow-hidden">
                <DataTable data={data.slice(0, 10)} columns={columns} />
              </div>
            </div>

            <div className="bg-white shadow rounded-lg p-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4">Anonymized Data Preview</h4>
              <div className="shadow-sm rounded-lg overflow-hidden">
                <DataTable data={anonymizedData.slice(0, 10)} columns={columns} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default KAnonymityTool;