import { useState } from 'react';
import { Settings, Copy, Check, Code, Zap } from 'lucide-react';

export default function SettingsPage() {
  const [siteId] = useState('default');
  const [copied, setCopied] = useState('');

  const trackingScript = `<!-- PersistencX Teleos Tracking -->
<script src="YOUR_API_URL/static/teleos.js" 
        data-site-id="${siteId}"
        data-consent="true">
</script>`;

  const consentSnippet = `<!-- POPIA Consent Banner (add before Teleos script) -->
<div id="px-consent" style="position:fixed;bottom:0;left:0;right:0;
  background:#111827;border-top:1px solid #1e293b;padding:16px;
  display:flex;align-items:center;justify-content:space-between;z-index:9999;">
  <p style="color:#e2e8f0;font-size:13px;margin:0;">
    🧠 This site uses behavioral analytics to improve your experience.
    <a href="/privacy" style="color:#00f0ff;">Learn more</a>
  </p>
  <div>
    <button onclick="this.parentElement.parentElement.remove()"
      style="background:none;border:1px solid #475569;color:#94a3b8;
      padding:6px 14px;border-radius:6px;cursor:pointer;margin-right:8px;font-size:12px;">
      Decline
    </button>
    <button onclick="document.querySelector('[data-site-id]').setAttribute('data-consent','true');this.parentElement.parentElement.remove()"
      style="background:#00f0ff;color:#0a0e17;border:none;
      padding:6px 14px;border-radius:6px;cursor:pointer;font-weight:600;font-size:12px;">
      Accept
    </button>
  </div>
</div>`;

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(id);
      setTimeout(() => setCopied(''), 2000);
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white tracking-wide">
          <span className="text-px-amber" style={{ textShadow: '0 0 10px rgba(251,191,36,0.5)' }}>CONFIG</span>
        </h2>
        <p className="text-xs font-mono text-slate-500 mt-1">INTEGRATION & DEPLOYMENT SETTINGS</p>
      </div>

      {/* Tracking Script */}
      <div className="hud-panel p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-mono text-slate-400 flex items-center gap-2">
            <Code className="w-3.5 h-3.5 text-px-cyan" />
            TRACKING SCRIPT
          </h3>
          <button
            onClick={() => copyToClipboard(trackingScript, 'tracking')}
            className="flex items-center gap-1 px-3 py-1.5 text-[10px] font-mono text-px-cyan bg-px-cyan/10 rounded border border-px-cyan/20 hover:bg-px-cyan/20 transition-all"
          >
            {copied === 'tracking' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            {copied === 'tracking' ? 'COPIED' : 'COPY'}
          </button>
        </div>
        <p className="text-xs text-slate-500 mb-3">
          Add this script before the closing &lt;/body&gt; tag on any page you want to track.
        </p>
        <pre className="bg-black/40 rounded-lg p-4 text-[11px] font-mono text-px-cyan/80 overflow-x-auto">
          {trackingScript}
        </pre>
      </div>

      {/* Consent Banner */}
      <div className="hud-panel p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-mono text-slate-400 flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-px-green" />
            POPIA CONSENT BANNER
          </h3>
          <button
            onClick={() => copyToClipboard(consentSnippet, 'consent')}
            className="flex items-center gap-1 px-3 py-1.5 text-[10px] font-mono text-px-green bg-px-green/10 rounded border border-px-green/20 hover:bg-px-green/20 transition-all"
          >
            {copied === 'consent' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            {copied === 'consent' ? 'COPIED' : 'COPY'}
          </button>
        </div>
        <p className="text-xs text-slate-500 mb-3">
          Add this consent banner to comply with POPIA. It must appear BEFORE the tracking script activates.
        </p>
        <pre className="bg-black/40 rounded-lg p-4 text-[11px] font-mono text-px-green/80 overflow-x-auto whitespace-pre-wrap">
          {consentSnippet}
        </pre>
      </div>

      {/* Site Configuration */}
      <div className="hud-panel p-5">
        <h3 className="text-xs font-mono text-slate-400 mb-4 flex items-center gap-2">
          <Settings className="w-3.5 h-3.5 text-px-orange" />
          SITE CONFIGURATION
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] font-mono text-slate-500 uppercase">Site ID</label>
            <input
              type="text"
              value={siteId}
              readOnly
              className="w-full mt-1 bg-px-bg border border-px-border rounded-lg px-3 py-2 text-xs font-mono text-white"
            />
          </div>
          <div>
            <label className="text-[10px] font-mono text-slate-500 uppercase">Data Retention (Days)</label>
            <input
              type="number"
              defaultValue={90}
              className="w-full mt-1 bg-px-bg border border-px-border rounded-lg px-3 py-2 text-xs font-mono text-white focus:border-px-cyan/50 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[10px] font-mono text-slate-500 uppercase">POPIA Officer Name</label>
            <input
              type="text"
              placeholder="Your name"
              className="w-full mt-1 bg-px-bg border border-px-border rounded-lg px-3 py-2 text-xs font-mono text-white placeholder-slate-600 focus:border-px-cyan/50 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[10px] font-mono text-slate-500 uppercase">POPIA Officer Email</label>
            <input
              type="email"
              placeholder="popia@yourdomain.com"
              className="w-full mt-1 bg-px-bg border border-px-border rounded-lg px-3 py-2 text-xs font-mono text-white placeholder-slate-600 focus:border-px-cyan/50 focus:outline-none"
            />
          </div>
        </div>
        <button className="mt-4 px-4 py-2 bg-px-cyan/10 text-px-cyan text-xs font-mono rounded-lg border border-px-cyan/20 hover:bg-px-cyan/20 transition-all">
          SAVE CONFIGURATION
        </button>
      </div>
    </div>
  );
}
