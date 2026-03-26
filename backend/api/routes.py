"""
PersistencX API Routes — The nervous system's synapses.
Handles event ingestion, session management, dashboard data, and chameleon actions.
"""

import json
import hashlib
import uuid
from datetime import datetime, timedelta
from flask import Blueprint, request, jsonify, g, current_app

api_bp = Blueprint('api', __name__)


def hash_value(value):
    """Anonymize any value with SHA-256."""
    return hashlib.sha256(str(value).encode()).hexdigest()[:16]


# ─── Event Ingestion ───

@api_bp.route('/events', methods=['POST'])
def ingest_events():
    """Receive behavioral events from the Teleos tracking script."""
    db = g.get_db()
    data = request.get_json()
    
    if not data or 'events' not in data:
        return jsonify({'error': 'No events provided'}), 400
    
    site_id = data.get('site_id', 'default')
    session_hash = data.get('session_hash', hash_value(str(uuid.uuid4())))
    
    # Ensure session exists
    existing = db.execute(
        "SELECT id FROM sessions WHERE session_hash = ? AND site_id = ?",
        (session_hash, site_id)
    ).fetchone()
    
    if not existing:
        session_id = str(uuid.uuid4())
        db.execute(
            """INSERT INTO sessions (id, site_id, session_hash, consent_given, consent_timestamp)
               VALUES (?, ?, ?, 1, ?)""",
            (session_id, site_id, session_hash, datetime.utcnow().isoformat())
        )
    else:
        session_id = existing['id']
    
    # Insert events
    event_count = 0
    for event in data['events']:
        db.execute(
            """INSERT INTO events (session_id, site_id, event_type, page_url_hash,
               x, y, velocity, acceleration, entropy, dwell_time, scroll_depth, metadata)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                session_id, site_id, event.get('type', 'unknown'),
                hash_value(event.get('url', '')),
                event.get('x'), event.get('y'),
                event.get('velocity'), event.get('acceleration'),
                event.get('entropy'), event.get('dwell_time'),
                event.get('scroll_depth'),
                json.dumps(event.get('metadata', {}))
            )
        )
        event_count += 1
    
    # Update session aggregates
    _update_session_aggregates(db, session_id)
    
    # Classify phenotype
    phenotype, confidence = _classify_session(db, session_id)
    
    db.commit()
    
    return jsonify({
        'status': 'ok',
        'session_id': session_id,
        'events_received': event_count,
        'phenotype': phenotype,
        'confidence': confidence
    })


def _update_session_aggregates(db, session_id):
    """Update session-level aggregate metrics."""
    stats = db.execute("""
        SELECT 
            AVG(entropy) as entropy_avg,
            AVG(velocity) as velocity_avg,
            SUM(dwell_time) as dwell_total,
            MAX(scroll_depth) as scroll_depth_max,
            COUNT(DISTINCT page_url_hash) as page_count,
            SUM(CASE WHEN event_type = 'rage_click' THEN 1 ELSE 0 END) as rage_clicks,
            SUM(CASE WHEN event_type = 'dead_click' THEN 1 ELSE 0 END) as dead_clicks
        FROM events WHERE session_id = ?
    """, (session_id,)).fetchone()
    
    if stats:
        db.execute("""
            UPDATE sessions SET 
                entropy_avg = COALESCE(?, 0),
                velocity_avg = COALESCE(?, 0),
                dwell_total = COALESCE(?, 0),
                scroll_depth_max = COALESCE(?, 0),
                page_count = COALESCE(?, 0),
                rage_clicks = COALESCE(?, 0),
                dead_clicks = COALESCE(?, 0),
                updated_at = ?
            WHERE id = ?
        """, (
            stats['entropy_avg'], stats['velocity_avg'],
            stats['dwell_total'], stats['scroll_depth_max'],
            stats['page_count'], stats['rage_clicks'], stats['dead_clicks'],
            datetime.utcnow().isoformat(), session_id
        ))


def _classify_session(db, session_id):
    """Classify session into a phenotype using rule-based + ML hybrid."""
    session = db.execute("SELECT * FROM sessions WHERE id = ?", (session_id,)).fetchone()
    if not session:
        return 'unknown', 0.0
    
    entropy = session['entropy_avg'] or 0
    velocity = session['velocity_avg'] or 0
    dwell = session['dwell_total'] or 0
    rage = session['rage_clicks'] or 0
    dead = session['dead_clicks'] or 0
    scroll = session['scroll_depth_max'] or 0
    
    # Try ML model first
    try:
        from ml.classifier import predict_phenotype
        phenotype, confidence = predict_phenotype(
            entropy, velocity, dwell, scroll, rage, dead
        )
    except Exception:
        # Fallback to rule-based classification
        phenotype, confidence = _rule_based_classify(
            entropy, velocity, dwell, scroll, rage, dead
        )
    
    db.execute(
        "UPDATE sessions SET phenotype = ?, phenotype_confidence = ? WHERE id = ?",
        (phenotype, confidence, session_id)
    )
    
    return phenotype, confidence


def _rule_based_classify(entropy, velocity, dwell, scroll, rage, dead):
    """Rule-based fallback classifier (cold-start before ML has enough data)."""
    if rage >= 3 or (entropy > 0.7 and velocity > 500):
        return 'the_furious', 0.75
    if dwell > 30 and scroll > 0.7 and entropy < 0.4:
        return 'the_scholar', 0.80
    if velocity > 300 and dwell < 5 and scroll < 0.3:
        return 'the_window_shopper', 0.70
    if dead >= 2 and entropy > 0.5:
        return 'the_lost', 0.65
    if scroll > 0.8 and entropy < 0.3:
        return 'the_converter', 0.60
    return 'the_explorer', 0.50


# ─── Dashboard Data Endpoints ───

@api_bp.route('/dashboard/overview', methods=['GET'])
def dashboard_overview():
    """Get overview stats for the ZenithDeck dashboard."""
    db = g.get_db()
    site_id = request.args.get('site_id', 'default')
    hours = int(request.args.get('hours', 24))
    
    since = (datetime.utcnow() - timedelta(hours=hours)).isoformat()
    
    stats = db.execute("""
        SELECT 
            COUNT(*) as total_sessions,
            AVG(entropy_avg) as avg_entropy,
            AVG(velocity_avg) as avg_velocity,
            AVG(dwell_total) as avg_dwell,
            AVG(scroll_depth_max) as avg_scroll,
            SUM(rage_clicks) as total_rage_clicks,
            SUM(dead_clicks) as total_dead_clicks
        FROM sessions 
        WHERE site_id = ? AND created_at > ?
    """, (site_id, since)).fetchone()
    
    phenotypes = db.execute("""
        SELECT phenotype, COUNT(*) as count,
               AVG(phenotype_confidence) as avg_confidence
        FROM sessions 
        WHERE site_id = ? AND created_at > ?
        GROUP BY phenotype
    """, (site_id, since)).fetchall()
    
    events_timeline = db.execute("""
        SELECT 
            strftime('%H', created_at) as hour,
            COUNT(*) as count,
            AVG(entropy) as avg_entropy,
            AVG(velocity) as avg_velocity
        FROM events 
        WHERE site_id = ? AND created_at > ?
        GROUP BY strftime('%H', created_at)
        ORDER BY hour
    """, (site_id, since)).fetchall()
    
    return jsonify({
        'stats': dict(stats) if stats else {},
        'phenotypes': [dict(p) for p in phenotypes],
        'timeline': [dict(e) for e in events_timeline]
    })


@api_bp.route('/dashboard/sessions', methods=['GET'])
def dashboard_sessions():
    """Get paginated session list."""
    db = g.get_db()
    site_id = request.args.get('site_id', 'default')
    page = int(request.args.get('page', 1))
    per_page = int(request.args.get('per_page', 20))
    phenotype_filter = request.args.get('phenotype')
    
    offset = (page - 1) * per_page
    
    query = "SELECT * FROM sessions WHERE site_id = ?"
    params = [site_id]
    
    if phenotype_filter:
        query += " AND phenotype = ?"
        params.append(phenotype_filter)
    
    query += " ORDER BY created_at DESC LIMIT ? OFFSET ?"
    params.extend([per_page, offset])
    
    sessions = db.execute(query, params).fetchall()
    
    total = db.execute(
        "SELECT COUNT(*) as c FROM sessions WHERE site_id = ?", (site_id,)
    ).fetchone()['c']
    
    return jsonify({
        'sessions': [dict(s) for s in sessions],
        'total': total,
        'page': page,
        'pages': (total + per_page - 1) // per_page
    })


@api_bp.route('/dashboard/session/<session_id>/events', methods=['GET'])
def session_events(session_id):
    """Get all events for a specific session (journey replay)."""
    db = g.get_db()
    
    events = db.execute("""
        SELECT * FROM events 
        WHERE session_id = ? 
        ORDER BY created_at ASC
    """, (session_id,)).fetchall()
    
    session = db.execute(
        "SELECT * FROM sessions WHERE id = ?", (session_id,)
    ).fetchone()
    
    return jsonify({
        'session': dict(session) if session else None,
        'events': [dict(e) for e in events],
        'event_count': len(events)
    })


@api_bp.route('/dashboard/entropy-waveform', methods=['GET'])
def entropy_waveform():
    """Get entropy waveform data for real-time visualization."""
    db = g.get_db()
    site_id = request.args.get('site_id', 'default')
    minutes = int(request.args.get('minutes', 60))
    
    since = (datetime.utcnow() - timedelta(minutes=minutes)).isoformat()
    
    waveform = db.execute("""
        SELECT 
            created_at as timestamp,
            entropy,
            velocity,
            event_type
        FROM events 
        WHERE site_id = ? AND created_at > ? AND entropy IS NOT NULL
        ORDER BY created_at ASC
        LIMIT 500
    """, (site_id, since)).fetchall()
    
    return jsonify({'waveform': [dict(w) for w in waveform]})


# ─── Chameleon Engine API ───

@api_bp.route('/chameleon/evaluate', methods=['POST'])
def chameleon_evaluate():
    """Evaluate what content to show based on current session phenotype."""
    db = g.get_db()
    data = request.get_json()
    
    session_hash = data.get('session_hash')
    site_id = data.get('site_id', 'default')
    
    session = db.execute(
        "SELECT * FROM sessions WHERE session_hash = ? AND site_id = ?",
        (session_hash, site_id)
    ).fetchone()
    
    if not session:
        return jsonify({'actions': [], 'phenotype': 'unknown'})
    
    phenotype = session['phenotype']
    
    # Find matching arrays for this phenotype
    arrays = db.execute("""
        SELECT * FROM arrays 
        WHERE site_id = ? AND phenotype_target = ? AND active = 1
        ORDER BY priority DESC
    """, (site_id, phenotype)).fetchall()
    
    actions = []
    for arr in arrays:
        action = {
            'id': arr['id'],
            'selector': arr['slot_selector'],
            'content': arr['content_html'],
            'type': arr['content_type']
        }
        actions.append(action)
        
        # Log the action
        db.execute(
            """INSERT INTO actions (session_id, site_id, trigger_type, action_type, phenotype, config)
               VALUES (?, ?, 'phenotype_match', 'content_swap', ?, ?)""",
            (session['id'], site_id, phenotype, json.dumps(action))
        )
    
    db.commit()
    
    return jsonify({
        'phenotype': phenotype,
        'confidence': session['phenotype_confidence'],
        'actions': actions
    })


# ─── Arrays Management ───

@api_bp.route('/arrays', methods=['GET'])
def list_arrays():
    db = g.get_db()
    site_id = request.args.get('site_id', 'default')
    arrays = db.execute(
        "SELECT * FROM arrays WHERE site_id = ? ORDER BY priority DESC", (site_id,)
    ).fetchall()
    return jsonify({'arrays': [dict(a) for a in arrays]})


@api_bp.route('/arrays', methods=['POST'])
def create_array():
    db = g.get_db()
    data = request.get_json()
    array_id = str(uuid.uuid4())
    
    db.execute(
        """INSERT INTO arrays (id, site_id, name, slot_selector, phenotype_target, 
           content_html, content_type, priority)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            array_id, data.get('site_id', 'default'),
            data['name'], data['slot_selector'],
            data['phenotype_target'], data.get('content_html', ''),
            data.get('content_type', 'html'), data.get('priority', 0)
        )
    )
    db.commit()
    
    return jsonify({'id': array_id, 'status': 'created'}), 201


# ─── ML Model Info ───

@api_bp.route('/model/info', methods=['GET'])
def model_info():
    db = g.get_db()
    latest = db.execute(
        "SELECT * FROM models ORDER BY created_at DESC LIMIT 1"
    ).fetchone()
    
    return jsonify({
        'model': dict(latest) if latest else None,
        'status': 'trained' if latest else 'cold_start'
    })


# ─── Sites Management ───

@api_bp.route('/sites', methods=['POST'])
def create_site():
    db = g.get_db()
    data = request.get_json()
    site_id = str(uuid.uuid4())[:8]
    
    db.execute(
        """INSERT INTO sites (id, name, domain, popia_officer_name, popia_officer_email)
           VALUES (?, ?, ?, ?, ?)""",
        (
            site_id, data['name'], data['domain'],
            data.get('popia_officer_name'), data.get('popia_officer_email')
        )
    )
    db.commit()
    
    return jsonify({'id': site_id, 'tracking_script': f'<script src="/static/teleos.js" data-site-id="{site_id}"></script>'}), 201
