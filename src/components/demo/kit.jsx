/**
 * Shared pieces for the service demos (bill review, contract review, records,
 * analytics, RAG, small-firm walkthrough). Each demo page is built from these
 * so they look and behave the same.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

export const fmt = (x) =>
  (x < 0 ? '-$' : '$') + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fmt0 = (x) => (x < 0 ? '-$' : '$') + Math.round(Math.abs(x)).toLocaleString('en-US');

export const fmtDate = (iso) => {
  try {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (_) {
    return iso;
  }
};

export const pct = (x, digits = 0) => `${(x * 100).toFixed(digits)}%`;

export const useIsWide = (q = '(min-width: 1024px)') => {
  const [wide, setWide] = useState(() => (typeof window !== 'undefined' ? window.matchMedia(q).matches : true));
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = (e) => setWide(e.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, [q]);
  return wide;
};

/** URL-backed state for a set of params, e.g. useParamState({ sample: 'a', tab: 'review' }, { sample: [...] }). */
export function useParamState(defaults, allowed = {}) {
  const [params, setParams] = useSearchParams();
  const state = {};
  for (const [k, d] of Object.entries(defaults)) {
    const v = params.get(k);
    state[k] = v != null && (!allowed[k] || allowed[k].includes(v)) ? v : d;
  }
  const set = (next) => {
    const p = new URLSearchParams(params);
    Object.entries(next).forEach(([k, v]) => (v == null || v === defaults[k] ? p.delete(k) : p.set(k, v)));
    setParams(p, { replace: true });
  };
  return [state, set];
}

