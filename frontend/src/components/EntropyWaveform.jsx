import { useState, useEffect, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { Activity } from 'lucide-react';

export default function EntropyWaveform({ demo }) {
  const [data, setData] = useState([]);
  const counterRef = useRef(0);

  useEffect(() => {
    // Generate live-updating waveform data
    const interval = setInterval(() => {
      counterRef.current++;
      setData(prev => {
        const next = [...prev, {
          t: counterRef.current,
          entropy: Math.sin(counterRef.current * 0.15) * 0.2 + 0.45 + (Math.random() - 0.5) * 0.15,
          velocity: Math.cos(counterRef.current * 0.1) * 150 + 300 + (Math.random() - 0.5) * 80,
        }];
        return next.slice(-80); // Keep last 80 points
      });
    }, 250);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="hud-panel p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-mono text-slate-400 flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-px-cyan animate-pulse" />
          ENTROPY WAVEFORM • LIVE
        </h3>
        <div className="flex items-center gap-3 text-[10px] font-mono">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-0.5 bg-px-cyan rounded" />
            <span className="text-slate-500">ENTROPY</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-0.5 bg-px-orange rounded" />
            <span className="text-slate-500">VELOCITY</span>
          </span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={120}>
        <LineChart data={data}>
          <XAxis dataKey="t" hide />
          <YAxis domain={[0, 1]} hide />
          <Tooltip
            contentStyle={{
              background: '#111827', border: '1px solid #1e293b',
              borderRadius: '8px', fontFamily: 'JetBrains Mono', fontSize: '11px'
            }}
          />
          <Line
            type="monotone"
            dataKey="entropy"
            stroke="#00f0ff"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey={(d) => d.velocity / 800}
            stroke="#ff6b35"
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
            name="velocity (normalized)"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
