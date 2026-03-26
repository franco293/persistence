/**
 * PersistencX Teleos — Psychometric Sensing Engine
 * Lightweight vanilla JS tracker. <5KB gzipped. No dependencies.
 * 
 * Usage: <script src="teleos.js" data-site-id="YOUR_ID" data-consent="true"></script>
 * 
 * POPIA: No data sent until consent=true. No PII collected. Session hash only.
 */
(function() {
  'use strict';

  // ─── Configuration ───
  const script = document.currentScript;
  const SITE_ID = script?.getAttribute('data-site-id') || 'default';
  const API_URL = script?.getAttribute('data-api') || script?.src.replace('/static/teleos.js', '') || '';
  const CONSENT = script?.getAttribute('data-consent') === 'true';
  const BATCH_INTERVAL = 3000;    // Send events every 3s
  const SAMPLE_RATE = 50;         // Mouse sampling interval (ms)
  const RAGE_THRESHOLD = 3;       // Clicks within 500ms = rage
  const RAGE_WINDOW = 500;        // ms
  const IDLE_THRESHOLD = 5000;    // 5s no movement = idle

  if (!CONSENT) {
    console.log('[PersistencX] Waiting for consent. Set data-consent="true" to enable.');
    return;
  }

  // ─── Session Management ───
  let sessionHash = sessionStorage.getItem('px_session');
  if (!sessionHash) {
    sessionHash = 'px_' + Math.random().toString(36).substr(2, 12) + Date.now().toString(36);
    sessionStorage.setItem('px_session', sessionHash);
  }

  // ─── State ───
  let eventBuffer = [];
  let lastMouseX = 0, lastMouseY = 0, lastMouseTime = 0;
  let lastVelocity = 0;
  let clickTimestamps = [];
  let scrollStart = 0;
  let dwellStart = Date.now();
  let idleTimer = null;
  let isIdle = false;
  let positionHistory = [];   // For entropy calculation
  const GRID_SIZE = 10;       // Entropy grid divisions

  // ─── Entropy Calculation (Shannon) ───
  function calculateEntropy(positions) {
    if (positions.length < 5) return 0;
    
    const grid = {};
    const w = window.innerWidth / GRID_SIZE;
    const h = window.innerHeight / GRID_SIZE;
    
    positions.forEach(p => {
      const cellX = Math.floor(p.x / w);
      const cellY = Math.floor(p.y / h);
      const key = cellX + ',' + cellY;
      grid[key] = (grid[key] || 0) + 1;
    });
    
    const total = positions.length;
    let entropy = 0;
    
    Object.values(grid).forEach(count => {
      const p = count / total;
      if (p > 0) entropy -= p * Math.log2(p);
    });
    
    // Normalize to 0-1 range
    const maxEntropy = Math.log2(GRID_SIZE * GRID_SIZE);
    return maxEntropy > 0 ? entropy / maxEntropy : 0;
  }

  // ─── Mouse Tracking ───
  let mouseSampleTimer = null;
  let currentMouseEvent = null;

  document.addEventListener('mousemove', function(e) {
    currentMouseEvent = e;
  }, { passive: true });

  mouseSampleTimer = setInterval(function() {
    if (!currentMouseEvent) return;
    const e = currentMouseEvent;
    const now = Date.now();
    
    const dx = e.clientX - lastMouseX;
    const dy = e.clientY - lastMouseY;
    const dt = (now - lastMouseTime) / 1000 || 0.001;
    
    const velocity = Math.sqrt(dx * dx + dy * dy) / dt;
    const acceleration = Math.abs(velocity - lastVelocity) / dt;
    
    positionHistory.push({ x: e.clientX, y: e.clientY, t: now });
    if (positionHistory.length > 100) positionHistory.shift();
    
    const entropy = calculateEntropy(positionHistory);
    
    if (velocity > 10) { // Filter micro-movements
      pushEvent({
        type: 'mousemove',
        x: e.clientX,
        y: e.clientY,
        velocity: Math.round(velocity),
        acceleration: Math.round(acceleration),
        entropy: Math.round(entropy * 1000) / 1000
      });
    }
    
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    lastMouseTime = now;
    lastVelocity = velocity;
    
    // Reset idle detection
    clearTimeout(idleTimer);
    isIdle = false;
    idleTimer = setTimeout(function() {
      isIdle = true;
      pushEvent({
        type: 'idle',
        dwell_time: (Date.now() - dwellStart) / 1000,
        x: lastMouseX,
        y: lastMouseY
      });
    }, IDLE_THRESHOLD);
    
    currentMouseEvent = null;
  }, SAMPLE_RATE);

  // ─── Click Tracking (Rage + Dead Detection) ───
  document.addEventListener('click', function(e) {
    const now = Date.now();
    clickTimestamps.push(now);
    
    // Clean old timestamps
    clickTimestamps = clickTimestamps.filter(t => now - t < RAGE_WINDOW * 2);
    
    // Detect rage clicks
    const recentClicks = clickTimestamps.filter(t => now - t < RAGE_WINDOW);
    const isRage = recentClicks.length >= RAGE_THRESHOLD;
    
    // Detect dead clicks (clicking non-interactive elements)
    const target = e.target;
    const isInteractive = target.tagName === 'A' || target.tagName === 'BUTTON' || 
                         target.tagName === 'INPUT' || target.tagName === 'SELECT' ||
                         target.tagName === 'TEXTAREA' || target.closest('a') || 
                         target.closest('button') || target.getAttribute('role') === 'button' ||
                         window.getComputedStyle(target).cursor === 'pointer';
    const isDead = !isInteractive;
    
    const eventType = isRage ? 'rage_click' : (isDead ? 'dead_click' : 'click');
    
    pushEvent({
      type: eventType,
      x: e.clientX,
      y: e.clientY,
      entropy: calculateEntropy(positionHistory),
      metadata: {
        target_tag: target.tagName.toLowerCase(),
        target_class: (target.className || '').toString().substring(0, 50)
      }
    });
  }, { passive: true });

  // ─── Scroll Tracking ───
  let scrollTimeout = null;
  window.addEventListener('scroll', function() {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(function() {
      const scrollDepth = (window.scrollY + window.innerHeight) / 
                         Math.max(document.body.scrollHeight, 1);
      
      pushEvent({
        type: 'scroll',
        scroll_depth: Math.round(scrollDepth * 1000) / 1000,
        velocity: lastVelocity,
        entropy: calculateEntropy(positionHistory)
      });
    }, 150);
  }, { passive: true });

  // ─── Tab Awareness (Swimlanes) ───
  document.addEventListener('visibilitychange', function() {
    pushEvent({
      type: 'tab_switch',
      metadata: {
        visible: !document.hidden,
        dwell_time: (Date.now() - dwellStart) / 1000
      }
    });
    
    if (!document.hidden) {
      dwellStart = Date.now();
    }
  });

  // ─── Dwell Time on Unload ───
  window.addEventListener('beforeunload', function() {
    const totalDwell = (Date.now() - dwellStart) / 1000;
    pushEvent({
      type: 'page_exit',
      dwell_time: totalDwell,
      scroll_depth: (window.scrollY + window.innerHeight) / 
                    Math.max(document.body.scrollHeight, 1),
      entropy: calculateEntropy(positionHistory)
    });
    flushEvents(); // Send immediately
  });

  // ─── Event Buffer & Dispatch ───
  function pushEvent(event) {
    event.url = window.location.pathname;
    event.timestamp = Date.now();
    eventBuffer.push(event);
  }

  function flushEvents() {
    if (eventBuffer.length === 0) return;
    
    const payload = {
      site_id: SITE_ID,
      session_hash: sessionHash,
      events: eventBuffer.splice(0, eventBuffer.length)
    };
    
    // Use sendBeacon for reliability (works on page unload)
    if (navigator.sendBeacon) {
      const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      navigator.sendBeacon(API_URL + '/api/events', blob);
    } else {
      fetch(API_URL + '/api/events', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-PersistencX-Consent': 'true'
        },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(function() {}); // Silent fail
    }
  }

  // Batch send events
  setInterval(flushEvents, BATCH_INTERVAL);

  // ─── Chameleon Integration (Content Adaptation) ───
  function evaluateChameleon() {
    fetch(API_URL + '/api/chameleon/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_hash: sessionHash, site_id: SITE_ID })
    })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      if (data.actions && data.actions.length > 0) {
        data.actions.forEach(function(action) {
          var target = document.querySelector(action.selector);
          if (target && action.type === 'html') {
            target.innerHTML = action.content;
            target.classList.add('px-mutated');
          }
        });
      }
      // Store phenotype for CSS-based styling
      if (data.phenotype) {
        document.documentElement.setAttribute('data-px-phenotype', data.phenotype);
      }
    })
    .catch(function() {});
  }

  // Evaluate after initial data collection (10s delay)
  setTimeout(evaluateChameleon, 10000);
  // Re-evaluate every 30s
  setInterval(evaluateChameleon, 30000);

  console.log('[PersistencX] Teleos active. Session:', sessionHash);
})();
