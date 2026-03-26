"""
PersistencX Feature Engineering — Transform raw events into ML-ready features.
"""

import math


def extract_features(events):
    """
    Extract kinematic and behavioral features from a list of events.
    Returns a dict of computed features.
    """
    if not events:
        return default_features()
    
    velocities = [e.get('velocity', 0) or 0 for e in events]
    entropies = [e.get('entropy', 0) or 0 for e in events]
    dwells = [e.get('dwell_time', 0) or 0 for e in events]
    scrolls = [e.get('scroll_depth', 0) or 0 for e in events]
    
    click_events = [e for e in events if 'click' in (e.get('event_type', '') or '')]
    rage_clicks = sum(1 for e in events if e.get('event_type') == 'rage_click')
    dead_clicks = sum(1 for e in events if e.get('event_type') == 'dead_click')
    
    return {
        'entropy_mean': safe_mean(entropies),
        'entropy_std': safe_std(entropies),
        'entropy_max': max(entropies) if entropies else 0,
        'velocity_mean': safe_mean(velocities),
        'velocity_std': safe_std(velocities),
        'velocity_max': max(velocities) if velocities else 0,
        'dwell_total': sum(dwells),
        'dwell_mean': safe_mean(dwells),
        'scroll_depth_max': max(scrolls) if scrolls else 0,
        'scroll_depth_mean': safe_mean(scrolls),
        'click_count': len(click_events),
        'rage_clicks': rage_clicks,
        'dead_clicks': dead_clicks,
        'event_count': len(events),
        'click_rate': len(click_events) / max(len(events), 1),
        'rage_ratio': rage_clicks / max(len(click_events), 1),
        'entropy_velocity_ratio': safe_mean(entropies) / max(safe_mean(velocities), 0.001),
    }


def features_to_vector(features):
    """Convert feature dict to a numeric vector for ML."""
    keys = [
        'entropy_mean', 'velocity_mean', 'dwell_total',
        'scroll_depth_max', 'rage_clicks', 'dead_clicks'
    ]
    return [features.get(k, 0) for k in keys]


def default_features():
    return {
        'entropy_mean': 0, 'entropy_std': 0, 'entropy_max': 0,
        'velocity_mean': 0, 'velocity_std': 0, 'velocity_max': 0,
        'dwell_total': 0, 'dwell_mean': 0,
        'scroll_depth_max': 0, 'scroll_depth_mean': 0,
        'click_count': 0, 'rage_clicks': 0, 'dead_clicks': 0,
        'event_count': 0, 'click_rate': 0, 'rage_ratio': 0,
        'entropy_velocity_ratio': 0
    }


def safe_mean(lst):
    return sum(lst) / len(lst) if lst else 0


def safe_std(lst):
    if len(lst) < 2:
        return 0
    m = safe_mean(lst)
    return math.sqrt(sum((x - m) ** 2 for x in lst) / len(lst))
