import React, { useEffect, useMemo, useState } from 'react';
import { FileText, Printer } from 'lucide-react';
import SEO from '../components/SEO';
import { ClosingCTA, DemoIntro, Dialog, Figures, useParamState } from '../components/demo/kit';
import { BarList, ColumnChart, Legend, LineChart, TableView } from '../components/analytics/charts';
import data from '../analytics/data.json';
import {
  applyFilter, byFirm, byMonth, byType, findings, headline, money, moneyK, monthName, monthShort, pctS, ratesByMonth,
} from '../analytics/model.mjs';

const PERIODS = [
  { id: '6', label: 'Last 6 months' },
  { id: '12', label: 'Last 12 months' },
  { id: '18', label: 'All 18 months' },
];
const SERIES = ['rgb(var(--series-1))', 'rgb(var(--series-2))', 'rgb(var(--series-3))'];

const Panel = ({ title, sub, children, className = '' }) => (
  <section className={`rounded-md border border-rule bg-panel p-4 sm:p-5 ${className}`}>
    <h2 className="font-sans text-[16px] font-semibold text-ink">{title}</h2>
    {sub && <p className="mt-0.5 text-sm text-muted">{sub}</p>}
    <div className="mt-4">{children}</div>
  </section>
);

function Report({ open, onClose, data: d, sel, scope }) {
  const h = headline(sel);
  const firms = byFirm(d, sel).slice(0, 6);
  const types = byType(d, sel);
  const notes = findings(d, sel);
  const print = () => {
    document.body.classList.add('printing-report');
    window.print();
    setTimeout(() => document.body.classList.remove('printing-report'), 500);
  };
  return (
    <Dialog open={open} onClose={onClose} title="Leadership report" wide>
      <div className="print-report rounded border border-rule bg-panel p-6 text-ink">
        <p className="text-sm text-muted">Ridgeline Mutual (fictional) · Litigation Management</p>
        <h3 className="mt-1 text-2xl">Legal spend, {scope}</h3>
        <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            ['Billed', money(h.billed)],
            ['Paid', money(h.paid)],
            ['Saved in review', `${money(h.cut)} (${pctS(h.savingsRate, 1)})`],
            ['Blended rate', `${money(h.blended)}/hr`],
          ].map(([k, v]) => (
            <div key={k}><dt className="text-xs text-muted">{k}</dt><dd className="num mt-0.5 font-mono text-[17px]">{v}</dd></div>
          ))}
        </dl>
        <h4 className="mt-6 font-sans text-sm font-semibold">What stands out</h4>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] text-ink-2">{notes.map((n) => <li key={n}>{n}</li>)}</ul>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <table className="w-full text-left text-[14px]">
            <caption className="mb-1 text-left text-sm font-semibold">Top firms</caption>
            <thead className="text-xs text-muted"><tr><th className="py-1 font-semibold">Firm</th><th className="py-1 text-right font-semibold">Billed</th><th className="py-1 text-right font-semibold">Saved</th></tr></thead>
            <tbody>{firms.map((f) => <tr key={f.f} className="border-t border-rule"><td className="py-1">{f.name}</td><td className="num py-1 text-right font-mono">{moneyK(f.billed)}</td><td className="num py-1 text-right font-mono">{pctS(f.savingsRate, 1)}</td></tr>)}</tbody>
          </table>
          <table className="w-full text-left text-[14px]">
            <caption className="mb-1 text-left text-sm font-semibold">By matter type</caption>
            <thead className="text-xs text-muted"><tr><th className="py-1 font-semibold">Type</th><th className="py-1 text-right font-semibold">Billed</th><th className="py-1 text-right font-semibold">Share</th></tr></thead>
            <tbody>{types.map((t) => <tr key={t.t} className="border-t border-rule"><td className="py-1">{t.name}</td><td className="num py-1 text-right font-mono">{moneyK(t.billed)}</td><td className="num py-1 text-right font-mono">{pctS(t.billed / h.billed)}</td></tr>)}</tbody>
          </table>
        </div>
        <p className="mt-6 text-xs text-muted">Built automatically from e-billing data. Findings are written by code from the figures above. All firms and figures are fictional.</p>
      </div>
      <div className="no-print mt-4 flex gap-2">
        <button type="button" onClick={print} className="button-ink px-4 py-2 text-sm"><Printer className="h-4 w-4" aria-hidden="true" /> Print or save as PDF</button>
      </div>
    </Dialog>
  );
}

