"""
Seed the database with sample data for development/demo.
"""

import os
import sys
import uuid
import json
import random
from datetime import datetime, timedelta

sys.path.insert(0, os.path.dirname(__file__))
from db.models import init_db

DB_PATH = os.path.join(os.path.dirname(__file__), 'db', 'persistencx.db')

def seed():
    import sqlite3
    init_db(DB_PATH)
    db = sqlite3.connect(DB_PATH)
    db.row_factory = sqlite3.Row
    
    # Create default site
    db.execute(
        """INSERT OR IGNORE INTO sites (id, name, domain, popia_officer_name, popia_officer_email)
           VALUES ('default', 'Demo Site', 'localhost', 'Demo Officer', 'popia@example.com')"""
    )
    
    phenotypes = ['the_scholar', 'the_furious', 'the_window_shopper', 'the_lost', 'the_converter', 'the_explorer']
    phenotype_profiles = {
        'the_scholar': {'entropy': (0.1, 0.35), 'velocity': (50, 200), 'dwell': (30, 120), 'scroll': (0.6, 0.95), 'rage': (0, 1), 'dead': (0, 1)},
        'the_furious': {'entropy': (0.6, 0.95), 'velocity': (400, 900), 'dwell': (3, 15), 'scroll': (0.1, 0.5), 'rage': (3, 10), 'dead': (1, 5)},
        'the_window_shopper': {'entropy': (0.3, 0.6), 'velocity': (300, 600), 'dwell': (2, 8), 'scroll': (0.05, 0.3), 'rage': (0, 1), 'dead': (0, 2)},
        'the_lost': {'entropy': (0.4, 0.7), 'velocity': (100, 350), 'dwell': (5, 20), 'scroll': (0.1, 0.4), 'rage': (0, 2), 'dead': (2, 8)},
        'the_converter': {'entropy': (0.05, 0.25), 'velocity': (80, 250), 'dwell': (15, 60), 'scroll': (0.7, 1.0), 'rage': (0, 0), 'dead': (0, 1)},
        'the_explorer': {'entropy': (0.3, 0.55), 'velocity': (150, 400), 'dwell': (10, 40), 'scroll': (0.3, 0.7), 'rage': (0, 2), 'dead': (0, 3)},
    }
    
    now = datetime.utcnow()
    
    for i in range(200):
        phenotype = random.choice(phenotypes)
        profile = phenotype_profiles[phenotype]
        
        session_id = str(uuid.uuid4())
        session_hash = f"seed_{i:04d}"
        created = now - timedelta(hours=random.randint(0, 72))
        
        entropy_avg = round(random.uniform(*profile['entropy']), 3)
        velocity_avg = round(random.uniform(*profile['velocity']), 1)
        dwell_total = round(random.uniform(*profile['dwell']), 1)
        scroll_max = round(random.uniform(*profile['scroll']), 3)
        rage = random.randint(*profile['rage'])
        dead = random.randint(*profile['dead'])
        confidence = round(random.uniform(0.55, 0.95), 2)
        
        db.execute(
            """INSERT INTO sessions 
               (id, site_id, session_hash, phenotype, phenotype_confidence,
                entropy_avg, velocity_avg, dwell_total, scroll_depth_max,
                page_count, rage_clicks, dead_clicks, consent_given, consent_timestamp, created_at)
               VALUES (?, 'default', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)""",
            (session_id, session_hash, phenotype, confidence,
             entropy_avg, velocity_avg, dwell_total, scroll_max,
             random.randint(1, 8), rage, dead, created.isoformat(), created.isoformat())
        )
        
        # Generate events for this session
        event_count = random.randint(10, 50)
        event_types = ['mousemove', 'click', 'scroll', 'dead_click', 'rage_click', 'tab_switch', 'idle']
        
        for j in range(event_count):
            event_time = created + timedelta(seconds=random.randint(0, int(dwell_total * 2)))
            etype = random.choices(
                event_types, 
                weights=[50, 20, 15, 5, 3, 4, 3], 
                k=1
            )[0]
            
            db.execute(
                """INSERT INTO events 
                   (session_id, site_id, event_type, page_url_hash, x, y,
                    velocity, acceleration, entropy, dwell_time, scroll_depth, metadata, created_at)
                   VALUES (?, 'default', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    session_id, etype, f"page_{random.randint(1,5)}",
                    random.randint(0, 1920), random.randint(0, 1080),
                    round(random.uniform(*profile['velocity']), 1),
                    round(random.uniform(0, 500), 1),
                    round(random.uniform(*profile['entropy']), 3),
                    round(random.uniform(0, 10), 1),
                    round(random.uniform(*profile['scroll']), 3),
                    json.dumps({}), event_time.isoformat()
                )
            )
    
    # Create sample arrays
    arrays = [
        ('arr_scholar', 'Scholar Deep Dive', '.hero-content', 'the_scholar', '<div class="deep-dive"><h2>Technical Deep Dive</h2><p>Read the full whitepaper...</p></div>'),
        ('arr_furious', 'Furious Quick CTA', '.hero-content', 'the_furious', '<div class="quick-cta"><h2>Let Us Help</h2><button>Schedule a Call</button></div>'),
        ('arr_shopper', 'Shopper Social Proof', '.hero-content', 'the_window_shopper', '<div class="social-proof"><h2>Trusted by 500+ sites</h2><p>See results →</p></div>'),
    ]
    
    for arr in arrays:
        db.execute(
            """INSERT OR IGNORE INTO arrays (id, site_id, name, slot_selector, phenotype_target, content_html)
               VALUES (?, 'default', ?, ?, ?, ?)""",
            arr
        )
    
    db.commit()
    db.close()
    print(f"[SEED] Created 200 sessions with events at {DB_PATH}")


if __name__ == '__main__':
    seed()
