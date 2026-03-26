import { useState } from 'react';
import { Shield, Download, Trash2, FileText, CheckCircle, Lock, Eye, Clock } from 'lucide-react';

export default function POPIAPanel({ demo }) {
  const [exportHash, setExportHash] = useState('');
  const [deleteHash, setDeleteHash] = useState('');
  const [result, setResult] = useState(null);

  const handleExport = async () => {
    if (!exportHash.trim()) return;
    if (demo) {
      setResult({ type: 'export', data: { message: 'Demo mode — no real data to export', session_hash: exportHash } });
      return;
    }
    try {
      const { api } = await import('../utils/api');
      const data = await api.exportData(exportHash);
      setResult({ type: 'export', data });
    } catch (err) {
      setResult({ type: 'error', data: { message: err.message } });
    }
  };

  const handleDelete = async () => {
    if (!deleteHash.trim()) return;
    if (demo) {
      setResult({ type: 'delete', data: { message: 'Demo mode — no real data to delete', status: 'simulated' } });
      return;
    }
    try {
      const { api } = await import('../utils/api');
      const data = await api.deleteData(deleteHash);
      setResult({ type: 'delete', data });
    } catch (err) {
      setResult({ type: 'error', data: { message: err.message } });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white tracking-wide">
          POPIA <span className="text-px-green" style={{ textShadow: '0 0 10px rgba(0,255,136,0.5)' }}>SHIELD</span>
        </h2>
        <p className="text-xs font-mono text-slate-500 mt-1">
          PROTECTION OF PERSONAL INFORMATION ACT COMPLIANCE CENTER
        </p>
      </div>

      {/* Compliance Status */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { icon: <Shield className="w-5 h-5" />, label: 'POPIA Status', value: 'COMPLIANT', color: 'green' },
          { icon: <Lock className="w-5 h-5" />, label: 'Consent', value: 'REQUIRED', color: 'cyan' },
          { icon: <Eye className="w-5 h-5" />, label: 'PII Stored', value: 'NONE', color: 'green' },
          { icon: <Clock className="w-5 h-5" />, label: 'Retention', value: '90 DAYS', color: 'amber' },
        ].map((item, i) => (
          <div key={i} className="hud-panel p-4">
            <div className={`text-px-${item.color} mb-2`}>{item.icon}</div>
            <p className="text-[10px] font-mono text-slate-500 uppercase">{item.label}</p>
            <p className={`text-lg font-display font-bold text-px-${item.color}`}>{item.value}</p>
          </div>
        ))}
      </div>

      {/* Data Collection Transparency */}
      <div className="hud-panel p-5">
        <h3 className="text-xs font-mono text-slate-400 mb-4 flex items-center gap-2">
          <FileText className="w-3.5 h-3.5 text-px-cyan" />
          DATA COLLECTION TRANSPARENCY
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-[10px] font-mono text-px-green uppercase tracking-wider mb-2">✓ What We Collect</h4>
            <ul className="space-y-1.5">
              {[
                'Mouse movement velocity & trajectory (anonymized)',
                'Click patterns & frequency (rage/dead detection)',
                'Scroll depth & speed',
                'Page dwell time',
                'Tab switching behavior (visibility API)',
                'Derived behavioral phenotype classification',
              ].map((item, i) => (
                <li key={i} className="text-xs text-slate-400 flex items-start gap-2">
                  <CheckCircle className="w-3 h-3 text-px-green mt-0.5 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-[10px] font-mono text-px-red uppercase tracking-wider mb-2">✗ What We Never Collect</h4>
            <ul className="space-y-1.5">
              {[
                'IP addresses (hashed only, never stored raw)',
                'Personal names or email addresses',
                'Form input content or keystrokes',
                'Cookies beyond anonymous session ID',
                'Cross-site tracking data',
                'Device fingerprints or hardware identifiers',
              ].map((item, i) => (
                <li key={i} className="text-xs text-slate-400 flex items-start gap-2">
                  <span className="text-px-red mt-0.5 flex-shrink-0 text-[10px]">✗</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Data Subject Rights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Export */}
        <div className="hud-panel p-5">
          <h3 className="text-xs font-mono text-slate-400 mb-3 flex items-center gap-2">
            <Download className="w-3.5 h-3.5 text-px-cyan" />
            SECTION 23 — RIGHT OF ACCESS
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Export all behavioral data associated with a session hash.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter session hash..."
              value={exportHash}
              onChange={e => setExportHash(e.target.value)}
              className="flex-1 bg-px-bg border border-px-border rounded-lg px-3 py-2 text-xs font-mono text-white placeholder-slate-600 focus:border-px-cyan/50 focus:outline-none"
            />
            <button
              onClick={handleExport}
              className="px-4 py-2 bg-px-cyan/10 text-px-cyan text-xs font-mono rounded-lg border border-px-cyan/20 hover:bg-px-cyan/20 transition-all"
            >
              EXPORT
            </button>
          </div>
        </div>

        {/* Delete */}
        <div className="hud-panel p-5">
          <h3 className="text-xs font-mono text-slate-400 mb-3 flex items-center gap-2">
            <Trash2 className="w-3.5 h-3.5 text-px-red" />
            SECTION 24 — RIGHT TO ERASURE
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Permanently delete all data for a session. This cannot be undone.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter session hash..."
              value={deleteHash}
              onChange={e => setDeleteHash(e.target.value)}
              className="flex-1 bg-px-bg border border-px-border rounded-lg px-3 py-2 text-xs font-mono text-white placeholder-slate-600 focus:border-px-red/50 focus:outline-none"
            />
            <button
              onClick={handleDelete}
              className="px-4 py-2 bg-px-red/10 text-px-red text-xs font-mono rounded-lg border border-px-red/20 hover:bg-px-red/20 transition-all"
            >
              DELETE
            </button>
          </div>
        </div>
      </div>

      {/* Result Display */}
      {result && (
        <div className={`hud-panel p-4 ${result.type === 'error' ? 'border-px-red/30' : 'border-px-green/30'}`}>
          <h3 className="text-xs font-mono text-slate-400 mb-2">
            {result.type === 'export' ? '📦 EXPORT RESULT' : result.type === 'delete' ? '🗑️ DELETION RESULT' : '⚠️ ERROR'}
          </h3>
          <pre className="text-[10px] font-mono text-slate-300 bg-black/30 rounded-lg p-3 overflow-auto max-h-48">
            {JSON.stringify(result.data, null, 2)}
          </pre>
        </div>
      )}

      {/* Legal Reference */}
      <div className="hud-panel p-4 border-px-border/50">
        <p className="text-[10px] font-mono text-slate-600 leading-relaxed">
          PersistencX processes behavioral telemetry data under POPIA Section 11 (Consent).
          All data is anonymized at collection — no personally identifiable information is stored.
          Data subjects retain full rights under Sections 23 (Access), 24 (Correction & Deletion), and 11 (Consent Management).
          Auto-purge runs daily at 02:00 SAST, removing data older than the configured retention period.
          An immutable audit trail of all consent actions is maintained as required by the Act.
        </p>
      </div>
    </div>
  );
}
