export default function PhenotypeCard({ phenotype, count, confidence, icon, color, total }) {
  const name = phenotype?.replace('the_', '').replace(/_/g, ' ') || 'Unknown';
  const pct = total > 0 ? ((count / total) * 100).toFixed(1) : 0;
  const confPct = ((confidence || 0) * 100).toFixed(0);

  const descriptions = {
    the_scholar: 'Deep reading, slow scroll, high dwell time. Hungry for detail.',
    the_furious: 'Rage clicks, erratic movement, high entropy. Frustrated user.',
    the_window_shopper: 'Fast scan, quick exits, low engagement. Just browsing.',
    the_lost: 'Dead clicks, confusion signals. Cannot find what they need.',
    the_converter: 'Focused intent, deep scroll, low entropy. Ready to act.',
    the_explorer: 'Curious browsing, moderate engagement. Discovering content.',
  };

  return (
    <div
      className="hud-panel p-4 group transition-all duration-300 hover:scale-[1.02]"
      style={{ borderColor: `${color}20` }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl">{icon}</span>
          <div>
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-white">
              {name}
            </h4>
            <p className="text-[10px] font-mono text-slate-500 mt-0.5">
              {descriptions[phenotype] || 'Behavioral phenotype detected.'}
            </p>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="flex items-center gap-4 mt-3">
        <div>
          <p className="text-lg font-bold font-display" style={{ color }}>
            {count}
          </p>
          <p className="text-[9px] font-mono text-slate-600 uppercase">Sessions</p>
        </div>
        <div>
          <p className="text-lg font-bold font-display text-white">{pct}%</p>
          <p className="text-[9px] font-mono text-slate-600 uppercase">Of Total</p>
        </div>
        <div>
          <p className="text-lg font-bold font-display text-slate-300">{confPct}%</p>
          <p className="text-[9px] font-mono text-slate-600 uppercase">Confidence</p>
        </div>
      </div>

      {/* Confidence Bar */}
      <div className="mt-3 h-1 bg-px-border rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${confPct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
