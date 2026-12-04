/**
 * Small hand-rolled SVG charts for the analytics demo, following the site's
 * chart rules: one axis, thin marks, 4px rounded data ends, 2px gaps,
 * hairline grid, a legend for 2+ series, a hover layer, and a table view.
 */
import React, { useEffect, useRef, useState } from 'react';

export function useWidth() {
  const ref = useRef(null);
  const [w, setW] = useState(600);
  useEffect(() => {
    if (!ref.current) return undefined;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.floor(e.contentRect.width))));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

export function niceTicks(max, count = 4) {
  if (max <= 0) return [0, 1];
  const raw = max / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((x) => x * mag).find((x) => x >= raw);
  const ticks = [];
  for (let v = 0; v <= max + step * 0.001; v += step) ticks.push(v);
  if (ticks[ticks.length - 1] < max) ticks.push(ticks[ticks.length - 1] + step);
  return ticks;
}

const Tip = ({ x, y, w, children }) => (
  <div
    className="pointer-events-none absolute z-10 min-w-[10rem] rounded-md border border-rule bg-panel px-3 py-2 text-[13px] text-ink shadow-lg"
    style={{ left: Math.min(Math.max(0, x - 80), w - 170), top: Math.max(0, y - 8), transform: 'translateY(-100%)' }}
    role="status"
  >
    {children}
  </div>
);

export const Legend = ({ items }) => (
  <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-2">
    {items.map((it) => (
      <li key={it.label} className="flex items-center gap-1.5">
        <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: it.color }} aria-hidden="true" />
        {it.label}
      </li>
    ))}
  </ul>
);

/** Stacked columns. rows = [{label, tick, parts: {key: value}}], keys = [{key, label, color}] */
export function ColumnChart({ rows, keys, format, height = 220, title, tooltip }) {
  const [ref, w] = useWidth();
  const [hover, setHover] = useState(null);
  const left = 52;
  const bottom = 26;
  const top = 8;
  const totals = rows.map((r) => keys.reduce((a, k) => a + (r.parts[k.key] || 0), 0));
  const ticks = niceTicks(Math.max(...totals, 1));
  const max = ticks[ticks.length - 1];
  const plotW = w - left - 8;
  const band = plotW / rows.length;
  const bw = Math.min(24, band * 0.62);
  const y = (v) => top + (height - top - bottom) * (1 - v / max);
  const every = Math.ceil(rows.length / Math.max(1, Math.floor(plotW / 44)));
  return (
    <div ref={ref} className="relative">
      <svg width={w} height={height} role="img" aria-label={title} onMouseLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={left} x2={w - 8} y1={y(t)} y2={y(t)} stroke="rgb(var(--rule))" strokeWidth="1" />
            <text x={left - 8} y={y(t) + 4} textAnchor="end" fontSize="11.5" fill="rgb(var(--muted))">{format(t, true)}</text>
          </g>
        ))}
        {rows.map((r, i) => {
          const cx = left + band * i + band / 2;
          let acc = 0;
          const segs = keys.map((k, j) => {
            const v = r.parts[k.key] || 0;
            const y0 = y(acc);
            acc += v;
            const y1 = y(acc);
            const isTop = j === keys.length - 1 || keys.slice(j + 1).every((kk) => !(r.parts[kk.key] > 0));
            const h = Math.max(0, y0 - y1 - (j > 0 ? 2 : 0));
            if (h <= 0) return null;
            const rx = isTop ? Math.min(4, h / 2) : 0;
            const x = cx - bw / 2;
            const yy = y1;
            const d = rx
              ? `M${x},${yy + h} V${yy + rx} Q${x},${yy} ${x + rx},${yy} H${x + bw - rx} Q${x + bw},${yy} ${x + bw},${yy + rx} V${yy + h} Z`
              : `M${x},${yy + h} V${yy} H${x + bw} V${yy + h} Z`;
            return <path key={k.key} d={d} fill={k.color} opacity={hover == null || hover === i ? 1 : 0.55} />;
          });
          return (
            <g key={r.label}>
              {segs}
              <rect x={left + band * i} y={top} width={band} height={height - top - bottom} fill="transparent" onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} />
              {i % every === 0 && <text x={cx} y={height - 8} textAnchor="middle" fontSize="11.5" fill="rgb(var(--muted))">{r.tick}</text>}
            </g>
          );
        })}
      </svg>
      {hover != null && (
        <Tip x={left + band * hover + band / 2} y={y(totals[hover])} w={w}>
          {tooltip(rows[hover])}
        </Tip>
      )}
    </div>
  );
}

