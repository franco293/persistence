"""
POPIA Consent Middleware
Ensures no behavioral data is processed without explicit user consent.
"""


def require_consent(f):
    """Decorator to enforce consent on tracking endpoints."""
    from functools import wraps
    from flask import request, jsonify

    @wraps(f)
    def decorated(*args, **kwargs):
        consent = request.headers.get('X-PersistencX-Consent', 'false')
        if consent.lower() != 'true':
            return jsonify({
                'error': 'POPIA_CONSENT_REQUIRED',
                'message': 'Explicit consent is required before processing behavioral data. '
                           'Please obtain user consent and set the X-PersistencX-Consent header.',
                'reference': 'POPIA Section 11 — Processing must be lawful'
            }), 403
        return f(*args, **kwargs)
    return decorated
