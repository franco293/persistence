"""
PersistencX ML Classifier — Phenotype Prediction Engine
Uses scikit-learn Random Forest. Self-improving: retrains on new data nightly.
"""

import os
import pickle
import numpy as np

MODEL_PATH = os.path.join(os.path.dirname(__file__), 'model.pkl')

# Phenotype labels
PHENOTYPES = [
    'the_scholar',        # High dwell, deep scroll, low entropy
    'the_furious',        # Rage clicks, high entropy, fast velocity
    'the_window_shopper', # Fast scan, low dwell, low scroll
    'the_lost',           # Dead clicks, medium entropy, confused
    'the_converter',      # Deep scroll, focused, low entropy
    'the_explorer'        # Medium everything, curious browsing
]


def predict_phenotype(entropy, velocity, dwell, scroll_depth, rage_clicks, dead_clicks):
    """
    Predict user phenotype from behavioral features.
    Returns (phenotype_name, confidence_score).
    """
    if not os.path.exists(MODEL_PATH):
        # No trained model yet — use rule-based fallback
        return _rule_fallback(entropy, velocity, dwell, scroll_depth, rage_clicks, dead_clicks)
    
    try:
        with open(MODEL_PATH, 'rb') as f:
            model_data = pickle.load(f)
        
        model = model_data['model']
        scaler = model_data['scaler']
        
        features = np.array([[entropy, velocity, dwell, scroll_depth, rage_clicks, dead_clicks]])
        features_scaled = scaler.transform(features)
        
        prediction = model.predict(features_scaled)[0]
        probabilities = model.predict_proba(features_scaled)[0]
        confidence = float(max(probabilities))
        
        return PHENOTYPES[prediction], confidence
        
    except Exception as e:
        print(f"[ML] Prediction error: {e}, falling back to rules")
        return _rule_fallback(entropy, velocity, dwell, scroll_depth, rage_clicks, dead_clicks)


def _rule_fallback(entropy, velocity, dwell, scroll_depth, rage_clicks, dead_clicks):
    """Rule-based classification for cold start."""
    scores = {
        'the_furious': 0,
        'the_scholar': 0,
        'the_window_shopper': 0,
        'the_lost': 0,
        'the_converter': 0,
        'the_explorer': 0
    }
    
    # The Furious: high entropy + rage clicks + high velocity
    if rage_clicks >= 3:
        scores['the_furious'] += 3
    if entropy > 0.7:
        scores['the_furious'] += 2
    if velocity > 500:
        scores['the_furious'] += 1
    
    # The Scholar: high dwell + deep scroll + low entropy
    if dwell > 30:
        scores['the_scholar'] += 2
    if scroll_depth > 0.7:
        scores['the_scholar'] += 2
    if entropy < 0.4:
        scores['the_scholar'] += 1
    
    # The Window Shopper: fast velocity + low dwell + shallow scroll
    if velocity > 300 and dwell < 10:
        scores['the_window_shopper'] += 3
    if scroll_depth < 0.3:
        scores['the_window_shopper'] += 1
    
    # The Lost: dead clicks + medium-high entropy
    if dead_clicks >= 2:
        scores['the_lost'] += 3
    if 0.4 < entropy < 0.7:
        scores['the_lost'] += 1
    
    # The Converter: focused behavior
    if scroll_depth > 0.8 and entropy < 0.3:
        scores['the_converter'] += 3
    if 10 < dwell < 30:
        scores['the_converter'] += 1
    
    # The Explorer gets base score
    scores['the_explorer'] = 1
    
    best = max(scores, key=scores.get)
    total = sum(scores.values()) or 1
    confidence = scores[best] / total
    
    return best, round(confidence, 2)
