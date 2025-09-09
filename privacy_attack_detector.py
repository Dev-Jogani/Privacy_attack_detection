import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
import json
from datetime import datetime

class PrivacyAttackDetector:
    def __init__(self):
        self.model = IsolationForest(contamination=0.05, random_state=42)
        self.scaler = StandardScaler()
        self.is_fitted = False
        
        # Common rare conditions that could be identifying
        self.rare_conditions = {
            "Acromegaly", "Addison's disease", "Amyloidosis", "Behcet's syndrome",
            "Cystic Fibrosis", "Ehlers-Danlos syndrome", "Gaucher disease",
            "Hemophilia", "Huntington's disease", "Maple syrup urine disease",
            "Marfan syndrome", "Myasthenia gravis", "Niemann-Pick disease",
            "Pompe disease", "Sarcoidosis", "Scleroderma", "Turner syndrome",
            "Von Willebrand disease", "Wilson's disease"
        }
        
    def fit(self, data):
        """
        Train the model on normal data patterns.
        
        Args:
            data (pd.DataFrame): Training data with normal access patterns
        """
        # Preprocess the data
        numerical_data = self._preprocess_data(data)
        
        # Fit the model
        self.model.fit(numerical_data)
        self.is_fitted = True
        
    def _preprocess_data(self, data):
        """
        Preprocess the data for model training or prediction.
        
        Args:
            data (pd.DataFrame): Data to preprocess
            
        Returns:
            np.array: Preprocessed numerical data
        """
        # Make a copy to avoid modifying the original
        processed_data = data.copy()
        
        # Handle common healthcare data issues
        # Convert categorical diagnoses to codes if needed
        if 'diagnosis' in processed_data.columns and processed_data['diagnosis'].dtype == 'object':
            processed_data['diagnosis_code'] = processed_data['diagnosis'].astype('category').cat.codes
            
        # Handle date fields by converting to year/month features
        date_columns = [col for col in processed_data.columns if 'date' in col.lower()]
        for date_col in date_columns:
            try:
                if pd.api.types.is_datetime64_any_dtype(processed_data[date_col]):
                    # Extract year and month as features instead of exact dates
                    processed_data[f'{date_col}_year'] = processed_data[date_col].dt.year
                    processed_data[f'{date_col}_month'] = processed_data[date_col].dt.month
                elif isinstance(processed_data[date_col].iloc[0], str):
                    # Try to convert string dates
                    processed_data[date_col] = pd.to_datetime(processed_data[date_col], errors='coerce')
                    processed_data[f'{date_col}_year'] = processed_data[date_col].dt.year
                    processed_data[f'{date_col}_month'] = processed_data[date_col].dt.month
                processed_data = processed_data.drop(columns=[date_col])
            except:
                # Keep the column if conversion fails
                pass
                
        # Handle ICD codes - extract just the category (first 3 characters)
        icd_columns = [col for col in processed_data.columns if 'icd' in col.lower() or 'diagnosis_code' in col.lower()]
        for icd_col in icd_columns:
            if processed_data[icd_col].dtype == 'object':
                try:
                    # Extract main category for ICD codes (typically first 3 chars)
                    processed_data[f'{icd_col}_category'] = processed_data[icd_col].astype(str).str[:3]
                except:
                    pass
        
        # Extract numerical features
        numerical_features = self._extract_features(processed_data)
        
        if not self.is_fitted:
            return self.scaler.fit_transform(numerical_features)
        else:
            return self.scaler.transform(numerical_features)
    
    def _extract_features(self, data):
        """
        Extract relevant features from the data for anomaly detection.
        
        Args:
            data (pd.DataFrame): Data to extract features from
            
        Returns:
            pd.DataFrame: Extracted numerical features
        """
        # For healthcare data, we're looking at different patterns
        
        # If this is already a feature set, return as is
        if 'query_count' in data.columns:
            features = data[['query_count', 'unique_attrs', 'query_specificity']]
            return features
            
        # Create healthcare-specific features
        numeric_columns = data.select_dtypes(include=['number']).columns
        
        # Count the number of personal identifiers potentially present
        hipaa_patterns = ['name', 'address', 'dob', 'ssn', 'phone', 'email', 
                         'record', 'license', 'id', 'mrn', 'account']
        personal_id_count = sum(1 for col in data.columns if any(pattern in col.lower() for pattern in hipaa_patterns))
        
        # Count demographic identifiers (quasi-identifiers)
        demo_patterns = ['age', 'gender', 'sex', 'race', 'ethnicity', 'zip', 'postal', 'county', 'location']
        demo_id_count = sum(1 for col in data.columns if any(pattern in col.lower() for pattern in demo_patterns))
        
        # Calculate average number of medical concepts per record
        med_patterns = ['diagnosis', 'procedure', 'medication', 'icd', 'cpt', 'drg', 'rx']
        med_cols = [col for col in data.columns if any(pattern in col.lower() for pattern in med_patterns)]
        med_concept_count = len(med_cols)
        
        # Check if rare conditions are present
        has_rare_conditions = 0
        if 'diagnosis' in data.columns:
            diagnoses = set(data['diagnosis'].astype(str))
            has_rare_conditions = int(bool(diagnoses.intersection(self.rare_conditions)))
            
        # Count temporal fields
        temporal_patterns = ['date', 'time', 'admission', 'discharge', 'visit']
        temporal_count = sum(1 for col in data.columns if any(pattern in col.lower() for pattern in temporal_patterns))
        
        # Create query specificity metric - higher means more specific/targeted query
        query_specificity = len(data.columns) / max(1, len(data))  # Avoid division by zero
        
        # For single row data (like a query), generate features
        features = pd.DataFrame({
            'personal_id_count': [personal_id_count],
            'demo_id_count': [demo_id_count],
            'med_concept_count': [med_concept_count],
            'has_rare_conditions': [has_rare_conditions],
            'temporal_count': [temporal_count],
            'query_specificity': [query_specificity],
            'column_count': [len(data.columns)],
            'row_count': [len(data)]
        })
        
        return features
    
    def detect_attacks(self, query_data):
        """
        Detect potential privacy attacks in real-time.
        
        Args:
            query_data (pd.DataFrame): Query data to analyze
            
        Returns:
            dict: Detection results with attack type and confidence
        """
        if not self.is_fitted:
            raise ValueError("Model is not fitted yet. Call fit() first.")
        
        # Preprocess query data
        query_features = self._preprocess_data(query_data)
        
        # Get anomaly scores (-1 for anomalies, 1 for normal data)
        scores = self.model.decision_function(query_features)
        predictions = self.model.predict(query_features)
        
        # Check for common healthcare-specific patterns before ML detection
        healthcare_attack = self._check_healthcare_specific_attacks(query_data)
        
        # If healthcare-specific attack detected, override the ML prediction
        if healthcare_attack:
            predictions = np.array([-1])  # Force anomaly detection
            scores = np.array([-0.8])  # Set a high confidence score
        
        # Analyze the type of potential attack
        results = []
        for i, prediction in enumerate(predictions):
            if prediction == -1 or healthcare_attack:  # Anomaly detected
                attack_type = healthcare_attack or self._analyze_attack_type(query_data.iloc[i:i+1] if i < len(query_data) else query_data)
                confidence = abs(scores[i]) if i < len(scores) else 0.8
                
                results.append({
                    "is_attack": True,
                    "attack_type": attack_type,
                    "confidence": float(confidence),
                    "row_index": i if i < len(query_data) else 0
                })
            else:
                results.append({
                    "is_attack": False,
                    "attack_type": None,
                    "confidence": 0.0,
                    "row_index": i
                })
                
        return results
    
    def _check_healthcare_specific_attacks(self, query):
        """Check for healthcare-specific attack patterns without ML"""
        # Check HIPAA identifiers
        if self._check_hipaa_identifiers(query):
            return "hipaa_identifier_disclosure"
            
        # Check for rare condition targeting
        if self._check_rare_condition_targeting(query):
            return "rare_condition_identification"
            
        # Check for temporal correlation attacks
        if self._check_temporal_correlation(query):
            return "temporal_sequence_attack"
            
        return None
        
    def _check_hipaa_identifiers(self, data):
        """Check if the query contains direct HIPAA identifiers"""
        hipaa_patterns = [
            'name', 'address', 'dob', 'ssn', 'phone', 'email', 'record', 'license',
            'vehicle', 'device', 'url', 'ip', 'biometric', 'photo', 'identifier', 
            'account', 'mrn', 'patient_id'
        ]
        
        columns = [col.lower() for col in data.columns]
        return any(pattern in ' '.join(columns) for pattern in hipaa_patterns)
        
    def _check_rare_condition_targeting(self, query):
        """Check if query specifically targets rare conditions"""
        if 'diagnosis' in query.columns:
            diagnoses = set(query['diagnosis'].astype(str))
            if diagnoses.intersection(self.rare_conditions):
                return True
        return False
        
    def _check_temporal_correlation(self, query):
        """Check for temporal sequence attack patterns"""
        # Check for multiple date fields or visit sequence identifiers
        date_columns = [col for col in query.columns if any(pattern in col.lower() 
                        for pattern in ['date', 'time', 'admission', 'discharge', 'visit'])]
        return len(date_columns) > 1
    
    def _analyze_attack_type(self, query):
        """
        Analyze the specific type of privacy attack.
        
        Args:
            query (pd.DataFrame): The anomalous query
            
        Returns:
            str: The type of attack detected
        """
        # Check for healthcare-specific patterns first
        if self._check_hipaa_identifiers(query):
            return "hipaa_identifier_disclosure"
            
        if self._check_rare_condition_targeting(query):
            return "rare_condition_identification"
            
        if self._check_temporal_correlation(query):
            return "temporal_sequence_attack"
        
        # Check for attribute disclosure patterns
        if self._check_attribute_disclosure(query):
            return "attribute_disclosure"
        
        # Check for linkage attack patterns
        if self._check_linkage_attack(query):
            return "linkage_attack"
        
        # Default to unknown attack type
        return "unknown_attack"
    
    def _check_attribute_disclosure(self, query):
        """Check if the query pattern suggests attribute disclosure attack"""
        # In healthcare, sensitive attributes include diagnosis, treatments, costs
        sensitive_cols = ['diagnosis', 'procedure', 'cost', 'charge', 'medication', 
                          'treatment', 'icd', 'cpt', 'drg', 'los', 'length_of_stay']
        
        query_cols = [col.lower() for col in query.columns]
        
        # If query contains sensitive columns and demographic identifiers, 
        # it might be an attribute disclosure attempt
        has_sensitive = any(sensitive in col for col in query_cols for sensitive in sensitive_cols)
        has_demographics = any(demo in col for col in query_cols 
                             for demo in ['age', 'gender', 'zip', 'location', 'race'])
                             
        return has_sensitive and has_demographics
    
    def _check_linkage_attack(self, query):
        """Check if the query pattern suggests a linkage attack"""
        # In healthcare, linkage attacks often try to combine demographic data
        # with visit patterns or temporal information
        
        query_cols = [col.lower() for col in query.columns]
        
        # Check for demographic identifiers
        has_demographics = any(demo in col for col in query_cols 
                             for demo in ['age', 'gender', 'zip', 'location', 'race'])
                             
        # Check for visit information that could be linked
        has_visit_info = any(visit in col for col in query_cols
                           for visit in ['admission', 'discharge', 'visit', 'encounter'])
                           
        # Check if query has high specificity (very targeted)
        query_specificity = len(query.columns) / max(1, len(query))
        
        return (has_demographics and has_visit_info) or query_specificity > 0.7


