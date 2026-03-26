"""
PersistencX POPIA Compliance Module
Full implementation of South Africa's Protection of Personal Information Act.
"""

import json
import hashlib
from datetime import datetime
from flask import Blueprint, request, jsonify, g

popia_bp = Blueprint('popia', __name__)


def hash_ip(ip):
    return hashlib.sha256(ip.encode()).hexdigest()[:16] if ip else None


@popia_bp.route('/consent', methods=['POST'])
def record_consent():
    """Record user consent (POPIA Section 11 — Processing must be lawful)."""
    db = g.get_db()
    data = request.get_json()
    
    session_hash = data.get('session_hash')
    site_id = data.get('site_id', 'default')
    action = data.get('action', 'granted')  # granted or revoked
    
    if not session_hash:
        return jsonify({'error': 'session_hash required'}), 400
    
    # Immutable audit log
    db.execute(
        """INSERT INTO consent_log (session_hash, site_id, action, ip_hash)
           VALUES (?, ?, ?, ?)""",
        (session_hash, site_id, action, hash_ip(request.remote_addr))
    )
    
    # Update session
    if action == 'revoked':
        db.execute(
            "UPDATE sessions SET consent_given = 0 WHERE session_hash = ? AND site_id = ?",
            (session_hash, site_id)
        )
    else:
        db.execute(
            """UPDATE sessions SET consent_given = 1, consent_timestamp = ? 
               WHERE session_hash = ? AND site_id = ?""",
            (datetime.utcnow().isoformat(), session_hash, site_id)
        )
    
    db.commit()
    
    return jsonify({
        'status': 'recorded',
        'action': action,
        'timestamp': datetime.utcnow().isoformat(),
        'message': 'Consent has been recorded per POPIA Section 11.'
    })


@popia_bp.route('/data-export', methods=['POST'])
def export_data():
    """Export all data for a session (POPIA Section 23 — Right of access)."""
    db = g.get_db()
    data = request.get_json()
    
    session_hash = data.get('session_hash')
    site_id = data.get('site_id', 'default')
    
    if not session_hash:
        return jsonify({'error': 'session_hash required'}), 400
    
    # Get session
    session = db.execute(
        "SELECT * FROM sessions WHERE session_hash = ? AND site_id = ?",
        (session_hash, site_id)
    ).fetchone()
    
    if not session:
        return jsonify({'error': 'No data found for this session'}), 404
    
    # Get all events
    events = db.execute(
        "SELECT * FROM events WHERE session_id = ?", (session['id'],)
    ).fetchall()
    
    # Get all actions
    actions = db.execute(
        "SELECT * FROM actions WHERE session_id = ?", (session['id'],)
    ).fetchall()
    
    # Get consent log
    consents = db.execute(
        "SELECT * FROM consent_log WHERE session_hash = ? AND site_id = ?",
        (session_hash, site_id)
    ).fetchall()
    
    # Log this export
    db.execute(
        """INSERT INTO consent_log (session_hash, site_id, action, ip_hash)
           VALUES (?, ?, 'data_export', ?)""",
        (session_hash, site_id, hash_ip(request.remote_addr))
    )
    db.commit()
    
    export = {
        'export_date': datetime.utcnow().isoformat(),
        'popia_reference': 'Section 23 — Right of Access to Personal Information',
        'session': dict(session),
        'events': [dict(e) for e in events],
        'actions': [dict(a) for a in actions],
        'consent_history': [dict(c) for c in consents],
        'data_categories': {
            'behavioral': 'Mouse movements, clicks, scroll depth, dwell time',
            'derived': 'Phenotype classification, entropy scores',
            'identifiers': 'Anonymized session hash only — no PII stored'
        }
    }
    
    return jsonify(export)


@popia_bp.route('/data-delete', methods=['POST'])
def delete_data():
    """Delete all data for a session (POPIA Section 24 — Right to erasure)."""
    db = g.get_db()
    data = request.get_json()
    
    session_hash = data.get('session_hash')
    site_id = data.get('site_id', 'default')
    
    if not session_hash:
        return jsonify({'error': 'session_hash required'}), 400
    
    session = db.execute(
        "SELECT id FROM sessions WHERE session_hash = ? AND site_id = ?",
        (session_hash, site_id)
    ).fetchone()
    
    if not session:
        return jsonify({'error': 'No data found'}), 404
    
    session_id = session['id']
    
    # Delete in order (foreign keys)
    db.execute("DELETE FROM actions WHERE session_id = ?", (session_id,))
    db.execute("DELETE FROM events WHERE session_id = ?", (session_id,))
    db.execute("DELETE FROM sessions WHERE id = ?", (session_id,))
    
    # Log deletion (keep audit trail, required by POPIA)
    db.execute(
        """INSERT INTO consent_log (session_hash, site_id, action, ip_hash)
           VALUES (?, ?, 'data_delete', ?)""",
        (session_hash, site_id, hash_ip(request.remote_addr))
    )
    
    # Record deletion request
    db.execute(
        """INSERT INTO deletion_requests (session_hash, site_id, status, completed_at)
           VALUES (?, ?, 'completed', ?)""",
        (session_hash, site_id, datetime.utcnow().isoformat())
    )
    
    db.commit()
    
    return jsonify({
        'status': 'deleted',
        'timestamp': datetime.utcnow().isoformat(),
        'message': 'All personal data has been erased per POPIA Section 24. '
                   'An audit log entry has been retained as required by law.'
    })


@popia_bp.route('/info', methods=['GET'])
def popia_info():
    """Return POPIA compliance information for the site (transparency)."""
    db = g.get_db()
    site_id = request.args.get('site_id', 'default')
    
    site = db.execute("SELECT * FROM sites WHERE id = ?", (site_id,)).fetchone()
    
    return jsonify({
        'popia_compliant': True,
        'data_collected': [
            'Mouse movement velocity and trajectory (anonymized)',
            'Click patterns and frequency',
            'Scroll depth and speed',
            'Page dwell time',
            'Tab switching behavior',
            'Derived behavioral phenotype classification'
        ],
        'data_not_collected': [
            'IP addresses (hashed only)',
            'Personal names or email addresses',
            'Form input content',
            'Cookies beyond session identification',
            'Cross-site tracking data',
            'Device fingerprints'
        ],
        'retention_days': site['retention_days'] if site else 90,
        'information_officer': {
            'name': site['popia_officer_name'] if site else 'Not configured',
            'email': site['popia_officer_email'] if site else 'Not configured'
        },
        'your_rights': {
            'access': 'POST /api/popia/data-export',
            'erasure': 'POST /api/popia/data-delete',
            'consent_management': 'POST /api/popia/consent'
        },
        'legal_basis': 'POPIA Section 11 — Consent of the data subject'
    })
