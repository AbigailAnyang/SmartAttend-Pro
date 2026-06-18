import { AlertCircle, CheckCircle, Info, XCircle } from 'lucide-react';

const config = {
  success: { icon: CheckCircle, bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200' },
  error: { icon: XCircle, bg: 'bg-red-50', text: 'text-red-800', border: 'border-red-200' },
  warning: { icon: AlertCircle, bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200' },
  info: { icon: Info, bg: 'bg-blue-50', text: 'text-blue-800', border: 'border-blue-200' },
};

export default function Alert({ type = 'info', message, onClose }) {
  if (!message) return null;
  const { icon: Icon, bg, text, border } = config[type];

  return (
    <div className={`flex items-center gap-3 rounded-xl border ${border} ${bg} px-4 py-3 ${text}`}>
      <Icon size={18} className="shrink-0" />
      <p className="flex-1 text-sm font-medium">{message}</p>
      {onClose && (
        <button onClick={onClose} className="shrink-0 opacity-60 hover:opacity-100">
          ×
        </button>
      )}
    </div>
  );
}
