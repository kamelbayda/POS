import React, { useMemo, useState } from 'react';
import { Archive, ChevronDown, ChevronLeft } from 'lucide-react';
import type { SalesArchiveMonth } from '../../types';

/**
 * Reports: the sales history brought from the previous program (Aronium), as totals per month,
 * opening into the days of a month. Only daily totals are kept, so it stays light on a tablet.
 */
export function SalesArchivePanel({ archive, lang }: { archive: SalesArchiveMonth[]; lang: 'ar' | 'en' }) {
  const ar = lang === 'ar';
  const [open, setOpen] = useState<string | null>(null);
  const months = useMemo(() => [...archive].sort((a, b) => b.id.localeCompare(a.id)).map(m => {
    const t = m.days.reduce((acc, d) => ({
      invoices: acc.invoices + d.invoices, lbp: acc.lbp + d.salesLBP - (d.refundsLBP || 0), usd: acc.usd + d.salesUSD, cost: acc.cost + d.costUSD, refunds: acc.refunds + d.refundsUSD,
    }), { invoices: 0, lbp: 0, usd: 0, cost: 0, refunds: 0 });
    return { ...m, ...t };
  }), [archive]);
  if (!months.length) return null;
  const n = (v: number) => Math.round(v).toLocaleString('en-US');
  const usd = (v: number) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const monthName = (id: string) => {
    try { return new Date(id + '-15').toLocaleDateString(ar ? 'ar-LB' : 'en-GB', { month: 'long', year: 'numeric' }); } catch { return id; }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 text-right" id="sales-archive-panel">
      <h3 className="font-bold text-slate-800 text-base flex items-center gap-2 mb-1"><Archive className="w-5 h-5 text-slate-500" />{ar ? 'أرشيف المبيعات من Aronium' : 'Sales archive from Aronium'}</h3>
      <p className="text-[11px] text-slate-500 mb-3">{ar ? 'مجاميع كل شهر وكل يوم من البرنامج القديم. اكبس على الشهر لتشوف أيامو.' : 'Totals per month and per day from the previous program. Tap a month for its days.'}</p>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-slate-500 border-b border-slate-200">
              <th className="text-right py-2 font-bold">{ar ? 'الشهر' : 'Month'}</th>
              <th className="py-2 font-bold">{ar ? 'فواتير' : 'Receipts'}</th>
              <th className="py-2 font-bold">{ar ? 'المبيعات بعد المرتجع (ل.ل)' : 'Sales after refunds (LBP)'}</th>
              <th className="py-2 font-bold">{ar ? 'المبيعات ($)' : 'Sales ($)'}</th>
              <th className="py-2 font-bold">{ar ? 'الربح ($)' : 'Profit ($)'}</th>
            </tr>
          </thead>
          <tbody>
            {months.map(m => (
              <React.Fragment key={m.id}>
                <tr className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer" onClick={() => setOpen(open === m.id ? null : m.id)}>
                  <td className="py-2 font-bold text-slate-800 flex items-center gap-1">{open === m.id ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}{monthName(m.id)}</td>
                  <td className="py-2 text-center font-mono">{n(m.invoices)}</td>
                  <td className="py-2 text-center font-mono">{n(m.lbp)}</td>
                  <td className="py-2 text-center font-mono font-bold">{usd(m.usd - m.refunds)}</td>
                  <td className="py-2 text-center font-mono text-emerald-700">{usd(m.usd - m.refunds - m.cost)}</td>
                </tr>
                {open === m.id && [...m.days].sort((a, b) => b.date.localeCompare(a.date)).map(d => (
                  <tr key={d.date} className="bg-slate-50 text-slate-600 border-b border-slate-100">
                    <td className="py-1.5 pr-6 font-mono">{d.date}</td>
                    <td className="py-1.5 text-center font-mono">{n(d.invoices)}</td>
                    <td className="py-1.5 text-center font-mono">{n(d.salesLBP - (d.refundsLBP || 0))}</td>
                    <td className="py-1.5 text-center font-mono">{usd(d.salesUSD - d.refundsUSD)}</td>
                    <td className="py-1.5 text-center font-mono">{usd(d.salesUSD - d.refundsUSD - d.costUSD)}</td>
                  </tr>
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
