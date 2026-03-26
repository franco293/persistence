import { useState, useEffect } from 'react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, RadarChart,
  PolarGrid, PolarAngleAxis, Radar, Legend
} from 'recharts';
import {
  Activity, MousePointer2, Timer, ArrowDown, Flame, Target,
  AlertTriangle, TrendingUp, Eye, Brain, Zap
} from 'lucide-react';
import PhenotypeCard from './PhenotypeCard';
import EntropyWaveform from './EntropyWaveform';

const PHENOTYPE_COLORS = {
  the_scholar: '#00f0ff',
  the_furious: '#ff3366',
  the_window_shopper: '#fbbf24',
  the_lost: '#ff6b35',
  the_converter: '#00ff88',
  the_explorer: '#a855f7',
};

const PHENOTYPE_ICONS = {
  the_scholar: '📖',
  the_furious: '🔥',
  the_window_shopper: '👀',
  the_lost: '❓',
  the_converter: '🎯',
  the_explorer: '🧭',
};

export default function Dashboard({ data, loading, demo }) {
  const [timeRange, setTimeRange] = useState(24);

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Brain className="w-12 h-12 text-px-cyan mx-auto mb-4 animate-pulse" />
          <p className="font-mono text-sm text-slate-400">INITIALIZING NERVOUS SYSTEM...</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { stats, phenotypes, timeline } = data;
  const totalSessions = stats?.total_sessions || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-white tracking-wide">
            NERVE <span className="text-px-cyan glow-cyan">CENTER</span>
          </h2>
          <p className="text-xs font-mono text-slate-500 mt-1">
            REAL-TIME BEHAVIORAL TELEMETRY • {totalSessions} SESSIONS TRACKED
          </p>
        </div>
        <div className="flex gap-2">
          {[6, 12, 24, 48, 72].map((h) => (
            <button
              key={h}
              onClick={() => setTimeRange(h)}
              className={`px-3 py-1.5 rounded text-xs font-mono transition-all ${
                timeRange === h
                  ? 'bg-px-cyan/15 text-px-cyan border border-px-cyan/30'
                  : 'text-slate-500 hover:text-slate-300 border border-transparent'
              }`}
            >
              {h}h
            </button>
          ))}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={<Activity className="w-4 h-4" />}
          label="Active Sessions"
          value={totalSessions}
          color="cyan"
        />
        <StatCard
          icon={<Brain className="w-4 h-4" />}
          label="Avg Entropy"
          value={(stats?.avg_entropy || 0).toFixed(3)}
          color="purple"
          subtext={stats?.avg_entropy > 0.5 ? 'HIGH CHAOS' : 'STABLE'}
        />
        <StatCard
          icon={<MousePointer2 className="w-4 h-4" />}
          label="Avg Velocity"
          value={`${Math.round(stats?.avg_velocity || 0)} px/s`}
          color="orange"
        />
        <StatCard
          icon={<Flame className="w-4 h-4" />}
          label="Rage Clicks"
          value={stats?.total_rage_clicks || 0}
          color="red"
          subtext={`${stats?.total_dead_clicks || 0} dead clicks`}
        />
      </div>

      {/* Entropy Waveform */}
      <EntropyWaveform demo={demo} />

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Timeline Chart */}
        <div className="lg:col-span-2 hud-panel p-4">
          <h3 className="text-xs font-mono text-slate-400 mb-4 flex items-center gap-2">
            <TrendingUp className="w-3.5 h-3.5 text-px-cyan" />
            EVENT FREQUENCY • HOURLY
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={timeline}>
              <defs>
                <linearGradient id="grad-events" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00f0ff" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#00f0ff" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="grad-entropy" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a855f7" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#a855f7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="hour" tick={{ fontSize: 10, fill: '#64748b', fontFamily: 'JetBrains Mono' }} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b', fontFamily: 'JetBrains Mono' }} />
              <Tooltip
                contentStyle={{
                  background: '#111827', border: '1px solid #1e293b',
                  borderRadius: '8px', fontFamily: 'JetBrains Mono', fontSize: '11px'
                }}
              />
              <Area type="monotone" dataKey="count" stroke="#00f0ff" fill="url(#grad-events)" strokeWidth={2} name="Events" />
              <Area type="monotone" dataKey="avg_entropy" stroke="#a855f7" fill="url(#grad-entropy)" strokeWidth={1.5} name="Entropy" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Phenotype Distribution */}
        <div className="hud-panel p-4">
          <h3 className="text-xs font-mono text-slate-400 mb-4 flex items-center gap-2">
            <Eye className="w-3.5 h-3.5 text-px-green" />
            PHENOTYPE DISTRIBUTION
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={phenotypes}
                dataKey="count"
                nameKey="phenotype"
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={85}
                strokeWidth={2}
                stroke="#0a0e17"
              >
                {phenotypes?.map((entry, i) => (
                  <Cell
                    key={i}
                    fill={PHENOTYPE_COLORS[entry.phenotype] || '#64748b'}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: '#111827', border: '1px solid #1e293b',
                  borderRadius: '8px', fontFamily: 'JetBrains Mono', fontSize: '11px'
                }}
                formatter={(val, name) => [val, name?.replace('the_', '').toUpperCase()]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Phenotype Cards Grid */}
      <div>
        <h3 className="text-xs font-mono text-slate-400 mb-4 flex items-center gap-2">
          <Zap className="w-3.5 h-3.5 text-px-amber" />
          DETECTED PHENOTYPES
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {phenotypes?.map((p) => (
            <PhenotypeCard
              key={p.phenotype}
              phenotype={p.phenotype}
              count={p.count}
              confidence={p.avg_confidence}
              icon={PHENOTYPE_ICONS[p.phenotype] || '🔬'}
              color={PHENOTYPE_COLORS[p.phenotype] || '#64748b'}
              total={totalSessions}
            />
          ))}
        </div>
      </div>

      {/* Radar Chart - Behavioral Profile */}
      <div className="hud-panel p-4">
        <h3 className="text-xs font-mono text-slate-400 mb-4 flex items-center gap-2">
          <Target className="w-3.5 h-3.5 text-px-orange" />
          AGGREGATE BEHAVIORAL PROFILE
        </h3>
        <ResponsiveContainer width="100%" height={280}>
          <RadarChart
            data={[
              { metric: 'Entropy', value: (stats?.avg_entropy || 0) * 100 },
              { metric: 'Velocity', value: Math.min((stats?.avg_velocity || 0) / 10, 100) },
              { metric: 'Dwell', value: Math.min((stats?.avg_dwell || 0) * 2, 100) },
              { metric: 'Scroll', value: (stats?.avg_scroll || 0) * 100 },
              { metric: 'Rage', value: Math.min((stats?.total_rage_clicks || 0) / 2, 100) },
              { metric: 'Focus', value: (1 - (stats?.avg_entropy || 0)) * 100 },
            ]}
          >
            <PolarGrid stroke="#1e293b" />
            <PolarAngleAxis
              dataKey="metric"
              tick={{ fontSize: 10, fill: '#94a3b8', fontFamily: 'JetBrains Mono' }}
            />
            <Radar
              dataKey="value"
              stroke="#00f0ff"
              fill="#00f0ff"
              fillOpacity={0.15}
              strokeWidth={2}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color, subtext }) {
  const colors = {
    cyan: { border: 'border-px-cyan/20', text: 'text-px-cyan', bg: 'bg-px-cyan/5', glow: 'glow-cyan' },
    purple: { border: 'border-px-purple/20', text: 'text-px-purple', bg: 'bg-px-purple/5' },
    orange: { border: 'border-px-orange/20', text: 'text-px-orange', bg: 'bg-px-orange/5' },
    red: { border: 'border-px-red/20', text: 'text-px-red', bg: 'bg-px-red/5' },
    green: { border: 'border-px-green/20', text: 'text-px-green', bg: 'bg-px-green/5' },
  };
  const c = colors[color] || colors.cyan;

  return (
    <div className={`hud-panel p-4 ${c.border}`}>
      <div className="flex items-center gap-2 mb-2">
        <div className={`${c.text}`}>{icon}</div>
        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">{label}</span>
      </div>
      <p className={`text-2xl font-bold font-display ${c.text} ${c.glow || ''}`}>
        {value}
      </p>
      {subtext && (
        <p className="text-[10px] font-mono text-slate-600 mt-1">{subtext}</p>
      )}
    </div>
  );
}
