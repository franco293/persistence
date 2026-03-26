"""Webhook dispatch — fires external notifications on phenotype triggers."""

from flask import Blueprint, request, jsonify

webhooks_bp = Blueprint('webhooks', __name__)

# Placeholder for webhook dispatch logic
# In production, this would fire HTTP requests to configured endpoints
