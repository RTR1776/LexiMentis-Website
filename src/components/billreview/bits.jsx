import React from 'react';

export const fmt = (x) =>
  (x < 0 ? '-$' : '$') + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fmtHours = (h) => (Number.isInteger(h * 10) ? h.toFixed(1) : String(h));

const SOURCE = {
  rules: { label: 'Code', cls: 'bg-code-soft text-code' },
  screen: { label: 'Screen', cls: 'bg-pen-soft text-pen' },
  claude: { label: 'Claude', cls: 'bg-ai-soft text-ai' },
  key: { label: 'Answer key', cls: 'bg-ink/[0.07] text-ink-2' },
};

export const SourceBadge = ({ source }) => {
  const s = SOURCE[source] || { label: source, cls: 'bg-ink/[0.07] text-ink-2' };
  return <span className={`inline-flex rounded px-1.5 py-0.5 text-xs font-semibold ${s.cls}`}>{s.label}</span>;
};

const CONF = {
  certain: 'Exact',
  high: 'High confidence',
  medium: 'Medium confidence',
  low: 'Low confidence',
};

export const Confidence = ({ value }) =>
  CONF[value] ? (
    <span className={`text-xs ${value === 'medium' || value === 'low' ? 'font-semibold text-caution' : 'text-muted'}`}>{CONF[value]}</span>
  ) : null;

export const Cite = ({ refText }) =>
  refText ? <span className="font-mono text-xs text-pen">{refText === 'Security' ? 'Security' : `§${refText}`}</span> : null;

export const Notice = ({ tone = 'info', title, children, action }) => {
  const tones = {
    danger: 'border-pen/40 bg-pen-soft text-ink',
    caution: 'border-caution/40 bg-caution-soft text-ink',
    info: 'border-ai/30 bg-ai-soft text-ink',
  };
  return (
    <div className={`flex flex-col gap-2 rounded-md border px-4 py-3 sm:flex-row sm:items-start sm:justify-between ${tones[tone]}`} role={tone === 'danger' ? 'alert' : 'status'}>
      <div>
        {title && <p className="font-semibold">{title}</p>}
        <div className="text-[15px] text-ink-2">{children}</div>
      </div>
      {action}
    </div>
  );
};
