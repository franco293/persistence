import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Users, ChevronRight, MousePointer2, Timer, Brain, Flame, AlertTriangle } from 'lucide-react';

const PHENOTYPE_STYLES = {
  the_scholar: { color: '#00f0ff', icon: '📖', label: 'Scholar' },
  the_furious: { color: '#ff3366', icon: '🔥', label: 'Furious' },
  the_window_shopper: { color: '#fbbf24', icon: '👀', label: 'Window Shopper' },
  the_lost: { color: '#ff6b35', icon: '❓', label: 'Lost' },
  the_converter: { color: '#00ff88', icon: '🎯', label: 'Converter' },
  the_explorer: { color: '#a855f7', icon: '🧭', label: 'Explorer' },
  unknown: { color: '#64748b', icon: '❔', label: 'Unclassified' },
};

export default function SessionsPage({ demo }) {
  const [sessions, setSessions] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState('');
  const [selectedSession, setSelectedSession] = useState(null);
  const [sessionEvents, setSessionEvents] = useState([]);

  useEffect(() => {
    if (demo) {
      // Generate demo sessions
      const phenotypes = Object.keys(PHENOTYPE_STYLES).filter(p => p !== 'unknown');
      const demoSessions = Array.from({ length: 20 }, (_, i) => {
        const phenotype = phenotypes[i % phenotypes.length];
        return {
          id: `demo-${i}`,
          session_hash: `sess_${Math.random().toString(36).substr(2, 8)}`,
          phenotype,
          phenotype_confidence: Math.random() * 0.3 + 0.65,
          entropy_avg: Math.random() * 0.8 + 0.1,
          velocity_avg: Math.random() * 600 + 50,
          dwell_total: Math.random() * 80 + 5,
          scroll_depth_max: Math.random(),
          rage_clicks: Math.floor(Math.random() * 5),
          dead_clicks: Math.floor(Math.random() * 8),
          created_at: new Date(Date.now() - Math.random() * 86400000 * 3).toISOString(),
        };
      });
      setSessions(demoSessions);
      setTotalPages(1);
      return;
    }

    api.getSessions('default', page, filter)
      .then(data => {
        setSessions(data.sessions || []);
        setTotalPages(data.pages || 1);
      })
      .catch(() => {});
  }, [page, filter, demo]);

  const handleSelect = async (session) => {
    setSelectedSession(session);
    if (!demo) {
      try {
        const data = await api.getSessionEvents(session.id);
        setSessionEvents(data.events || []);
      } catch { setSessionEvents([]); }
    } else {
      setSessionEvents(Array.from({ length: 15 }, (_, i) => ({
        event_type: ['mousemove', 'click', 'scroll', 'dead_click', 'rage_click'][i % 5],
        x: Math.floor(Math.random() * 1920),
        y: Math.floor(Math.random() * 1080),
        velocity: Math.random() * 500,
        entropy: Math.random(),
        created_at: new Date(Date.now() - (15 - i) * 2000).toISOString(),
      })));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-white tracking-wide">
            SESSION <span className="text-px-purple" style={{ textShadow: '0 0 10px rgba(168,85,247,0.5)' }}>LAB</span>
          </h2>
          <p className="text-xs font-mono text-slate-500 mt-1">FORENSIC SESSION ANALYSIS</p>
        </div>

        {/* Phenotype Filter */}
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('')}
            className={`px-3 py-1.5 rounded text-xs font-mono transition-all ${
              !filter ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-white'
            }`}
          >
            ALL
          </button>
          {Object.entries(PHENOTYPE_STYLES).filter(([k]) => k !== 'unknown').map(([key, val]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 rounded text-xs font-mono transition-all ${
                filter === key ? 'text-white' : 'text-slate-500 hover:text-white'
              }`}
              style={filter === key ? { backgroundColor: `${val.color}20`, color: val.color } : {}}
            >
              {val.icon}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Session List */}
        <div className="lg:col-span-2 space-y-2">
          {sessions.map(s => {
            const style = PHENOTYPE_STYLES[s.phenotype] || PHENOTYPE_STYLES.unknown;
            const isSelected = selectedSession?.id === s.id;
            return (
              <button
                key={s.id}
                onClick={() => handleSelect(s)}
                className={`w-full text-left hud-panel p-4 transition-all duration-200 hover:scale-[1.005] ${
                  isSelected ? 'ring-1' : ''
                }`}
                style={isSelected ? { borderColor: style.color, ringColor: style.color } : {}}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{style.icon}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="phenotype-badge"
                          style={{ backgroundColor: `${style.color}15`, color: style.color, border: `1px solid ${style.color}30` }}
                        >
                          {style.label}
                        </span>
                        <span className="text-[10px] font-mono text-slate-600">
                          {((s.phenotype_confidence || 0) * 100).toFixed(0)}% conf
                        </span>
                      </div>
                      <p className="text-[10px] font-mono text-slate-500 mt-1">
                        {s.session_hash?.substring(0, 16)}... • {new Date(s.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-right">
                    <div className="text-[10px] font-mono text-slate-500">
                      <div className="flex items-center gap-1"><Brain className="w-3 h-3" /> {(s.entropy_avg || 0).toFixed(2)}</div>
                      <div className="flex items-center gap-1"><MousePointer2 className="w-3 h-3" /> {Math.round(s.velocity_avg || 0)} px/s</div>
                    </div>
                    <div className="text-[10px] font-mono text-slate-500">
                      <div className="flex items-center gap-1"><Timer className="w-3 h-3" /> {(s.dwell_total || 0).toFixed(1)}s</div>
                      <div className="flex items-center gap-1"><Flame className="w-3 h-3 text-px-red" /> {s.rage_clicks || 0}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-600" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Session Detail */}
        <div className="hud-panel p-4">
          {selectedSession ? (
            <div>
              <h3 className="text-xs font-mono text-slate-400 mb-4">SESSION DETAIL</h3>
              <div className="space-y-3">
                <DetailRow label="Phenotype" value={PHENOTYPE_STYLES[selectedSession.phenotype]?.label || 'Unknown'} />
                <DetailRow label="Entropy" value={(selectedSession.entropy_avg || 0).toFixed(3)} />
                <DetailRow label="Velocity" value={`${Math.round(selectedSession.velocity_avg || 0)} px/s`} />
                <DetailRow label="Dwell Time" value={`${(selectedSession.dwell_total || 0).toFixed(1)}s`} />
                <DetailRow label="Scroll Depth" value={`${((selectedSession.scroll_depth_max || 0) * 100).toFixed(0)}%`} />
                <DetailRow label="Rage Clicks" value={selectedSession.rage_clicks || 0} />
                <DetailRow label="Dead Clicks" value={selectedSession.dead_clicks || 0} />
              </div>

              <h3 className="text-xs font-mono text-slate-400 mt-6 mb-3">EVENT LOG ({sessionEvents.length})</h3>
              <div className="space-y-1 max-h-64 overflow-y-auto">
                {sessionEvents.map((e, i) => (
                  <div key={i} className="flex items-center gap-2 text-[10px] font-mono py-1 border-b border-px-border/50">
                    <EventBadge type={e.event_type} />
                    <span className="text-slate-500">
                      ({e.x?.toFixed(0)},{e.y?.toFixed(0)})
                    </span>
                    <span className="text-slate-600 ml-auto">
                      {e.entropy?.toFixed(2)}H
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <Users className="w-8 h-8 text-slate-600 mx-auto mb-3" />
              <p className="text-xs font-mono text-slate-500">Select a session to inspect</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-1 border-b border-px-border/30">
      <span className="text-[10px] font-mono text-slate-500 uppercase">{label}</span>
      <span className="text-sm font-mono text-white">{value}</span>
    </div>
  );
}

function EventBadge({ type }) {
  const styles = {
    click: 'bg-px-cyan/10 text-px-cyan',
    mousemove: 'bg-slate-800 text-slate-400',
    scroll: 'bg-px-purple/10 text-px-purple',
    rage_click: 'bg-px-red/10 text-px-red',
    dead_click: 'bg-px-orange/10 text-px-orange',
    tab_switch: 'bg-px-amber/10 text-px-amber',
    idle: 'bg-slate-800 text-slate-500',
  };
  return (
    <span className={`px-1.5 py-0.5 rounded text-[9px] ${styles[type] || styles.click}`}>
      {type?.replace('_', ' ')}
    </span>
  );
}
