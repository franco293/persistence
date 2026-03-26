"""
PersistencX ML Retrain — Self-Improving Pipeline
Retrains the phenotype classifier nightly on accumulated behavioral data.
"""

import os
import pickle
import json
import numpy as np
from datetime import datetime

try:
    from sklearn.ensemble import RandomForestClassifier
    from sklearn.preprocessing import StandardScaler
    from sklearn.model_selection import cross_val_score
    from sklearn.metrics import classification_report, f1_score
    HAS_SKLEARN = True
except ImportError:
    HAS_SKLEARN = False

from ml.classifier import PHENOTYPES


PHENOTYPE_TO_INT = {name: i for i, name in enumerate(PHENOTYPES)}
MIN_SAMPLES = 50  # Minimum samples before training a model


def retrain_model(db, model_path):
    """
    Retrain the phenotype classifier on all accumulated session data.
    This is the self-improving loop: more data → better predictions.
    """
    if not HAS_SKLEARN:
        print("[ML] scikit-learn not installed, skipping retrain")
        return False
    
    # Fetch labeled sessions (those with phenotype assignments and enough events)
    rows = db.execute("""
        SELECT 
            entropy_avg, velocity_avg, dwell_total, 
            scroll_depth_max, rage_clicks, dead_clicks,
            phenotype
        FROM sessions 
        WHERE phenotype != 'unknown' 
        AND phenotype IS NOT NULL
        AND entropy_avg IS NOT NULL
    """).fetchall()
    
    if len(rows) < MIN_SAMPLES:
        print(f"[ML] Only {len(rows)} samples, need {MIN_SAMPLES}. Skipping retrain.")
        return False
    
    # Prepare data
    X = []
    y = []
    
    for row in rows:
        features = [
            row['entropy_avg'] or 0,
            row['velocity_avg'] or 0,
            row['dwell_total'] or 0,
            row['scroll_depth_max'] or 0,
            row['rage_clicks'] or 0,
            row['dead_clicks'] or 0
        ]
        label = PHENOTYPE_TO_INT.get(row['phenotype'])
        if label is not None:
            X.append(features)
            y.append(label)
    
    X = np.array(X)
    y = np.array(y)
    
    print(f"[ML] Training on {len(X)} samples across {len(set(y))} phenotypes")
    
    # Scale features
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    # Train Random Forest
    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=10,
        min_samples_split=5,
        min_samples_leaf=2,
        class_weight='balanced',  # Handle imbalanced phenotypes
        random_state=42,
        n_jobs=-1
    )
    
    # Cross-validation
    cv_scores = cross_val_score(model, X_scaled, y, cv=min(5, len(set(y))), scoring='f1_weighted')
    
    # Train final model on all data
    model.fit(X_scaled, y)
    
    # Compute metrics
    y_pred = model.predict(X_scaled)
    accuracy = float(np.mean(y == y_pred))
    f1 = float(f1_score(y, y_pred, average='weighted'))
    
    # Feature importance
    feature_names = ['entropy', 'velocity', 'dwell', 'scroll_depth', 'rage_clicks', 'dead_clicks']
    importance = dict(zip(feature_names, model.feature_importances_.tolist()))
    
    # Save model
    os.makedirs(os.path.dirname(model_path), exist_ok=True)
    model_data = {
        'model': model,
        'scaler': scaler,
        'version': datetime.utcnow().strftime('%Y%m%d_%H%M%S'),
        'accuracy': accuracy,
        'f1_score': f1,
        'cv_scores': cv_scores.tolist(),
        'sample_count': len(X),
        'feature_importance': importance,
        'trained_at': datetime.utcnow().isoformat()
    }
    
    with open(model_path, 'wb') as f:
        pickle.dump(model_data, f)
    
    # Log to database
    version = model_data['version']
    db.execute(
        """INSERT INTO models (version, accuracy, f1_score, sample_count, feature_importance)
           VALUES (?, ?, ?, ?, ?)""",
        (version, accuracy, f1, len(X), json.dumps(importance))
    )
    db.commit()
    
    print(f"[ML] Model v{version} trained. Accuracy: {accuracy:.3f}, F1: {f1:.3f}")
    print(f"[ML] Feature importance: {importance}")
    
    return True
