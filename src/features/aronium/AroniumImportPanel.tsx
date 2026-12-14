import React, { useRef, useState } from 'react';
import { Database, Download, FileUp, Loader2 } from 'lucide-react';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import type { Category, Customer, Invoice, Product, PurchaseInvoice, Supplier } from '../../types';
import { AroniumPlan, loadSql, planAroniumImport, readAronium } from './aronium';

interface Props {
  lang: 'ar' | 'en';
  exchangeRate: number;
  current: { products: Product[]; categories: Category[]; customers: Customer[]; suppliers: Supplier[]; invoices: Invoice[]; purchases: PurchaseInvoice[] };
  /** Saves the plan's lists (products, categories, customers, suppliers, receipts, purchases, archive). */
  onApply: (plan: AroniumPlan) => void;
  showToast: (type: 'success' | 'error' | 'warning', message: string) => void;
}

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

/**
 * Settings → "Move from Aronium": pick Aronium's database file, see what will come in, then
 * import. The file is read inside the browser; nothing is uploaded. A backup of the current
 * lists is downloaded first, so the import can be undone by restoring it.
 */
export function AroniumImportPanel({ lang, exchangeRate, current, onApply, showToast }: Props) {
  const ar = lang === 'ar';
  const fileRef = useRef<HTMLInputElement>(null);
  const [rate, setRate] = useState(String(exchangeRate || 90000));
  const [busy, setBusy] = useState(false);
  const [plan, setPlan] = useState<AroniumPlan | null>(null);
  const [fileName, setFileName] = useState('');
  const [done, setDone] = useState(false);

  const read = async (file: File) => {
    const r = parseFloat(rate);
    if (!(r > 0)) { showToast('error', ar ? 'اكتب سعر الصرف أول.' : 'Enter the exchange rate first.'); return; }
    setBusy(true); setPlan(null); setDone(false); setFileName(file.name);
    try {
      const SQL = await loadSql(() => wasmUrl);
      const bytes = new Uint8Array(await file.arrayBuffer());
      // let the spinner paint before the heavy read
      await new Promise(res => setTimeout(res, 50));
      const snap = readAronium(SQL, bytes);
      setPlan(planAroniumImport(snap, current, r));
    } catch (err) {
      console.error(err);
      showToast('error', (err as Error)?.message === 'not_aronium'
        ? (ar ? 'هيدا الملف مش داتا Aronium. اختار ملف pos.db أو النسخة الاحتياطية .db' : 'This is not an Aronium database. Pick pos.db or its .db backup.')
        : (ar ? 'ما قدرنا نقرا الملف.' : 'Could not read the file.'));
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const backupNow = () => {
    const blob = new Blob([JSON.stringify({ savedAt: new Date().toISOString(), ...current }, null, 0)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `beecash-backup-before-aronium-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  const apply = () => {
    if (!plan) return;
    if (!window.confirm(ar
      ? `رح يتبدّل ${plan.summary.replacedExisting} صنف موجود ويفوت ${plan.summary.addedNew} صنف جديد، والكميات بتصير صفر. منكمّل؟`
      : `${plan.summary.replacedExisting} products will be replaced and ${plan.summary.addedNew} added, with quantities at 0. Continue?`)) return;
    backupNow();
    onApply(plan);
    setDone(true);
    showToast('success', ar ? 'تم نقل البيانات من Aronium.' : 'Aronium data imported.');
  };

  const s = plan?.summary;
  const row = (label: string, value: React.ReactNode, note?: string) => (
    <div className="flex items-start justify-between gap-3 py-2 border-b border-slate-100 last:border-0">
      <div>
        <div className="text-sm font-bold text-slate-800">{label}</div>
        {note && <div className="text-[11px] text-slate-500 mt-0.5">{note}</div>}
      </div>
      <div className="text-sm font-black text-slate-900 font-mono shrink-0">{value}</div>
    </div>
  );

  return (
    <div className="space-y-5 text-right" id="aronium-import">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="font-bold text-slate-800 text-base flex items-center gap-2"><Database className="w-5 h-5 text-slate-500" />{ar ? 'نقل البيانات من Aronium' : 'Move from Aronium'}</h3>
        <ol className="text-xs text-slate-600 space-y-1 list-decimal pr-4 leading-relaxed">
          <li>{ar ? 'سكّر Aronium عالكمبيوتر.' : 'Close Aronium.'}</li>
          <li>{ar ? 'خود ملف الداتا: C:\\ProgramData\\Aronium\\Data\\pos.db أو نسخة احتياطية .db من Aronium.' : 'Take its database: C:\\ProgramData\\Aronium\\Data\\pos.db, or an Aronium .db backup.'}</li>
          <li>{ar ? 'اختارو هون. بينقرا على هالجهاز، وما بينبعت لأي مكان.' : 'Pick it here. It is read on this device and not sent anywhere.'}</li>
        </ol>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1" htmlFor="aronium-rate">{ar ? 'سعر الصرف (ل.ل للدولار)' : 'Exchange rate (LBP per $)'}</label>
            <input id="aronium-rate" value={rate} onChange={e => { setRate(e.target.value); setPlan(null); }} inputMode="numeric" dir="ltr"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-center font-mono font-bold" />
          </div>
          <div>
            <input ref={fileRef} type="file" accept=".db,.sqlite,.sqlite3,application/octet-stream" className="hidden" id="aronium-file"
              onChange={e => { const f = e.target.files?.[0]; if (f) read(f); }} />
            <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} id="btn-aronium-pick"
              className="w-full bg-slate-900 text-white font-black rounded-lg py-2.5 text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileUp className="w-4 h-4" />}
              {busy ? (ar ? 'عم نقرا الملف… (دقيقة تقريباً)' : 'Reading… (about a minute)') : (ar ? 'اختار ملف Aronium' : 'Pick the Aronium file')}
            </button>
          </div>
        </div>
      </div>

      {s && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3" id="aronium-summary">
          <h3 className="font-bold text-slate-800 text-base">{ar ? `شو رح يفوت من ${fileName}` : `What comes in from ${fileName}`}</h3>
          <div>
            {row(ar ? 'أصناف' : 'Products', fmt(s.productsFromAronium),
              ar ? `${s.replacedExisting} بيبدّلو أصناف موجودة (نفس الباركود أو الاسم)، ${s.addedNew} جداد. ${s.keptExisting} صنف موجود هون ومش بـ Aronium بيضلّو. ${s.skippedDisabled} صنف موقّف بـ Aronium ما بيفوتو.`
                 : `${s.replacedExisting} replace existing ones, ${s.addedNew} new. ${s.keptExisting} kept. ${s.skippedDisabled} disabled ones skipped.`)}
            {row(ar ? 'الكميات' : 'Quantities', '0', ar ? 'كل الأصناف بتبلّش من صفر. اعمل جرد بعد الاستيراد.' : 'Every product starts at 0; do a stock count afterwards.')}
            {row(ar ? 'أقسام جديدة' : 'New sections', fmt(s.categoriesAdded))}
            {s.expiredByDate > 0 && row(ar ? 'صلاحية فايتة' : 'Past expiry', fmt(s.expiredByDate),
              ar ? 'تاريخ صلاحيتهن بـ Aronium صار ماضي، فرح يبيّنوا منتهيين. فيك تصلّحهن من المخزن.' : 'Their Aronium expiry date has passed, so they will show as expired.')}
            {row(ar ? 'زباين' : 'Customers', fmt(s.customers))}
            {row(ar ? 'ديون عالزباين' : 'Customer debts', `${fmt(s.debtLBP)} ل.ل`, ar ? `${s.debtors} زبون، = ${s.debtUSD.toFixed(2)}$` : `${s.debtors} customers, = ${s.debtUSD.toFixed(2)}$`)}
            {row(ar ? 'فواتير الزباين' : 'Customer receipts', fmt(s.customerInvoices), ar ? 'كاملة، لكشف حساب كل زبون.' : 'In full, for each customer statement.')}
            {row(ar ? 'موردين' : 'Suppliers', fmt(s.suppliers))}
            {row(ar ? 'فواتير شراء' : 'Purchase invoices', fmt(s.purchases))}
            {row(ar ? 'أرشيف المبيعات' : 'Sales archive', `${fmt(s.archiveInvoices)} ${ar ? 'فاتورة' : 'receipts'}`,
              ar ? `ملخّص يومي لـ ${fmt(s.archiveDays)} يوم (${fmt(s.archiveSalesLBP)} ل.ل)، آخر بيع ${s.lastSaleDate}. بيبيّن بالتقارير، وما بيبطّئ البرنامج.`
                 : `Daily totals for ${fmt(s.archiveDays)} days, last sale ${s.lastSaleDate}. Shown in the reports.`)}
          </div>
          {done ? (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-3 text-sm font-bold" id="aronium-done">
              {ar ? 'خلص النقل. بعدها: اعمل جرد للكميات من "جرد المخزون والتدقيق".' : 'Done. Next: count the stock in "Stock count".'}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" id="btn-aronium-apply" onClick={apply}
                className="flex-1 bg-slate-900 text-white font-black rounded-lg py-3 text-sm cursor-pointer">
                {ar ? 'نفّذ النقل' : 'Import now'}
              </button>
              <button type="button" onClick={backupNow}
                className="bg-white border border-slate-200 text-slate-700 font-bold rounded-lg px-3 text-xs flex items-center gap-1.5 cursor-pointer">
                <Download className="w-4 h-4" />{ar ? 'نسخة احتياطية من الحالي' : 'Back up current data'}
              </button>
            </div>
          )}
          <p className="text-[11px] text-slate-500">{ar ? 'قبل النقل البرنامج بينزّل نسخة احتياطية من بياناتك الحالية (ملف JSON).' : 'A backup of the current data is downloaded before importing.'}</p>
        </div>
      )}
    </div>
  );
}