export const Notice = ({ tone = 'info', title, children, action }) => {
  const tones = {
    danger: 'border-pen/40 bg-pen-soft text-ink',
    caution: 'border-caution/40 bg-caution-soft text-ink',
    info: 'border-ai/30 bg-ai-soft text-ink',
    good: 'border-ledger/40 bg-ledger-soft text-ink',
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

/** Page heading block used at the top of every demo. */
export const DemoIntro = ({ title, children }) => (
  <section className="wrap pt-10 sm:pt-14">
    <p className="text-sm text-muted">
      <Link to="/demos" className="hover:text-ink">Demos</Link>
    </p>
    <h1 className="mt-2 max-w-3xl text-4xl text-ink sm:text-5xl">{title}</h1>
    <div className="mt-4 prose-measure text-lg text-ink-2">{children}</div>
  </section>
);

/** Radio cards for choosing a sample document. */
export function SamplePicker({ label, samples, value, onChange, meta }) {
  const cols = samples.length >= 3 ? 'md:grid-cols-3' : samples.length === 2 ? 'md:grid-cols-2' : '';
  return (
    <fieldset className="mt-8">
      <legend className="sr-only">{label}</legend>
      <div className={`grid grid-cols-1 gap-3 ${cols}`}>
        {samples.map((s) => {
          const active = s.key === value;
          return (
            <label
              key={s.key}
              className={`relative cursor-pointer rounded-md border p-4 transition-colors ${
                active ? 'border-ink bg-panel shadow-[inset_0_3px_0_rgb(var(--pen))]' : 'border-rule bg-paper hover:border-ink/40'
              }`}
            >
              <input type="radio" name={label} value={s.key} checked={active} onChange={() => onChange(s.key)} className="sr-only" />
              {s.kind && <span className="block text-sm text-muted">{s.kind}</span>}
              <span className="mt-0.5 block font-serif text-lg font-semibold text-ink">{s.title}</span>
              {s.blurb && <span className="mt-1 block text-sm text-ink-2">{s.blurb}</span>}
              {meta && <span className="num mt-2 block font-mono text-sm text-ink-2">{meta(s)}</span>}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Accessible tab strip; `tabs` = [{id, label}]. */
export function DemoTabs({ tabs, value, onChange, label = 'Demo sections', children }) {
  const refs = useRef({});
  const onKey = (e, i) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    const next = tabs[(i + dir + tabs.length) % tabs.length];
    onChange(next.id);
    refs.current[next.id]?.focus();
  };
  return (
    <>
      <div role="tablist" aria-label={label} className="-mx-1 flex gap-1 overflow-x-auto border-b border-rule px-1">
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => { refs.current[t.id] = el; }}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={value === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={value === t.id ? 0 : -1}
            onClick={() => onChange(t.id)}
            onKeyDown={(e) => onKey(e, i)}
            className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-[15px] font-medium ${
              value === t.id ? 'border-pen text-ink' : 'border-transparent text-ink-2 hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${value}`} aria-labelledby={`tab-${value}`} className="pt-6">
        {children}
      </div>
    </>
  );
}

/** Numbered pipeline stages. stages = [{title, who, status: done|running|offline|waiting, detail}] */
export const Pipeline = ({ stages, label = 'Pipeline' }) => (
  <ol className="-mt-3 grid grid-cols-1 gap-x-6 sm:grid-cols-2" aria-label={label}>
    {stages.map((s, i) => {
      const dot = { done: 'bg-ledger', running: 'bg-ai animate-pulse', offline: 'bg-caution', waiting: 'bg-rule' }[s.status];
      return (
        <li key={s.title} className="flex gap-3 border-t border-rule py-3">
          <span className={`mt-1.5 h-2.5 w-2.5 flex-none rounded-full ${dot}`} aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink">
              <span className="text-muted">{i + 1}.</span> {s.title} <span className="font-normal text-muted">· {s.who}</span>
            </p>
            <p className="mt-0.5 text-sm text-ink-2" aria-live={s.status === 'running' ? 'polite' : undefined}>{s.detail}</p>
          </div>
        </li>
      );
    })}
  </ol>
);

const SOURCE = {
  rules: { label: 'Code', cls: 'bg-code-soft text-code' },
  code: { label: 'Code', cls: 'bg-code-soft text-code' },
  screen: { label: 'Screen', cls: 'bg-pen-soft text-pen' },
  claude: { label: 'Claude', cls: 'bg-ai-soft text-ai' },
  key: { label: 'Answer key', cls: 'bg-ink/[0.07] text-ink-2' },
  person: { label: 'Person', cls: 'bg-ledger-soft text-ledger' },
};

export const SourceBadge = ({ source }) => {
  const s = SOURCE[source] || { label: source, cls: 'bg-ink/[0.07] text-ink-2' };
  return <span className={`inline-flex rounded px-1.5 py-0.5 text-xs font-semibold ${s.cls}`}>{s.label}</span>;
};

/** Accept / reject pair. labels lets a demo rename them (e.g. "Fix" / "Leave"). */
export function DecisionButtons({ value, onChange, labels = ['Accept', 'Reject'], Icons }) {
  const [A, R] = Icons || [null, null];
  return (
    <div className="flex gap-2">
      <button
        type="button"
        aria-pressed={value === 'accept'}
        onClick={() => onChange('accept')}
        className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-sm font-semibold ${value === 'accept' ? 'border-ledger bg-ledger text-paper' : 'border-rule text-ink hover:border-ledger'}`}
      >
        {A && <A className="h-4 w-4" aria-hidden="true" />} {labels[0]}
      </button>
      <button
        type="button"
        aria-pressed={value === 'reject'}
        onClick={() => onChange('reject')}
        className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-sm font-semibold ${value === 'reject' ? 'border-ink-2 bg-ink-2 text-paper' : 'border-rule text-ink hover:border-ink-2'}`}
      >
        {R && <R className="h-4 w-4" aria-hidden="true" />} {labels[1]}
      </button>
    </div>
  );
}

/**
 * Precision / recall table.
 * rows = [{label, tp, fp, fn, note?}]
 */
export function ScoreTable({ rows, caption }) {
  const p = (r) => (r.tp + r.fp ? r.tp / (r.tp + r.fp) : null);
  const rc = (r) => (r.tp + r.fn ? r.tp / (r.tp + r.fn) : null);
  const show = (x) => (x == null ? '–' : `${Math.round(x * 100)}%`);
  return (
    <div className="overflow-x-auto rounded-md border border-rule bg-panel">
      <table className="w-full text-left text-[15px]">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="border-b border-rule bg-paper text-xs font-semibold text-muted">
          <tr>
            <th className="px-4 py-2 font-semibold">Step</th>
            <th className="px-4 py-2 text-right font-semibold">Caught</th>
            <th className="px-4 py-2 text-right font-semibold">Missed</th>
            <th className="px-4 py-2 text-right font-semibold">Wrong flags</th>
            <th className="px-4 py-2 text-right font-semibold" title="Of the issues in the answer key, how many were found">Recall</th>
            <th className="px-4 py-2 text-right font-semibold" title="Of the flags raised, how many were right">Precision</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-b border-rule last:border-0">
              <td className="px-4 py-2.5 text-ink">
                {r.label}
                {r.note && <span className="block text-xs text-muted">{r.note}</span>}
              </td>
              <td className="num px-4 py-2.5 text-right font-mono text-ink">{r.tp}</td>
              <td className={`num px-4 py-2.5 text-right font-mono ${r.fn ? 'text-pen' : 'text-ink'}`}>{r.fn}</td>
              <td className={`num px-4 py-2.5 text-right font-mono ${r.fp ? 'text-caution' : 'text-ink'}`}>{r.fp}</td>
              <td className="num px-4 py-2.5 text-right font-mono text-ink">{show(rc(r))}</td>
              <td className="num px-4 py-2.5 text-right font-mono text-ink">{show(p(r))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Text with highlighted spans. marks = [{start, end, id, tone: 'pen'|'ai'|'code'|'caution'|'ledger'}]
 * Overlaps are resolved by taking the first mark that covers a character.
 */
export function MarkedText({ text, marks = [], activeId, onSelect, className = '' }) {
  const sorted = [...marks].filter((m) => m.end > m.start).sort((a, b) => a.start - b.start || b.end - a.end);
  const parts = [];
  let at = 0;
  for (const m of sorted) {
    if (m.start < at) continue;
    if (m.start > at) parts.push({ text: text.slice(at, m.start) });
    parts.push({ text: text.slice(m.start, m.end), mark: m });
    at = m.end;
  }
  if (at < text.length) parts.push({ text: text.slice(at) });
  const tones = {
    pen: 'decoration-pen bg-pen-soft',
    ai: 'decoration-ai bg-ai-soft',
    code: 'decoration-code bg-code-soft',
    caution: 'decoration-caution bg-caution-soft',
    ledger: 'decoration-ledger bg-ledger-soft',
  };
  return (
    <span className={className}>
      {parts.map((p, i) =>
        p.mark ? (
          <mark
            key={i}
            id={`mark-${p.mark.id}`}
            onClick={onSelect ? () => onSelect(p.mark.id) : undefined}
            className={`rounded-sm px-0.5 text-ink underline decoration-2 underline-offset-4 ${tones[p.mark.tone] || tones.pen} ${
              onSelect ? 'cursor-pointer' : ''
            } ${activeId === p.mark.id ? 'outline outline-2 outline-offset-1 outline-ink' : ''}`}
          >
            {p.text}
          </mark>
        ) : (
          <React.Fragment key={i}>{p.text}</React.Fragment>
        )
      )}
    </span>
  );
}

/** Small key/value strip. items = [{label, value, tone?}] */
export const Figures = ({ items }) => (
  <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
    {items.map((it) => (
      <div key={it.label}>
        <dt className="text-sm text-muted">{it.label}</dt>
        <dd className={`num mt-0.5 font-mono text-xl ${it.tone === 'pen' ? 'text-pen' : it.tone === 'ledger' ? 'text-ledger' : it.tone === 'caution' ? 'text-caution' : 'text-ink'}`}>
          {it.value}
        </dd>
      </div>
    ))}
  </dl>
);

/** Closing panel on every demo. */
export const ClosingCTA = ({ question, service, secondary }) => (
  <section className="wrap mt-16">
    <div className="flex flex-col gap-4 border-t border-ink/40 pt-6 md:flex-row md:items-center md:justify-between">
      <p className="max-w-2xl font-serif text-2xl text-ink">{question}</p>
      <div className="flex flex-wrap gap-3">
        <Link to={`/book?service=${service}`} className="button-ink">Book a call</Link>
        {secondary || <Link to={`/services/${service}`} className="button-line">How engagements work</Link>}
      </div>
    </div>
  </section>
);

/** "Recorded run" line under the summary. */
export const RunNote = ({ ai, onRerun }) => {
  if (!ai || ai.status !== 'ready') return null;
  return (
    <p className="text-sm text-muted">
      {ai.origin === 'recorded' ? 'Recorded live run' : 'Live run'} on {fmtDate(ai.data.ranAt)} with {ai.data.cost?.model_label || ai.data.model}.{' '}
      {ai.origin === 'recorded' && onRerun && (
        <button type="button" onClick={onRerun} className="link-ink font-normal">Run it again live</button>
      )}
    </p>
  );
};

/**
 * Fetch an AI result for a built-in sample: a recorded run if one exists,
 * otherwise the cached sample-only endpoint. Returns {status, origin, data, reason}.
 */
export function useSampleRun(endpoint, sampleKey, recorded) {
  const [ai, setAi] = useState({ status: 'loading' });
  const req = useRef(0);
  const fetchLive = React.useCallback(async () => {
    const id = ++req.current;
    setAi({ status: 'loading' });
    try {
      const res = await fetch(`${endpoint}?sample=${encodeURIComponent(sampleKey)}`, { headers: { Accept: 'application/json' } });
      const data = await res.json().catch(() => ({}));
      if (id !== req.current) return;
      if (res.ok && data.mode === 'live') setAi({ status: 'ready', origin: 'live', data });
      else setAi({ status: 'offline', reason: data.reason || data.error || 'The AI step is not available right now.' });
    } catch (_) {
      if (id === req.current) setAi({ status: 'offline', reason: 'The AI step could not be reached.' });
    }
  }, [endpoint, sampleKey]);
  useEffect(() => {
    const r = recorded?.[sampleKey];
    if (r) {
      req.current++;
      setAi({ status: 'ready', origin: 'recorded', data: r });
    } else {
      fetchLive();
    }
  }, [sampleKey, recorded, fetchLive]);
  return [ai, fetchLive];
}

/** Modal dialog with a focus trap light enough for our use. */
export function Dialog({ open, onClose, title, children, wide }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    ref.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      prev?.focus?.();
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-6" onClick={onClose}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={`max-h-[90vh] w-full overflow-y-auto rounded-t-lg border border-rule bg-panel p-5 shadow-xl sm:rounded-lg ${wide ? 'max-w-4xl' : 'max-w-2xl'}`}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-2xl text-ink">{title}</h2>
          <button type="button" onClick={onClose} className="button-line px-3 py-1 text-sm">Close</button>
        </div>
        {children}
      </div>
    </div>
  );
}
