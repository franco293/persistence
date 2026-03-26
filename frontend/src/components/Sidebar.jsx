import { Activity, BarChart3, Users, Settings, Shield, Brain, Zap } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Nerve Center', icon: Activity },
  { id: 'sessions', label: 'Session Lab', icon: Users },
  { id: 'popia', label: 'POPIA Shield', icon: Shield },
  { id: 'settings', label: 'Config', icon: Settings },
];

const STATUS_COLORS = {
  active: 'bg-px-green',
  demo: 'bg-px-amber',
  connecting: 'bg-px-orange',
  error: 'bg-px-red',
};

export default function Sidebar({ currentPage, onNavigate, systemStatus }) {
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-px-surface/80 backdrop-blur-xl border-r border-px-border flex flex-col z-50">
      {/* Logo */}
      <div className="p-5 border-b border-px-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-px-cyan/20 to-px-purple/20 border border-px-cyan/30 flex items-center justify-center pulse-active">
            <Brain className="w-5 h-5 text-px-cyan" />
          </div>
          <div>
            <h1 className="font-display text-sm font-bold tracking-wider text-white">
              PERSISTENC<span className="text-px-cyan">X</span>
            </h1>
            <p className="text-[10px] font-mono text-slate-500 tracking-widest uppercase">
              ZenithDeck v1.0
            </p>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="px-5 py-3 border-b border-px-border">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${STATUS_COLORS[systemStatus] || STATUS_COLORS.connecting}`} />
          <span className="text-xs font-mono text-slate-400">
            {systemStatus === 'active' ? 'NERVOUS SYSTEM ONLINE' :
             systemStatus === 'demo' ? 'DEMO MODE ACTIVE' :
             'CONNECTING...'}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-px-cyan/10 text-px-cyan border border-px-cyan/20'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="font-mono text-xs tracking-wide">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-px-border">
        <div className="flex items-center gap-2 text-[10px] font-mono text-slate-600">
          <Zap className="w-3 h-3" />
          <span>PROMETHEUS BUILD</span>
        </div>
        <p className="text-[10px] font-mono text-slate-700 mt-1">
          🇿🇦 POPIA Compliant
        </p>
      </div>
    </aside>
  );
}
