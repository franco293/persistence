import { useState, useEffect } from 'react';
import { Shield, X } from 'lucide-react';

export default function ConsentBanner({ onAccept, onDecline }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = sessionStorage.getItem('px_consent');
    if (!consent) setVisible(true);
  }, []);

  if (!visible) return null;

  const accept = () => {
    sessionStorage.setItem('px_consent', 'true');
    setVisible(false);
    onAccept?.();
  };

  const decline = () => {
    sessionStorage.setItem('px_consent', 'false');
    setVisible(false);
    onDecline?.();
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[9999] bg-px-surface/95 backdrop-blur-xl border-t border-px-border px-6 py-4">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Shield className="w-5 h-5 text-px-green flex-shrink-0" />
          <p className="text-xs text-slate-300">
            This site uses <span className="text-px-cyan font-medium">PersistencX</span> behavioral analytics to personalize your experience.
            We track mouse movement and scroll patterns — never personal information.{' '}
            <a href="/privacy" className="text-px-cyan underline">Privacy Policy</a>
          </p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <button
            onClick={decline}
            className="px-4 py-2 text-xs font-mono text-slate-400 border border-px-border rounded-lg hover:text-white transition-all"
          >
            Decline
          </button>
          <button
            onClick={accept}
            className="px-4 py-2 text-xs font-mono bg-px-cyan text-px-bg font-bold rounded-lg hover:bg-px-cyan/80 transition-all"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