class KAnonymityProtector:
    def __init__(self):
        self.k_value = 3  # Increased default K-value
        self.suppression_threshold = 0.1  # Suppress if >10% of data needs suppression
        self.forbidden_identifiers = ['patient_id', 'ssn', 'email', 'phone']

    def set_k(self, k):
        """Update the K-value for anonymization"""
        self.k_value = max(2, k)  # Ensure minimum k=2

    def apply_k_anonymity(self, data, quasi_identifiers, sensitive_attributes):
        anonymized_data = data.copy()
        suppression_mask = pd.Series(False, index=data.index)
        
        # 1. Validate input data types
        if not isinstance(anonymized_data, pd.DataFrame):
            anonymized_data = pd.DataFrame(anonymized_data)
        
        # 2. Clean quasi-identifiers list
        quasi_identifiers = [str(col) for col in quasi_identifiers if col in anonymized_data.columns]
        
        # 3. Enhanced generalization with dtype enforcement
        generalization_strategy = {
            'age': self._generalize_age,
            'zipcode': self._generalize_zip,
            'date': self._generalize_date,
            'icd_code': self._generalize_icd
        }
        
        for col in quasi_identifiers:
            col_lower = col.lower()
            if col_lower in generalization_strategy:
                anonymized_data[col] = generalization_strategy[col_lower](anonymized_data[col])
            else:
                anonymized_data[col] = self._generalize_default(anonymized_data[col])
            
            # Force string type for all quasi-identifiers
            anonymized_data[col] = anonymized_data[col].astype(str)
        
        # 4. Group with dtype consistency
        try:
            grouped = anonymized_data.groupby(quasi_identifiers, observed=True)
            violating_groups = grouped.filter(lambda x: len(x) < self.k_value)
        except Exception as e:
            raise ValueError(f"Grouping failed: {str(e)}")
        
        # 5. Improved suppression logic
        if not violating_groups.empty:
            suppression_threshold = min(self.suppression_threshold, 0.2)  # Max 20% suppression
            suppression_ratio = len(violating_groups) / len(anonymized_data)
            
            if suppression_ratio <= suppression_threshold:
                suppression_mask = anonymized_data.index.isin(violating_groups.index)
                anonymized_data = anonymized_data[~suppression_mask]
            else:
                # Aggressive generalization for high suppression
                for col in quasi_identifiers:
                    if col == 'age':
                        anonymized_data[col] = anonymized_data[col].apply(
                            lambda x: f"{int(x.split('-')[0])//20*20}-{int(x.split('-')[0])//20*20+19}"
                        )
                    elif col == 'zipcode':
                        anonymized_data[col] = anonymized_data[col].str[:1] + '****'
        
        # 6. Final verification with type safety
        try:
            final_grouped = anonymized_data.groupby(quasi_identifiers, observed=True).size()
            final_violations = final_grouped[final_grouped < self.k_value]
            
            if not final_violations.empty:
                valid_indices = anonymized_data.index.difference(final_violations.index)
                anonymized_data = anonymized_data.loc[valid_indices]
                suppression_mask = suppression_mask | ~anonymized_data.index.isin(valid_indices)
        except Exception as e:
            raise RuntimeError(f"Final verification failed: {str(e)}")
        
        # 7. Handle sensitive attributes safely
        for col in sensitive_attributes:
            if col in anonymized_data.columns:
                try:
                    anonymized_data[col] = anonymized_data.groupby(quasi_identifiers, observed=True)[col].transform(
                        lambda x: x.mode()[0] if not x.empty and len(x.mode()) > 0 else '[GENERALIZED]'
                    )
                except:
                    anonymized_data[col] = '[GENERALIZED]'
        
        # 8. Ensure proper return types
        return (
            anonymized_data.astype({col: str for col in quasi_identifiers}),
            int(suppression_mask.sum())
        )

    def check_risk(self, data, quasi_identifiers):
        """
        Calculate privacy risk metrics for healthcare data
        Returns dictionary with risk assessment results
        """
        try:
            # Ensure quasi-identifiers are treated as strings
            data = data.astype({col: str for col in quasi_identifiers})

            # Group with explicit dtype consistency
            grouped = data.groupby(quasi_identifiers, observed=True).size()
            violating_groups = grouped[grouped < self.k_value]
            
            total_records = len(data)
            records_at_risk = violating_groups.sum()
            is_anonymous = violating_groups.empty
            
            # Calculate attack probability based on the risk percentage and k-value
            risk_percentage = (records_at_risk / total_records) * 100 if total_records > 0 else 0.0
            
            # New: Calculate attack probability
            attack_probability = 0.0
            if total_records > 0 and not is_anonymous:
                # Base formula: higher risk % and lower k-value increase attack probability
                base_probability = risk_percentage / 100 
                k_factor = 1 / (0.5 * self.k_value) if self.k_value > 0 else 1
                attack_probability = min(base_probability * (1 + k_factor) * 100, 100.0)
            
            # Calculate effective K (minimum group size)
            effective_k = grouped.min() if not grouped.empty else self.k_value

            return {
                "k_value": int(self.k_value),
                "effective_k": int(effective_k),
                "total_records": int(total_records),
                "records_at_risk": int(records_at_risk),
                "risk_percentage": float(risk_percentage),
                "attack_probability": float(attack_probability),  # Added attack probability
                "is_k_anonymous": bool(is_anonymous),
                "violating_groups": int(len(violating_groups))
            }
        except Exception as e:
            return {"error": str(e)}

    # Generalization methods remain the same
    def _generalize_age(self, series): return series.apply(lambda x: f"{(x//10)*10}-{(x//10)*10+9}")
    def _generalize_zip(self, series): return series.astype(str).str[:2] + '***'
    def _generalize_icd(self, series): return series.astype(str).str[:3] + '.*'
    def _generalize_date(self, series): return pd.to_datetime(series).dt.year.astype(str)
    def _generalize_default(self, series): return series.astype(str).str[:2] + '***' if series.dtype == 'object' else series

def get_healthcare_attack_explanation(attack_type):
    """Get healthcare-specific explanation for attack types"""
    explanations = {
        "hipaa_identifier_disclosure": 
            "This query contains direct HIPAA identifiers that could lead to patient re-identification, which violates HIPAA regulations.",
        
        "rare_condition_identification": 
            "This query targets patients with rare medical conditions, making them easier to identify even in anonymized data.",
        
        "temporal_sequence_attack": 
            "This query analyzes temporal sequences of patient visits or procedures, which can create unique patterns that enable re-identification.",
        
        "attribute_disclosure": 
            "This query attempts to reveal sensitive medical attributes by combining them with demographic information.",
        
        "linkage_attack": 
            "This query could be used to link hospital records with external datasets to re-identify patients.",
        
        "unknown_attack": 
            "Suspicious activity detected that doesn't match known attack patterns but may still pose a privacy risk."
    }
    
    return explanations.get(attack_type, "Potential privacy violation detected.")