/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import Papa from 'papaparse';

function DataUpload({ onDataUpload }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError(null);
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0]);
      setError(null);
    }
  };

  const handleUpload = () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }

    setLoading(true);
    setError(null);

    Papa.parse(file, {
      header: true,
      complete: (results) => {
        setLoading(false);

        if (!results.data || results.data.length === 0) {
          setError("Uploaded file contains no data");
          return;
        }

        if (results.errors.length > 0) {
          setError(`Error parsing CSV: ${results.errors[0].message}`);
          return;
        }

        const cleanData = results.data
          .filter(item => item)
          .map(({ patient_id, ...rest }) => rest);

        onDataUpload(cleanData);
      },
      error: (err) => {
        setLoading(false);
        setError(`Error parsing file: ${err}`);
      }
    });
  };

  const handleSampleData = () => {
    const sampleData = [

      { "age": 40, "zipcode": "54321", "income": 70000, "medical_condition": "Hypertension", "gender": "M", "admission_date": "2024-01-20", "discharge_date": "2024-01-22", "medication": "Lisinopril", "icd_code": "I10", "patient_id": "P34567" },
      { "age": 35, "zipcode": "54321", "income": 80000, "medical_condition": "None", "gender": "F", "admission_date": "2024-03-05", "discharge_date": "2024-03-07", "medication": "None", "icd_code": "Z00.00", "patient_id": "P45678" },
      { "age": 25, "zipcode": "12345", "income": 55000, "medical_condition": "Asthma", "gender": "F", "admission_date": "2024-02-15", "discharge_date": "2024-02-18", "medication": "Albuterol", "icd_code": "J45.909", "patient_id": "P56789" },
      { "age": 30, "zipcode": "98765", "income": 65000, "medical_condition": "None", "gender": "M", "admission_date": "2024-03-10", "discharge_date": "2024-03-12", "medication": "None", "icd_code": "Z00.00", "patient_id": "P67890" },
      { "age": 45, "zipcode": "23456", "income": 90000, "medical_condition": "Diabetes", "gender": "F", "admission_date": "2024-01-25", "discharge_date": "2024-01-30", "medication": "Insulin", "icd_code": "E11.9", "patient_id": "P78901" },
      { "age": 50, "zipcode": "34567", "income": 85000, "medical_condition": "Hypertension", "gender": "M", "admission_date": "2024-02-20", "discharge_date": "2024-02-23", "medication": "Amlodipine", "icd_code": "I10", "patient_id": "P89012" },
      { "age": 55, "zipcode": "45678", "income": 95000, "medical_condition": "Heart Disease", "gender": "F", "admission_date": "2024-03-15", "discharge_date": "2024-03-25", "medication": "Atorvastatin", "icd_code": "I25.10", "patient_id": "P90123" },
      { "age": 60, "zipcode": "56789", "income": 75000, "medical_condition": "Arthritis", "gender": "M", "admission_date": "2024-02-25", "discharge_date": "2024-03-01", "medication": "Ibuprofen", "icd_code": "M19.90", "patient_id": "P01234" },
      { "age": 28, "zipcode": "12345", "income": 52000, "medical_condition": "None", "gender": "F", "admission_date": "2024-01-12", "discharge_date": "2024-01-14", "medication": "None", "icd_code": "Z00.00", "patient_id": "P12344" },
      { "age": 32, "zipcode": "12345", "income": 58000, "medical_condition": "None", "gender": "M", "admission_date": "2024-02-08", "discharge_date": "2024-02-10", "medication": "None", "icd_code": "Z00.00", "patient_id": "P23455" },
      { "age": 38, "zipcode": "54321", "income": 72000, "medical_condition": "None", "gender": "F", "admission_date": "2024-03-02", "discharge_date": "2024-03-04", "medication": "None", "icd_code": "Z00.00", "patient_id": "P34566" },
      { "age": 42, "zipcode": "54321", "income": 68000, "medical_condition": "Asthma", "gender": "M", "admission_date": "2024-01-18", "discharge_date": "2024-01-21", "medication": "Fluticasone", "icd_code": "J45.909", "patient_id": "P45677" },
      { "age": 26, "zipcode": "12345", "income": 51000, "medical_condition": "None", "gender": "F", "admission_date": "2024-02-13", "discharge_date": "2024-02-15", "medication": "None", "icd_code": "Z00.00", "patient_id": "P56788" },
      { "age": 65, "zipcode": "67890", "income": 70000, "medical_condition": "COPD", "gender": "M", "admission_date": "2024-01-05", "discharge_date": "2024-01-15", "medication": "Tiotropium", "icd_code": "J44.9", "patient_id": "P67899" },
      { "age": 70, "zipcode": "78901", "income": 65000, "medical_condition": "Dementia", "gender": "F", "admission_date": "2024-02-01", "discharge_date": "2024-02-20", "medication": "Donepezil", "icd_code": "G30.9", "patient_id": "P78900" },
      { "age": 48, "zipcode": "89012", "income": 78000, "medical_condition": "Depression", "gender": "M", "admission_date": "2024-03-10", "discharge_date": "2024-03-18", "medication": "Sertraline", "icd_code": "F32.9", "patient_id": "P89011" },
      { "age": 52, "zipcode": "90123", "income": 82000, "medical_condition": "Anxiety", "gender": "F", "admission_date": "2024-01-22", "discharge_date": "2024-01-28", "medication": "Alprazolam", "icd_code": "F41.9", "patient_id": "P90122" },
      { "age": 29, "zipcode": "12345", "income": 53000, "medical_condition": "Migraine", "gender": "F", "admission_date": "2024-02-17", "discharge_date": "2024-02-19", "medication": "Sumatriptan", "icd_code": "G43.909", "patient_id": "P01233" },
      { "age": 33, "zipcode": "12345", "income": 59000, "medical_condition": "None", "gender": "M", "admission_date": "2024-03-07", "discharge_date": "2024-03-09", "medication": "None", "icd_code": "Z00.00", "patient_id": "P12343" },
      { "age": 72, "zipcode": "01234", "income": 60000, "medical_condition": "Parkinson's", "gender": "M", "admission_date": "2024-01-30", "discharge_date": "2024-02-15", "medication": "Levodopa", "icd_code": "G20", "patient_id": "P23454" },
      { "age": 75, "zipcode": "23451", "income": 55000, "medical_condition": "Alzheimer's", "gender": "F", "admission_date": "2024-02-05", "discharge_date": "2024-02-25", "medication": "Memantine", "icd_code": "G30.0", "patient_id": "P34565" },
      { "age": 22, "zipcode": "12345", "income": 40000, "medical_condition": "Addison's disease", "gender": "F", "admission_date": "2024-03-01", "discharge_date": "2024-03-10", "medication": "Hydrocortisone", "icd_code": "E27.1", "patient_id": "P45676" },
      { "age": 36, "zipcode": "54321", "income": 67000, "medical_condition": "Multiple Sclerosis", "gender": "F", "admission_date": "2024-01-10", "discharge_date": "2024-01-25", "medication": "Interferon", "icd_code": "G35", "patient_id": "P56787" },
      { "age": 41, "zipcode": "54321", "income": 71000, "medical_condition": "Epilepsy", "gender": "M", "admission_date": "2024-02-12", "discharge_date": "2024-02-16", "medication": "Levetiracetam", "icd_code": "G40.909", "patient_id": "P67898" },
      { "age": 27, "zipcode": "12345", "income": 51500, "medical_condition": "Crohn's Disease", "gender": "M", "admission_date": "2024-03-12", "discharge_date": "2024-03-22", "medication": "Infliximab", "icd_code": "K50.90", "patient_id": "P78909" },
      { "age": 58, "zipcode": "45678", "income": 92000, "medical_condition": "Rheumatoid Arthritis", "gender": "F", "admission_date": "2024-01-20", "discharge_date": "2024-01-27", "medication": "Methotrexate", "icd_code": "M06.9", "patient_id": "P89010" },
      { "age": 47, "zipcode": "23456", "income": 88000, "medical_condition": "Lupus", "gender": "F", "admission_date": "2024-02-10", "discharge_date": "2024-02-20", "medication": "Hydroxychloroquine", "icd_code": "M32.9", "patient_id": "P90121" },
      { "age": 62, "zipcode": "56789", "income": 76000, "medical_condition": "Osteoporosis", "gender": "F", "admission_date": "2024-03-05", "discharge_date": "2024-03-08", "medication": "Alendronate", "icd_code": "M81.0", "patient_id": "P01232" },
      { "age": 19, "zipcode": "34567", "income": 35000, "medical_condition": "Sarcoidosis", "gender": "M", "admission_date": "2024-01-08", "discharge_date": "2024-01-18", "medication": "Prednisone", "icd_code": "D86.9", "patient_id": "P12342" },
      { "age": 81, "zipcode": "98765", "income": 45000, "medical_condition": "Myasthenia gravis", "gender": "F", "admission_date": "2024-02-20", "discharge_date": "2024-03-10", "medication": "Pyridostigmine", "icd_code": "G70.0", "patient_id": "P23453" },
      { "age": 24, "zipcode": "12345", "income": 48000, "medical_condition": "Celiac Disease", "gender": "F", "admission_date": "2024-03-15", "discharge_date": "2024-03-18", "medication": "None", "icd_code": "K90.0", "patient_id": "P34564" },
      { "age": 39, "zipcode": "54321", "income": 69000, "medical_condition": "Psoriasis", "gender": "M", "admission_date": "2024-01-25", "discharge_date": "2024-01-28", "medication": "Methotrexate", "icd_code": "L40.9", "patient_id": "P45675" },
      { "age": 44, "zipcode": "23456", "income": 87000, "medical_condition": "Fibromyalgia", "gender": "F", "admission_date": "2024-02-15", "discharge_date": "2024-02-20", "medication": "Duloxetine", "icd_code": "M79.7", "patient_id": "P56786" },
      { "age": 37, "zipcode": "54321", "income": 73000, "medical_condition": "Hyperthyroidism", "gender": "F", "admission_date": "2024-03-01", "discharge_date": "2024-03-05", "medication": "Methimazole", "icd_code": "E05.90", "patient_id": "P67897" },
      { "age": 53, "zipcode": "34567", "income": 84000, "medical_condition": "Hypothyroidism", "gender": "F", "admission_date": "2024-01-15", "discharge_date": "2024-01-17", "medication": "Levothyroxine", "icd_code": "E03.9", "patient_id": "P78908" },
      { "age": 68, "zipcode": "67890", "income": 68000, "medical_condition": "Glaucoma", "gender": "M", "admission_date": "2024-02-25", "discharge_date": "2024-02-28", "medication": "Timolol", "icd_code": "H40.9", "patient_id": "P89019" },
      { "age": 34, "zipcode": "12345", "income": 64000, "medical_condition": "None", "gender": "M", "admission_date": "2024-03-12", "discharge_date": "2024-03-14", "medication": "None", "icd_code": "Z00.00", "patient_id": "P90120" },
      { "age": 31, "zipcode": "12345", "income": 61000, "medical_condition": "Gastritis", "gender": "F", "admission_date": "2024-01-10", "discharge_date": "2024-01-12", "medication": "Omeprazole", "icd_code": "K29.70", "patient_id": "P01231" }

    ];

    const cleanSampleData = sampleData
      .filter(Boolean)
      .map(({ patient_id, ...rest }) => rest);

    if (cleanSampleData.length === 0) {
      setError("Sample data configuration error");
      return;
    }

    onDataUpload(cleanSampleData);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 animate-fade-in">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
          Upload Your Dataset
        </h2>
        <p className="mt-3 text-xl text-gray-500">
          Analyze privacy risks and apply protections to your sensitive data
        </p>
      </div>

      <div 
        className={`border-2 border-dashed rounded-lg p-12 text-center mb-8 transition-all duration-300 ${
          isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400'
        }`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center justify-center space-y-4">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
          </svg>
          <div className="flex text-sm text-gray-600">
            <label
              htmlFor="file-upload"
              className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none"
            >
              <span>Upload a CSV file</span>
              <input
                id="file-upload"
                name="file-upload"
                type="file"
                accept=".csv"
                className="sr-only"
                onChange={handleFileChange}
              />
            </label>
            <p className="pl-1">or drag and drop</p>
          </div>
          <p className="text-xs text-gray-500">CSV files up to 10MB</p>
        </div>
      </div>

      {file && (
        <div className="flex items-center justify-between bg-gray-50 rounded-lg p-4 mb-6 animate-fade-in">
          <div className="flex items-center">
            <svg
              className="flex-shrink-0 h-5 w-5 text-gray-400"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                clipRule="evenodd"
              />
            </svg>
            <span className="ml-2 text-sm font-medium text-gray-900 truncate max-w-xs">
              {file.name}
            </span>
          </div>
          <button
            type="button"
            className="ml-1 p-1 rounded-md text-gray-400 hover:text-gray-500 focus:outline-none"
            onClick={() => setFile(null)}
          >
            <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-center gap-4 mb-8">
        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className={`inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-300 ${
            (!file || loading) ? 'opacity-50 cursor-not-allowed' : ''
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
            'Analyze Dataset'
          )}
        </button>

        <button
          onClick={handleSampleData}
          className="inline-flex items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-300"
        >
          Use Sample Dataset
        </button>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-4 mb-8 animate-fade-in">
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

      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Supported Data Format</h3>
        <ul className="list-disc pl-5 space-y-2 text-gray-600">
          <li>CSV files with header row (column names in first row)</li>
          <li>Data should contain quasi-identifiers (like age, zipcode) and potentially sensitive attributes</li>
          <li>Recommended: 10+ rows of data for meaningful analysis</li>
          <li>File size limit: 10MB</li>
        </ul>
      </div>
    </div>
  );
}

export default DataUpload;