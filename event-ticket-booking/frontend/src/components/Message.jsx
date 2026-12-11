const TONES = {
  error: 'border-rose-400/30 bg-rose-500/10 text-rose-200',
  success: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
};

export default function Message({ tone = 'error', children }) {
  if (!children) return null;
  return (
    <p role="alert" className={`mb-4 rounded-xl border px-4 py-3 text-sm ${TONES[tone]}`}>
      {children}
    </p>
  );
}
