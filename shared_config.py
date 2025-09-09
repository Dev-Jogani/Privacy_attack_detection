# Backend shared_config.py
ATTACK_TYPE_MAPPING = {
    'hipaa_identifier_disclosure': 'attribute_disclosure',
    'rare_condition_identification': 'attribute_disclosure', 
    'temporal_sequence_attack': 'linkage_attack'
}

API_SCHEMA_VERSION = '1.2.0'