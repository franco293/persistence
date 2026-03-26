"""
PersistencX Backend — Flask API Server
The nervous system's spinal cord: receives signals, routes them, triggers responses.
"""

import os
import json
import hashlib
import sqlite3
from datetime import datetime, timedelta
from flask import Flask, request, jsonify, send_from_directory, g
from flask_cors import CORS
from apscheduler.schedulers.background import BackgroundScheduler

from api.routes import api_bp
from api.popia import popia_bp
from ml.retrain import retrain_model
from db.models import init_db

app = Flask(__name__, static_folder='static')
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Configuration
app.config['DATABASE'] = os.path.join(os.path.dirname(__file__), 'db', 'persistencx.db')
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'change-me-in-production')
app.config['POPIA_RETENTION_DAYS'] = int(os.environ.get('POPIA_RETENTION_DAYS', '90'))
app.config['MODEL_PATH'] = os.path.join(os.path.dirname(__file__), 'ml', 'model.pkl')

# Register blueprints
app.register_blueprint(api_bp, url_prefix='/api')
app.register_blueprint(popia_bp, url_prefix='/api/popia')


def get_db():
    """Get database connection for current request."""
    if 'db' not in g:
        g.db = sqlite3.connect(app.config['DATABASE'])
        g.db.row_factory = sqlite3.Row
        g.db.execute("PRAGMA journal_mode=WAL")
        g.db.execute("PRAGMA foreign_keys=ON")
    return g.db


@app.teardown_appcontext
def close_db(exception):
    db = g.pop('db', None)
    if db is not None:
        db.close()


@app.before_request
def before_request():
    g.get_db = get_db


# ─── POPIA Consent Middleware ───
@app.before_request
def check_consent():
    """Block tracking data ingestion without consent."""
    if request.path.startswith('/api/events') and request.method == 'POST':
        consent = request.headers.get('X-PersistencX-Consent', 'false')
        if consent.lower() != 'true':
            return jsonify({
                'error': 'POPIA_CONSENT_REQUIRED',
                'message': 'User consent is required before tracking. '
                           'Set X-PersistencX-Consent: true header after obtaining consent.'
            }), 403


# ─── Serve Tracking Script ───
@app.route('/static/teleos.js')
def serve_tracking_script():
    """Serve the Teleos tracking script."""
    return send_from_directory(
        os.path.join(os.path.dirname(__file__), '..', 'tracking'),
        'teleos.js',
        mimetype='application/javascript'
    )


# ─── Health Check ───
@app.route('/api/health')
def health():
    return jsonify({
        'status': 'alive',
        'nervous_system': 'active',
        'timestamp': datetime.utcnow().isoformat(),
        'version': '1.0.0-prometheus'
    })


# ─── POPIA Auto-Purge Scheduler ───
def purge_expired_data():
    """Auto-delete data older than retention period (POPIA compliance)."""
    with app.app_context():
        db = sqlite3.connect(app.config['DATABASE'])
        cutoff = datetime.utcnow() - timedelta(days=app.config['POPIA_RETENTION_DAYS'])
        db.execute("DELETE FROM events WHERE created_at < ?", (cutoff.isoformat(),))
        db.execute("DELETE FROM sessions WHERE created_at < ?", (cutoff.isoformat(),))
        db.commit()
        db.close()
        print(f"[POPIA] Purged data older than {cutoff.isoformat()}")


def retrain_scheduled():
    """Nightly model retrain."""
    with app.app_context():
        db = sqlite3.connect(app.config['DATABASE'])
        retrain_model(db, app.config['MODEL_PATH'])
        db.close()
        print("[ML] Model retrained successfully")


# Schedule jobs
scheduler = BackgroundScheduler()
scheduler.add_job(purge_expired_data, 'cron', hour=2, minute=0)   # 2 AM daily
scheduler.add_job(retrain_scheduled, 'cron', hour=3, minute=0)     # 3 AM daily
scheduler.start()


# ─── Initialize ───
with app.app_context():
    init_db(app.config['DATABASE'])


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