export default function AnalyticsDemo() {
  const [state, set] = useParamState(
    { period: '12', type: '-1', firm: '-1' },
    {
      period: PERIODS.map((p) => p.id),
      type: ['-1', ...data.types.map((_, i) => String(i))],
      firm: ['-1', ...data.firms.map((_, i) => String(i))],
    }
  );
  const [reportOpen, setReportOpen] = useState(false);
  const n = data.months.length;
  const from = n - Number(state.period);
  const to = n - 1;
  const type = Number(state.type);
  const firm = Number(state.firm);

  const sel = useMemo(() => applyFilter(data, { from, to, type, firm }), [from, to, type, firm]);
  const selNoFirm = useMemo(() => applyFilter(data, { from, to, type }), [from, to, type]);
  const h = useMemo(() => headline(sel), [sel]);
  const months = useMemo(() => byMonth(data, sel), [sel]);
  const firms = useMemo(() => byFirm(data, selNoFirm), [selNoFirm]);
  const types = useMemo(() => byType(data, applyFilter(data, { from, to, firm })), [from, to, firm]);
  const rates = useMemo(() => ratesByMonth(data, sel), [sel]);
  const notes = useMemo(() => findings(data, sel), [sel]);
  const update = data.months.indexOf(data.guidelineUpdate) - from;

  useEffect(() => {
    if (firm >= 0 && !firms.some((f) => f.f === firm)) set({ firm: '-1' });
  }, [firm, firms, set]);

  const scope = [
    `${monthName(data.months[from], false)} to ${monthName(data.months[to], false)}`,
    type >= 0 ? data.types[type] : null,
    firm >= 0 ? data.firms[firm] : null,
  ].filter(Boolean).join(', ');

  const panelShare = firms.reduce((a, f) => a + f.partnerHours, 0) / Math.max(1, firms.reduce((a, f) => a + f.hours, 0));
  const select = 'rounded-md border border-rule bg-panel px-3 py-2 text-[15px] text-ink focus:border-ai focus:outline-none';

  return (
    <div className="pb-20">
      <SEO
        title="Legal Spend Analytics Demo"
        description="Explore 18 months of a fictional insurer's panel counsel spend: spend by firm and matter type, rate creep, staffing mix, invoice timing, review savings, and a one-page leadership report."
        canonical="/analytics"
      />
      <DemoIntro title="Where the legal dollars went, in one screen">
        <p>
          Eighteen months of e-billing data for Ridgeline Mutual, the fictional carrier in the other demos: {data.firms.length} panel firms, six
          matter types, every invoice line rolled up. Filter it, click a firm, and print the one-page report leadership would get.
        </p>
      </DemoIntro>

      <section className="wrap mt-8">
        <div className="flex flex-col gap-3 rounded-md border border-rule bg-paper p-3 sm:flex-row sm:flex-wrap sm:items-center">
          <div role="radiogroup" aria-label="Period" className="inline-flex rounded-md border border-rule bg-panel p-1">
            {PERIODS.map((p) => (
              <button key={p.id} type="button" role="radio" aria-checked={state.period === p.id} onClick={() => set({ period: p.id })}
                className={`rounded px-3 py-1.5 text-sm font-semibold ${state.period === p.id ? 'bg-ink text-paper' : 'text-ink-2 hover:text-ink'}`}>
                {p.label}
              </button>
            ))}
          </div>
          <label className="sr-only" htmlFor="f-type">Matter type</label>
          <select id="f-type" className={select} value={state.type} onChange={(e) => set({ type: e.target.value })}>
            <option value="-1">All matter types</option>
            {data.types.map((t, i) => <option key={t} value={i}>{t}</option>)}
          </select>
          <label className="sr-only" htmlFor="f-firm">Firm</label>
          <select id="f-firm" className={select} value={state.firm} onChange={(e) => set({ firm: e.target.value })}>
            <option value="-1">All firms</option>
            {firms.map((f) => <option key={f.f} value={f.f}>{f.name}</option>)}
          </select>
          {(type >= 0 || firm >= 0) && (
            <button type="button" onClick={() => set({ type: '-1', firm: '-1' })} className="text-sm font-semibold text-ink-2 underline underline-offset-4 hover:text-ink">Clear filters</button>
          )}
          <button type="button" onClick={() => setReportOpen(true)} className="button-ink px-4 py-2 text-sm sm:ml-auto">
            <FileText className="h-4 w-4" aria-hidden="true" /> Leadership report
          </button>
        </div>
        <p className="mt-2 text-sm text-muted" aria-live="polite">Showing {scope}.</p>
      </section>

      <section className="wrap mt-6">
        <div className="rounded-md border border-rule bg-panel p-5">
          <Figures
            items={[
              { label: 'Billed', value: moneyK(h.billed) },
              { label: 'Saved in review', value: `${moneyK(h.cut)} · ${pctS(h.savingsRate, 1)}`, tone: 'pen' },
              { label: 'Blended rate', value: `$${Math.round(h.blended)}/hr` },
              { label: 'Days from work to invoice', value: Math.round(h.lag), tone: h.lag > 45 ? 'caution' : undefined },
            ]}
          />
          {notes.length > 0 && (
            <div className="mt-5 border-t border-rule pt-4">
              <p className="text-sm font-semibold text-ink">What stands out</p>
              <ul className="mt-2 space-y-1.5 text-[15px] text-ink-2">
                {notes.map((t) => <li key={t} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-pen" aria-hidden="true" />{t}</li>)}
              </ul>
              <p className="mt-2 text-xs text-muted">Written by code from the figures in this view, not by AI.</p>
            </div>
          )}
        </div>
      </section>

      <section className="wrap mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Panel title="Billed by month, and what review cut" sub="Each column is the month's billed fees. The red cap is what review took off." className="lg:col-span-2">
          <Legend items={[{ label: 'Paid', color: SERIES[0] }, { label: 'Cut in review', color: 'rgb(var(--pen))' }]} />
          <div className="mt-3">
            <ColumnChart
              title="Billed fees by month, split into paid and cut in review"
              rows={months.map((m) => ({ label: m.label, tick: monthShort(m.label), parts: { paid: m.paid, cut: m.cut } }))}
              keys={[{ key: 'paid', color: SERIES[0] }, { key: 'cut', color: 'rgb(var(--pen))' }]}
              format={(v) => moneyK(v)}
              tooltip={(r) => (
                <>
                  <p className="font-semibold">{monthName(r.label)}</p>
                  <p className="flex justify-between gap-3"><span>Billed</span><span className="num font-mono">{money(r.parts.paid + r.parts.cut)}</span></p>
                  <p className="flex justify-between gap-3"><span>Cut in review</span><span className="num font-mono">{money(r.parts.cut)}</span></p>
                </>
              )}
            />
          </div>
          <TableView caption="Billed and cut by month" head={['Month', 'Billed', 'Cut', 'Paid']} rows={months.map((m) => [monthName(m.label, false), money(m.billed), money(m.cut), money(m.paid)])} />
        </Panel>

        <Panel title="Review savings rate" sub={update > 0 && update < months.length ? `Dashed line: the ${monthName(data.guidelineUpdate)} guideline update.` : 'Share of billed fees cut in review.'}>
          <LineChart
            title="Share of billed fees cut in review, by month"
            labels={months.map((m) => m.label)}
            ticksLabel={monthShort}
            series={[{ key: 'rate', label: 'Saved', color: 'rgb(var(--pen))', values: months.map((m) => (m.billed ? m.rate : null)) }]}
            format={(v) => pctS(v, 1)}
            mark={update}
            yMin={0}
          />
          <TableView caption="Savings rate by month" head={['Month', 'Saved']} rows={months.map((m) => [monthName(m.label, false), pctS(m.rate, 1)])} />
        </Panel>

        <Panel title="Average billed rate by timekeeper" sub={`Dashed lines are the approved panel rates ($${data.panelRates.join(', $')}). Pick Harlan, Pruitt & Moss in the firm filter to see one firm's rates jump.`}>
          <Legend items={rates.map((r, i) => ({ label: r.label, color: SERIES[i] }))} />
          <div className="mt-3">
            <LineChart
              title="Average billed hourly rate by timekeeper class, by month"
              labels={months.map((m) => m.label)}
              ticksLabel={monthShort}
              series={rates.map((r, i) => ({ key: r.key, label: r.label, color: SERIES[i], values: r.values }))}
              refs={rates.map((r, i) => ({ y: r.panel, label: `${r.label} panel rate`, color: SERIES[i] }))}
              format={(v, axis) => (axis ? `$${Math.round(v)}` : `$${v.toFixed(0)}`)}
            />
          </div>
          <TableView caption="Average billed rate by month" head={['Month', ...rates.map((r) => r.label)]} rows={months.map((m, i) => [monthName(m.label, false), ...rates.map((r) => (r.values[i] == null ? '–' : `$${r.values[i].toFixed(2)}`))])} />
        </Panel>

        <Panel title="Spend by firm" sub="Click a firm to filter the whole page to it.">
          <BarList
            rows={firms.slice(0, 12).map((f) => ({ id: f.f, label: f.name, value: f.billed, flag: f.overPanel > 1000 ? 'Bills above panel rates' : null }))}
            format={moneyK}
            selected={firm}
            onSelect={(id) => set({ firm: String(firm === id ? -1 : id) })}
          />
          {firms.length > 12 && <p className="mt-2 text-xs text-muted">Top 12 of {firms.length}. The table has all of them.</p>}
          <p className="mt-2 text-xs text-muted"><span className="text-pen">●</span> bills above the approved panel rates.</p>
          <TableView caption="Spend by firm" head={['Firm', 'Billed', 'Saved', 'Over panel rates']} rows={firms.map((f) => [f.name, money(f.billed), pctS(f.savingsRate, 1), money(f.overPanel)])} />
        </Panel>

        <Panel title="Spend by matter type" sub="Click a type to filter the page.">
          <BarList
            rows={types.map((t) => ({ id: t.t, label: t.name, value: t.billed }))}
            format={moneyK}
            selected={type}
            onSelect={(id) => set({ type: String(type === id ? -1 : id) })}
          />
          <TableView caption="Spend by matter type" head={['Matter type', 'Billed', 'Hours']} rows={types.map((t) => [t.name, money(t.billed), Math.round(t.hours).toLocaleString()])} />
        </Panel>

        <Panel title="Partner share of hours" sub={`Panel average ${pctS(panelShare)}. Higher means more expensive staffing for the same work.`}>
          <BarList
            rows={[...firms].sort((a, b) => b.partnerShare - a.partnerShare).slice(0, 10).map((f) => ({ id: f.f, label: f.name, value: f.partnerShare }))}
            format={(v) => pctS(v)}
            max={0.6}
            selected={firm}
            onSelect={(id) => set({ firm: String(firm === id ? -1 : id) })}
            color="rgb(var(--series-2))"
          />
          <TableView caption="Partner share by firm" head={['Firm', 'Partner share', 'Hours']} rows={firms.map((f) => [f.name, pctS(f.partnerShare, 1), Math.round(f.hours).toLocaleString()])} />
        </Panel>

        <Panel title="Days from work to invoice" sub="Late invoices hide exposure from reserves and make review harder.">
          <BarList
            rows={[...firms].sort((a, b) => b.lag - a.lag).slice(0, 10).map((f) => ({ id: f.f, label: f.name, value: f.lag }))}
            format={(v) => `${Math.round(v)} days`}
            selected={firm}
            onSelect={(id) => set({ firm: String(firm === id ? -1 : id) })}
            color="rgb(var(--series-3))"
          />
          <TableView caption="Invoice lag by firm" head={['Firm', 'Average days', 'Invoices']} rows={firms.map((f) => [f.name, Math.round(f.lag), f.invoices])} />
        </Panel>
      </section>

      <section className="wrap mt-6">
        <p className="prose-measure text-sm text-muted">
          All firms and figures are synthetic, generated with a few patterns planted for you to find. Client dashboards are delivered in Power BI or
          Tableau, fed directly from your e-billing, matter, and claims systems.
        </p>
      </section>

      <Report open={reportOpen} onClose={() => setReportOpen(false)} data={data} sel={sel} scope={scope} />
      <ClosingCTA question="Want this view of your own legal spend, refreshed every month without a spreadsheet?" service="legal-operations-analytics" />
    </div>
  );
}