/** Lines over the same x labels. series = [{key, label, color, values}], refs = [{y, label}] */
export function LineChart({ labels, ticksLabel, series, refs = [], format, height = 240, title, mark, yMin }) {
  const [ref, w] = useWidth();
  const [hover, setHover] = useState(null);
  const left = 52;
  const right = 118;
  const top = 12;
  const bottom = 26;
  const vals = series.flatMap((s) => s.values).concat(refs.map((r) => r.y)).filter((v) => v != null);
  const lo = yMin ?? Math.min(...vals);
  const hi = Math.max(...vals);
  const span = Math.max(hi - (yMin ?? lo), hi * 0.04, 1e-6);
  const mag = 10 ** Math.floor(Math.log10(span / 4));
  const stepN = [1, 2, 2.5, 5, 10].map((v) => v * mag).find((v) => v >= span / 4);
  const min = yMin ?? Math.max(0, Math.floor((lo - stepN * 0.5) / stepN) * stepN);
  const max = Math.ceil((hi + stepN * 0.3) / stepN) * stepN;
  const plotW = w - left - right;
  const x = (i) => left + (labels.length === 1 ? plotW / 2 : (plotW * i) / (labels.length - 1));
  const y = (v) => top + (height - top - bottom) * (1 - (v - min) / (max - min));
  const ticks = [];
  for (let v = min; v <= max + stepN * 0.001; v += stepN) ticks.push(v);
  const every = Math.ceil(labels.length / Math.max(1, Math.floor(plotW / 44)));
  const onMove = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - box.left - left) / plotW) * (labels.length - 1));
    setHover(Math.min(labels.length - 1, Math.max(0, i)));
  };
  const lastIdx = (s) => s.values.reduce((a, v, i) => (v != null ? i : a), -1);
  // Keep end labels from colliding.
  const ends = series.map((s) => ({ s, y: y(s.values[lastIdx(s)]) })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 14) ends[i].y = ends[i - 1].y + 14;
  return (
    <div ref={ref} className="relative">
      <svg width={w} height={height} role="img" aria-label={title} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={left} x2={w - right} y1={y(t)} y2={y(t)} stroke="rgb(var(--rule))" strokeWidth="1" />
            <text x={left - 8} y={y(t) + 4} textAnchor="end" fontSize="11.5" fill="rgb(var(--muted))">{format(t, true)}</text>
          </g>
        ))}
        {labels.map((l, i) => i % every === 0 && <text key={l} x={x(i)} y={height - 8} textAnchor="middle" fontSize="11.5" fill="rgb(var(--muted))">{ticksLabel ? ticksLabel(l) : l}</text>)}
        {mark != null && mark >= 0 && mark < labels.length && (
          <g>
            <line x1={x(mark)} x2={x(mark)} y1={top} y2={height - bottom} stroke="rgb(var(--ink-2))" strokeWidth="1" strokeDasharray="3 3" />
          </g>
        )}
        {refs.map((r) => (
          <g key={r.label}>
            <line x1={left} x2={w - right} y1={y(r.y)} y2={y(r.y)} stroke={r.color || 'rgb(var(--ink-2))'} strokeWidth="1" strokeDasharray="4 3" opacity="0.8" />
          </g>
        ))}
        {series.map((s) => {
          const pts = s.values.map((v, i) => (v == null ? null : [x(i), y(v)]));
          let d = '';
          pts.forEach((p, i) => { if (p) d += `${d && pts[i - 1] ? 'L' : 'M'}${p[0]},${p[1]}`; });
          const li = lastIdx(s);
          return (
            <g key={s.key}>
              <path d={d} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
              {li >= 0 && <circle cx={x(li)} cy={y(s.values[li])} r="4" fill={s.color} stroke="rgb(var(--panel))" strokeWidth="2" />}
            </g>
          );
        })}
        {ends.map(({ s, y: ly }) => (
          <text key={s.key} x={w - right + 10} y={ly + 4} fontSize="12" fill="rgb(var(--ink))">
            {s.label} {format(s.values[lastIdx(s)])}
          </text>
        ))}
        {hover != null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={top} y2={height - bottom} stroke="rgb(var(--ink-2))" strokeWidth="1" opacity="0.5" />
            {series.map((s) => s.values[hover] != null && <circle key={s.key} cx={x(hover)} cy={y(s.values[hover])} r="4" fill={s.color} stroke="rgb(var(--panel))" strokeWidth="2" />)}
          </g>
        )}
      </svg>
      {hover != null && (
        <Tip x={x(hover)} y={top + 40} w={w}>
          <p className="font-semibold">{labels[hover]}</p>
          {series.map((s) => (
            <p key={s.key} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5"><span className="inline-block h-2 w-2 rounded-full" style={{ background: s.color }} />{s.label}</span>
              <span className="num font-mono">{s.values[hover] == null ? '–' : format(s.values[hover])}</span>
            </p>
          ))}
          {refs.map((r) => <p key={r.label} className="text-muted">{r.label}: {format(r.y)}</p>)}
        </Tip>
      )}
    </div>
  );
}

