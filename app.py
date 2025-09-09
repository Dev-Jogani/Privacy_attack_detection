from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import json
from privacy_attack_detector import PrivacyAttackDetector, KAnonymityProtector, get_healthcare_attack_explanation

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Initialize detector and protector
detector = PrivacyAttackDetector()
protector = KAnonymityProtector()

# Initial training with healthcare-specific sample data
sample_data = pd.DataFrame({
    'personal_id_count': [0, 1, 2, 2, 3, 4],
    'demo_id_count': [2, 3, 3, 4, 4, 5],
    'med_concept_count': [1, 2, 3, 3, 4, 5],
    'has_rare_conditions': [0, 0, 0, 1, 1, 1],
    'temporal_count': [0, 1, 1, 2, 2, 3],
    'query_specificity': [0.1, 0.2, 0.3, 0.4, 0.5, 0.6],
    'column_count': [3, 5, 7, 8, 10, 12],
    'row_count': [100, 50, 20, 10, 5, 1]
})
detector.fit(sample_data)

@app.route('/api/detect', methods=['POST'])
def detect_attacks():
    """API endpoint for detecting privacy attacks"""
    try:
        request_data = request.get_json()
        data = pd.DataFrame(request_data.get('data', []))
        
        # Detect attacks
        results = detector.detect_attacks(data)
        
        # Add healthcare-specific explanations
        for result in results:
            if result["is_attack"]:
                result["explanation"] = get_healthcare_attack_explanation(result["attack_type"])
        
        return jsonify({
            "status": "success",
            "results": results
        })
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        })

@app.route('/api/anonymize', methods=['POST'])
def apply_anonymity():
    try:
        request_data = request.get_json()
        data = pd.DataFrame(request_data.get('data', []))
        k_value = request_data.get('k_value', 3)
        quasi_identifiers = request_data.get('quasi_identifiers', [])
        sensitive_attributes = request_data.get('sensitive_attributes', [])

        protector.set_k(k_value)
        
        anonymized_data, suppressed_count = protector.apply_k_anonymity(
            data, 
            quasi_identifiers,
            sensitive_attributes
        )

        original_risk = protector.check_risk(data, quasi_identifiers)
        new_risk = protector.check_risk(anonymized_data, quasi_identifiers)

        return jsonify({
            "status": "success",
            "anonymized_data": anonymized_data.to_dict(orient='records'),
            "original_risk": {
                "risk_percentage": float(original_risk["risk_percentage"]),
                "records_at_risk": int(original_risk["records_at_risk"]),
                "total_records": int(original_risk["total_records"]),
                "is_k_anonymous": bool(original_risk["is_k_anonymous"]),
                "attack_probability": float(original_risk.get("attack_probability", 0.0)),
                "effective_k": int(original_risk.get("effective_k", k_value))
            },
            "new_risk": {
                "risk_percentage": float(new_risk["risk_percentage"]),
                "records_at_risk": int(new_risk["records_at_risk"]),
                "total_records": int(new_risk["total_records"]),
                "is_k_anonymous": bool(new_risk["is_k_anonymous"]),
                "attack_probability": float(new_risk.get("attack_probability", 0.0)),
                "effective_k": int(new_risk.get("effective_k", k_value))
            },
            "suppressed_records": int(suppressed_count)
        })
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        })
    
@app.route('/api/assess-risk', methods=['POST'])
def assess_risk():
    """API endpoint for assessing privacy risk with different k values"""
    try:
        request_data = request.get_json()
        data = pd.DataFrame(request_data.get('data', []))
        k_value = request_data.get('k_value', 5)  # Default to 5 for healthcare data
        quasi_identifiers = request_data.get('quasi_identifiers', [])
        
        if not quasi_identifiers:
            # If no quasi-identifiers specified, use all columns except sensitive attributes
            sensitive_attrs = request_data.get('sensitive_attributes', [])
            quasi_identifiers = [col for col in data.columns if col not in sensitive_attrs]
        
        # Set the k value
        protector.set_k(k_value)
        
        # Calculate risk
        risk_assessment = protector.check_risk(data, quasi_identifiers)
        
        return jsonify({
            "status": "success",
            "risk_assessment": risk_assessment
        })
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        })

@app.route('/api/train', methods=['POST'])
def train_model():
    """API endpoint for training the attack detection model"""
    try:
        request_data = request.get_json()
        data = pd.DataFrame(request_data.get('data', []))
        
        # Train the model
        detector.fit(data)
        
        return jsonify({
            "status": "success",
            "message": "Model trained successfully"
        })
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        })

if __name__ == '__main__':
    app.run(debug=True, port=5000)