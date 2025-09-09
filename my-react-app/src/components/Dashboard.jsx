import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DataTable from './DataTable';

function Dashboard({ data, columns }) {
  const [stats, setStats] = useState({
    recordCount: 0,
    columnCount: 0,
    sensitiveColumns: []
  });

  useEffect(() => {
    // Calculate basic statistics
    if (data && data.length > 0) {
      const potentiallySensitive = columns.filter(col => 
        col.toLowerCase().includes('ssn') || 
        col.toLowerCase().includes('medical') || 
        col.toLowerCase().includes('income') ||
        col.toLowerCase().includes('credit') ||
        col.toLowerCase().includes('password')
      );

      setStats({
        recordCount: data.length,
        columnCount: columns.length,
        sensitiveColumns: potentiallySensitive
      });
    }
  }, [data, columns]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
          Dataset Overview
        </h2>
        <p className="mt-3 max-w-2xl mx-auto text-xl text-gray-500 sm:mt-4">
          Summary of your dataset's characteristics and privacy metrics
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow duration-300">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Records</h3>
            <p className="mt-2 text-3xl font-semibold text-indigo-600">
              {stats.recordCount}
            </p>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow duration-300">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Attributes</h3>
            <p className="mt-2 text-3xl font-semibold text-indigo-600">
              {stats.columnCount}
            </p>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow duration-300">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Potentially Sensitive</h3>
            <p className={`mt-2 text-3xl font-semibold ${
              stats.sensitiveColumns.length > 0 ? 'text-red-600' : 'text-green-600'
            }`}>
              {stats.sensitiveColumns.length}
            </p>
          </div>
        </div>
      </div>

      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <Link 
          to="/detect" 
          className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-all duration-300 hover:-translate-y-1"
        >
          <div className="px-4 py-5 sm:p-6 h-full">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-indigo-500 rounded-md p-3">
                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div className="ml-4">
                <h3 className="text-lg leading-6 font-medium text-gray-900">Detect Privacy Attacks</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Analyze your data for potential attribute or linkage disclosure attacks
                </p>
              </div>
            </div>
          </div>
        </Link>

        <Link 
          to="/anonymize" 
          className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-all duration-300 hover:-translate-y-1"
        >
          <div className="px-4 py-5 sm:p-6 h-full">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-indigo-500 rounded-md p-3">
                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div className="ml-4">
                <h3 className="text-lg leading-6 font-medium text-gray-900">Apply K-Anonymity</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Protect your data by applying K-anonymity with adjustable K value
                </p>
              </div>
            </div>
          </div>
        </Link>

        <Link 
          to="/risk" 
          className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-all duration-300 hover:-translate-y-1"
        >
          <div className="px-4 py-5 sm:p-6 h-full">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-indigo-500 rounded-md p-3">
                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div className="ml-4">
                <h3 className="text-lg leading-6 font-medium text-gray-900">Assess Privacy Risk</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Evaluate the risk of privacy attacks with different K values
                </p>
              </div>
            </div>
          </div>
        </Link>
      </div>

      {/* Data Preview */}
      <div className="mb-10">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Data Preview</h3>
        <div className="shadow-lg rounded-lg overflow-hidden">
          <DataTable data={data.slice(0, 5)} columns={columns} />
        </div>
      </div>

      {/* Sensitive Data Warning */}
      {stats.sensitiveColumns.length > 0 && (
        <div className="rounded-md bg-red-50 p-4 mb-6 animate-pulse">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Sensitive Data Detected</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>The following columns may contain sensitive information:</p>
                <ul className="list-disc pl-5 mt-1">
                  {stats.sensitiveColumns.map(col => (
                    <li key={col} className="capitalize">{col.replace(/_/g, ' ')}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;