/** Ranked horizontal bars in HTML. rows = [{id, label, value, note, flag}] */
export function BarList({ rows, format, selected, onSelect, max: maxIn, color = 'rgb(var(--series-1))' }) {
  const max = maxIn || Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className="space-y-1">
      {rows.map((r) => {
        const active = selected === r.id;
        const Tag = onSelect ? 'button' : 'div';
        return (
          <li key={r.id}>
            <Tag
              {...(onSelect ? { type: 'button', onClick: () => onSelect(r.id), 'aria-pressed': active } : {})}
              className={`grid w-full grid-cols-[minmax(7rem,11rem)_1fr_4.5rem] items-center gap-3 rounded px-1 py-1 text-left text-[14px] ${onSelect ? 'hover:bg-ink/[0.04]' : ''} ${active ? 'bg-ai-soft' : ''}`}
            >
              <span className={`truncate ${active ? 'font-semibold text-ink' : 'text-ink-2'}`} title={r.label}>
                {r.label}
                {r.flag && <span className="ml-1 text-pen" title={r.flag}>●</span>}
              </span>
              <span className="relative h-3.5">
                <span className="absolute inset-y-0 left-0 rounded-r" style={{ width: `${Math.max(1, (r.value / max) * 100)}%`, background: color, opacity: selected == null || selected < 0 || active ? 1 : 0.45 }} />
              </span>
              <span className="num text-right font-mono text-[13px] text-ink">{format(r.value)}</span>
            </Tag>
          </li>
        );
      })}
    </ul>
  );
}

/** A collapsible table view for any chart. */
export const TableView = ({ head, rows, caption }) => (
  <details className="mt-3 text-sm">
    <summary className="cursor-pointer text-ink-2 hover:text-ink">Show as a table</summary>
    <div className="mt-2 max-h-72 overflow-auto rounded border border-rule">
      <table className="w-full text-left">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 bg-paper text-xs text-muted"><tr>{head.map((h) => <th key={h} className="px-3 py-1.5 font-semibold">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-rule">{r.map((c, j) => <td key={j} className={`px-3 py-1.5 ${j ? 'num font-mono' : ''}`}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </details>
);
