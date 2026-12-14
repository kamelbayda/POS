/**
 * Moving a shop from Aronium POS: read its database file (SQLite, pos.db) and turn it into
 * BeeCash lists. Two steps, both pure apart from loading sql.js:
 *   readAronium(bytes)  -> AroniumSnapshot   (what is in the file)
 *   planAroniumImport(snapshot, current, rate) -> AroniumPlan (the lists to save + a summary)
 * Aronium keeps its prices in Lebanese pounds; they are turned into dollars at `rate`.
 */
import type { Database, SqlJsStatic } from 'sql.js';
import type { Category, Customer, Invoice, InvoiceItem, Product, PurchaseInvoice, SalesArchiveMonth, Supplier } from '../../types';

export interface AroniumSnapshot {
  shopName: string;
  groups: Array<{ id: number; name: string }>;
  products: Array<{ id: number; groupId: number | null; name: string; code: string; plu: string; unit: string; price: number; cost: number; description: string; barcodes: string[]; lastSold: string | null }>;
  disabledProducts: number;
  customers: Array<{ id: number; name: string; phone: string; isCustomer: boolean; isSupplier: boolean; owedLBP: number }>;
  supplierOwedLBP: Record<number, number>;
  customerInvoices: Array<{ id: number; number: string; date: string; time: string; customerId: number; totalLBP: number; onCredit: boolean;
    items: Array<{ productId: number; name: string; qty: number; priceLBP: number; totalLBP: number }> }>;
  purchases: Array<{ id: number; number: string; date: string; supplierId: number | null; totalLBP: number; paid: boolean;
    items: Array<{ productId: number; name: string; qty: number; priceLBP: number }> }>;
  days: Array<{ date: string; invoices: number; salesLBP: number; costLBP: number; refundsLBP: number; refundCostLBP: number }>;
  lastSaleDate: string | null;
}

const SALES = 2, PURCHASE = 1, REFUND = 4;
const DEBT_PAYMENT_TYPE_NAMES = ['ديون', 'دين', 'debt', 'account', 'credit account', 'customer account'];

let sqlPromise: Promise<SqlJsStatic> | null = null;
/** sql.js is only downloaded when an import is started. */
export function loadSql(locateFile?: (f: string) => string): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = import('sql.js').then(m => (m.default as unknown as (c?: object) => Promise<SqlJsStatic>)(locateFile ? { locateFile } : undefined));
  }
  return sqlPromise;
}

function rows<T = Record<string, unknown>>(db: Database, sql: string): T[] {
  const res = db.exec(sql);
  if (!res.length) return [];
  const { columns, values } = res[0];
  return values.map(v => Object.fromEntries(columns.map((c, i) => [c, v[i]])) as T);
}
const str = (v: unknown) => (v === null || v === undefined ? '' : String(v)).trim();
const num = (v: unknown) => (typeof v === 'number' ? v : parseFloat(String(v ?? '')) || 0);
const day = (v: unknown) => str(v).slice(0, 10);

/** Throws a readable error when the file is not an Aronium database. */
export function readAronium(SQL: SqlJsStatic, bytes: Uint8Array): AroniumSnapshot {
  const db = new SQL.Database(bytes);
  try {
    const tables = new Set(rows<{ name: string }>(db, `SELECT name FROM sqlite_master WHERE type='table'`).map(r => r.name));
    for (const t of ['Product', 'ProductGroup', 'Barcode', 'Document', 'DocumentItem', 'Customer', 'Payment', 'PaymentType']) {
      if (!tables.has(t)) throw new Error('not_aronium');
    }
    const shopName = tables.has('Company') ? str(rows(db, `SELECT Name FROM Company LIMIT 1`)[0]?.Name) : '';

    // payment types that mean "on the customer's account" (Aronium marks them: customer required, not paid)
    const debtTypes = rows<{ Id: number; Name: string; IsCustomerRequired: number; MarkAsPaid: number }>(db, `SELECT Id, Name, IsCustomerRequired, MarkAsPaid FROM PaymentType`)
      .filter(t => (num(t.IsCustomerRequired) === 1 && num(t.MarkAsPaid) === 0) || DEBT_PAYMENT_TYPE_NAMES.some(n => str(t.Name).toLowerCase().includes(n)))
      .map(t => t.Id);
    const debtList = debtTypes.length ? debtTypes.join(',') : '-1';

    const groups = rows<{ Id: number; Name: string }>(db, `SELECT Id, Name FROM ProductGroup`).map(g => ({ id: g.Id, name: str(g.Name) }));

    const barcodes = new Map<number, string[]>();
    for (const b of rows<{ ProductId: number; Value: string }>(db, `SELECT ProductId, Value FROM Barcode ORDER BY Id`)) {
      const v = str(b.Value);
      if (!v) continue;
      const list = barcodes.get(b.ProductId) || [];
      if (!list.includes(v)) list.push(v);
      barcodes.set(b.ProductId, list);
    }
    const lastSold = new Map<number, string>();
    for (const r of rows<{ ProductId: number; Last: string }>(db,
      `SELECT i.ProductId, MAX(d.Date) AS Last FROM DocumentItem i JOIN Document d ON d.Id = i.DocumentId WHERE d.DocumentTypeId = ${SALES} GROUP BY i.ProductId`)) {
      lastSold.set(r.ProductId, day(r.Last));
    }
    const all = rows<Record<string, unknown>>(db, `SELECT Id, ProductGroupId, Name, Code, PLU, MeasurementUnit, Price, Cost, Description, IsEnabled FROM Product`);
    const products = all.filter(p => num(p.IsEnabled) === 1 && str(p.Name)).map(p => ({
      id: num(p.Id), groupId: p.ProductGroupId === null ? null : num(p.ProductGroupId), name: str(p.Name), code: str(p.Code), plu: str(p.PLU),
      unit: str(p.MeasurementUnit), price: num(p.Price), cost: num(p.Cost), description: str(p.Description),
      barcodes: barcodes.get(num(p.Id)) || [], lastSold: lastSold.get(num(p.Id)) || null,
    }));

    // what each customer still owes: sales on account that are not fully paid
    const owed = new Map<number, number>();
    for (const r of rows<{ CustomerId: number; Owed: number }>(db,
      `SELECT d.CustomerId, SUM(d.Total - COALESCE((SELECT SUM(p.Amount) FROM Payment p WHERE p.DocumentId = d.Id AND p.PaymentTypeId NOT IN (${debtList})), 0)) AS Owed
       FROM Document d WHERE d.DocumentTypeId = ${SALES} AND d.PaidStatus = 1 AND d.CustomerId IS NOT NULL GROUP BY d.CustomerId`)) {
      if (num(r.Owed) > 0) owed.set(r.CustomerId, num(r.Owed));
    }
    const supplierOwedLBP: Record<number, number> = {};
    for (const r of rows<{ CustomerId: number; Owed: number }>(db,
      `SELECT d.CustomerId, SUM(d.Total - COALESCE((SELECT SUM(p.Amount) FROM Payment p WHERE p.DocumentId = d.Id), 0)) AS Owed
       FROM Document d WHERE d.DocumentTypeId = ${PURCHASE} AND d.PaidStatus = 1 AND d.CustomerId IS NOT NULL GROUP BY d.CustomerId`)) {
      if (num(r.Owed) > 0) supplierOwedLBP[r.CustomerId] = num(r.Owed);
    }
    const customers = rows<Record<string, unknown>>(db, `SELECT Id, Name, PhoneNumber, IsCustomer, IsSupplier, IsEnabled FROM Customer`)
      .filter(c => str(c.Name))
      .map(c => ({ id: num(c.Id), name: str(c.Name), phone: str(c.PhoneNumber), isCustomer: num(c.IsCustomer) === 1, isSupplier: num(c.IsSupplier) === 1, owedLBP: owed.get(num(c.Id)) || 0 }));

    // the walk-in customer Aronium uses for cash sales is not a real account
    const walkIn = new Set(customers.filter(c => /مبيعات كاش|cash sale|walk/i.test(c.name)).map(c => c.id));
    const walkInList = walkIn.size ? [...walkIn].join(',') : '-1';

    // full receipts for the named customers (their statement), the rest only as daily totals
    const docRows = rows<Record<string, unknown>>(db,
      `SELECT d.Id, d.Number, d.Date, d.DateCreated, d.CustomerId, d.Total,
              (SELECT COUNT(*) FROM Payment p WHERE p.DocumentId = d.Id AND p.PaymentTypeId IN (${debtList})) AS OnCredit
       FROM Document d WHERE d.DocumentTypeId = ${SALES} AND d.CustomerId IS NOT NULL AND d.CustomerId NOT IN (${walkInList}) ORDER BY d.Date, d.Id`);
    const itemRows = rows<Record<string, unknown>>(db,
      `SELECT i.DocumentId, i.ProductId, p.Name, i.Quantity, i.PriceAfterDiscount, i.Price, i.TotalAfterDocumentDiscount, i.Total
       FROM DocumentItem i JOIN Document d ON d.Id = i.DocumentId LEFT JOIN Product p ON p.Id = i.ProductId
       WHERE (d.DocumentTypeId = ${SALES} AND d.CustomerId IS NOT NULL AND d.CustomerId NOT IN (${walkInList})) OR d.DocumentTypeId = ${PURCHASE}`);
    const itemsByDoc = new Map<number, Record<string, unknown>[]>();
    for (const it of itemRows) {
      const k = num(it.DocumentId);
      const list = itemsByDoc.get(k) || [];
      list.push(it);
      itemsByDoc.set(k, list);
    }
    const customerInvoices = docRows.map(d => ({
      id: num(d.Id), number: str(d.Number), date: day(d.Date), time: str(d.DateCreated).slice(11, 16) || '00:00', customerId: num(d.CustomerId),
      totalLBP: num(d.Total), onCredit: num(d.OnCredit) > 0,
      items: (itemsByDoc.get(num(d.Id)) || []).map(it => ({
        productId: num(it.ProductId), name: str(it.Name) || '—', qty: num(it.Quantity),
        priceLBP: num(it.PriceAfterDiscount) || num(it.Price), totalLBP: num(it.TotalAfterDocumentDiscount) || num(it.Total),
      })),
    }));
    const purchases = rows<Record<string, unknown>>(db,
      `SELECT Id, Number, Date, CustomerId, Total, PaidStatus FROM Document WHERE DocumentTypeId = ${PURCHASE} ORDER BY Date, Id`).map(d => ({
      id: num(d.Id), number: str(d.Number), date: day(d.Date), supplierId: d.CustomerId === null ? null : num(d.CustomerId),
      totalLBP: num(d.Total), paid: num(d.PaidStatus) !== 1,
      items: (itemsByDoc.get(num(d.Id)) || []).map(it => ({ productId: num(it.ProductId), name: str(it.Name) || '—', qty: num(it.Quantity), priceLBP: num(it.PriceAfterDiscount) || num(it.Price) })),
    }));

    // daily totals of every sale, with their cost, and refunds
    const costByDay = new Map<string, number>();
    for (const r of rows<{ D: string; Cost: number }>(db,
      `SELECT date(d.Date) AS D, SUM(i.ProductCost * i.Quantity) AS Cost FROM DocumentItem i JOIN Document d ON d.Id = i.DocumentId WHERE d.DocumentTypeId = ${SALES} GROUP BY date(d.Date)`)) {
      costByDay.set(r.D, num(r.Cost));
    }
    // refunded goods come back: their cost is taken off the day's cost (a sale keyed in by mistake
    // and refunded must not show as a loss)
    const refundCostByDay = new Map<string, number>();
    for (const r of rows<{ D: string; Cost: number }>(db,
      `SELECT date(d.Date) AS D, SUM(ABS(i.ProductCost * i.Quantity)) AS Cost FROM DocumentItem i JOIN Document d ON d.Id = i.DocumentId WHERE d.DocumentTypeId = ${REFUND} GROUP BY date(d.Date)`)) {
      refundCostByDay.set(r.D, num(r.Cost));
    }
    const refundsByDay = new Map<string, number>();
    for (const r of rows<{ D: string; Total: number }>(db,
      `SELECT date(Date) AS D, SUM(ABS(Total)) AS Total FROM Document WHERE DocumentTypeId = ${REFUND} GROUP BY date(Date)`)) {
      refundsByDay.set(r.D, num(r.Total));
    }
    const days = rows<{ D: string; N: number; Total: number }>(db,
      `SELECT date(Date) AS D, COUNT(*) AS N, SUM(Total) AS Total FROM Document WHERE DocumentTypeId = ${SALES} GROUP BY date(Date) ORDER BY D`)
      .map(r => ({ date: r.D, invoices: num(r.N), salesLBP: num(r.Total), costLBP: costByDay.get(r.D) || 0, refundsLBP: refundsByDay.get(r.D) || 0, refundCostLBP: refundCostByDay.get(r.D) || 0 }));

    return {
      shopName, groups, products, disabledProducts: all.length - products.length, customers, supplierOwedLBP,
      customerInvoices, purchases, days, lastSaleDate: days.length ? days[days.length - 1].date : null,
    };
  } finally {
    db.close();
  }
}

/** Aronium keeps the expiry date in the description: M/D/YYYY (or D/M/YYYY); years past 2100 mean none. */
export function expiryFromDescription(text: string): string {
  const NONE = '2099-12-31';
  const m = /^\s*(\d{1,2})\/(\d{1,2})\/(\d{4})\s*$/.exec(text || '');
  if (!m) return NONE;
  let a = +m[1], b = +m[2];
  const y = +m[3];
  if (y > 2100 || y < 2000) return NONE;
  let month = a, dayOfMonth = b; // Aronium writes month first
  if (a > 12 && b <= 12) { month = b; dayOfMonth = a; }
  if (month < 1 || month > 12 || dayOfMonth < 1 || dayOfMonth > 31) return NONE;
  return `${y}-${String(month).padStart(2, '0')}-${String(dayOfMonth).padStart(2, '0')}`;
}

const normName = (s: string) => s.trim().toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ');

export interface AroniumPlan {
  products: Product[];
  categories: Category[];
  customers: Customer[];
  suppliers: Supplier[];
  invoices: Invoice[]; // the named customers' receipts, to add to the existing ones
  purchases: PurchaseInvoice[];
  archive: SalesArchiveMonth[];
  summary: {
    productsFromAronium: number;
    replacedExisting: number;
    addedNew: number;
    keptExisting: number;
    skippedDisabled: number;
    categoriesAdded: number;
    customers: number;
    debtors: number;
    debtUSD: number;
    debtLBP: number;
    suppliers: number;
    customerInvoices: number;
    purchases: number;
    archiveDays: number;
    archiveInvoices: number;
    archiveSalesLBP: number;
    lastSaleDate: string | null;
    expiredByDate: number; // products whose Aronium expiry date has already passed
  };
}

/**
 * The lists after the import. Products found in Aronium replace the BeeCash product with the same
 * barcode (or, without barcodes, the same name), keeping its id; quantities start at 0 (counted
 * afterwards); BeeCash products that are not in Aronium stay as they are.
 */
export function planAroniumImport(
  snap: AroniumSnapshot,
  current: { products: Product[]; categories: Category[]; customers: Customer[]; suppliers: Supplier[]; invoices: Invoice[]; purchases: PurchaseInvoice[] },
  rate: number,
  today: string = new Date().toISOString().slice(0, 10),
): AroniumPlan {
  const usd = (lbp: number) => (rate > 0 ? lbp / rate : 0);

  // categories: reuse one with the same name, else add
  const categories = [...current.categories];
  const catByName = new Map(categories.map(c => [normName(c.name), c.id]));
  let categoriesAdded = 0;
  const groupToCat = new Map<number, string>();
  const ensureCategory = (name: string, idHint: string) => {
    const key = normName(name);
    let id = catByName.get(key);
    if (!id) {
      id = idHint;
      categories.push({ id, name, emoji: '' });
      catByName.set(key, id);
      categoriesAdded++;
    }
    return id;
  };
  const usedGroups = new Set(snap.products.map(p => p.groupId).filter((g): g is number => g !== null));
  for (const g of snap.groups) if (usedGroups.has(g.id) && g.name) groupToCat.set(g.id, ensureCategory(g.name, `ar-g-${g.id}`));
  const generalCat = snap.products.some(p => p.groupId === null || !groupToCat.has(p.groupId)) ? ensureCategory('عام', 'ar-g-general') : '';

  // products
  const byBarcode = new Map<string, Product>();
  const byName = new Map<string, Product>();
  for (const p of current.products) {
    for (const b of [p.barcode, ...(p.barcodes || [])]) if (b && !byBarcode.has(b)) byBarcode.set(b, p);
    const n = normName(p.name);
    if (!byName.has(n)) byName.set(n, p);
  }
  const byId = new Map(current.products.map(p => [p.id, p]));
  const replaced = new Set<string>();
  const productIdMap = new Map<number, string>();
  const imported: Product[] = [];
  for (const a of snap.products) {
    // a product brought in by an earlier import is itself, whatever barcodes it shares with others
    let match: Product | undefined = byId.get(`ar-p-${a.id}`);
    if (match && replaced.has(match.id)) match = undefined;
    if (!match) for (const b of a.barcodes) { const m = byBarcode.get(b); if (m && !replaced.has(m.id)) { match = m; break; } }
    if (!match) { const m = byName.get(normName(a.name)); if (m && !replaced.has(m.id)) match = m; }
    const id = match ? match.id : `ar-p-${a.id}`;
    if (match) replaced.add(match.id);
    productIdMap.set(a.id, id);
    const primary = a.barcodes[0] || a.code || '';
    const product: Product = {
      ...(match || {}),
      id,
      name: a.name,
      barcode: primary,
      barcodes: a.barcodes.length > 1 ? a.barcodes.slice(1) : undefined,
      category: (a.groupId !== null && groupToCat.get(a.groupId)) || generalCat,
      priceUSD: usd(a.price),
      priceLBP: a.price || undefined,
      costPriceUSD: a.cost > 0 ? usd(a.cost) : (match?.costPriceUSD ?? 0),
      quantity: 0,
      warehouseQuantity: 0,
      expiryDate: expiryFromDescription(a.description),
      sku: a.code || match?.sku,
      plu: a.plu || match?.plu,
      isWeighed: /^(kilo|kg|كيلو|كغ)/i.test(a.unit) ? true : match?.isWeighed,
      lastSoldAt: a.lastSold || undefined,
    };
    if (!product.barcodes) delete product.barcodes;
    imported.push(product);
  }
  const kept = current.products.filter(p => !replaced.has(p.id));
  const products = [...imported, ...kept];

  // customers (the walk-in "cash sales" account is not one)
  const realCustomers = snap.customers.filter(c => c.isCustomer && !/مبيعات كاش|cash sale|walk/i.test(c.name));
  const customers = [...current.customers];
  const custIdx = new Map(customers.map((c, i) => [normName(c.name), i]));
  const customerIdMap = new Map<number, string>();
  for (const c of realCustomers) {
    const i = custIdx.get(normName(c.name));
    const creditBalance = usd(c.owedLBP); // full precision, so it shows back as the exact pounds
    if (i !== undefined) {
      customers[i] = { ...customers[i], phone: c.phone || customers[i].phone, creditBalance };
      customerIdMap.set(c.id, customers[i].id);
    } else {
      const id = `ar-c-${c.id}`;
      customers.push({ id, name: c.name, phone: c.phone || undefined, type: 'retail', loyaltyPoints: 0, creditBalance });
      custIdx.set(normName(c.name), customers.length - 1);
      customerIdMap.set(c.id, id);
    }
  }

  // suppliers: Aronium contacts marked supplier only, and anyone a purchase came from
  const purchaseFrom = new Set(snap.purchases.map(p => p.supplierId).filter((x): x is number => x !== null));
  const realSuppliers = snap.customers.filter(c => (c.isSupplier && !c.isCustomer) || purchaseFrom.has(c.id));
  const suppliers = [...current.suppliers];
  const supIdx = new Map(suppliers.map((s, i) => [normName(s.name), i]));
  const supplierName = new Map<number, string>();
  for (const s of realSuppliers) {
    supplierName.set(s.id, s.name);
    const debtBalance = usd(snap.supplierOwedLBP[s.id] || 0);
    const i = supIdx.get(normName(s.name));
    if (i !== undefined) suppliers[i] = { ...suppliers[i], phone: s.phone || suppliers[i].phone, debtBalance };
    else { suppliers.push({ id: `ar-s-${s.id}`, name: s.name, phone: s.phone || undefined, debtBalance }); supIdx.set(normName(s.name), suppliers.length - 1); }
  }

  // the named customers' receipts (statements); already imported ones are not added twice
  const haveInvoice = new Set(current.invoices.map(i => i.id));
  const invoices: Invoice[] = snap.customerInvoices
    .filter(d => customerIdMap.has(d.customerId) && !haveInvoice.has(`ar-inv-${d.id}`))
    .map(d => {
      const items: InvoiceItem[] = d.items.map(it => ({
        productId: productIdMap.get(it.productId) || `ar-p-${it.productId}`,
        productName: it.name,
        priceUSD: usd(it.priceLBP),
        quantity: it.qty,
        totalUSD: usd(it.totalLBP),
      }));
      const subtotalUSD = items.reduce((s, i) => s + i.totalUSD, 0);
      const totalUSD = usd(d.totalLBP);
      return {
        id: `ar-inv-${d.id}`, invoiceNumber: d.number || `AR-${d.id}`, date: d.date, time: d.time, items,
        subtotalUSD, discountUSD: Math.max(0, subtotalUSD - totalUSD), totalUSD, totalLBP: d.totalLBP,
        paymentMethod: d.onCredit ? 'debt' : 'cash', cashier: 'Aronium', exchangeRate: rate,
        customerId: customerIdMap.get(d.customerId), note: 'من Aronium',
      };
    });

  const havePurchase = new Set(current.purchases.map(p => p.id));
  const purchases: PurchaseInvoice[] = snap.purchases
    .filter(d => !havePurchase.has(`ar-pur-${d.id}`))
    .map(d => ({
      id: `ar-pur-${d.id}`, invoiceNumber: d.number || `AR-${d.id}`, supplierName: (d.supplierId !== null && supplierName.get(d.supplierId)) || 'Aronium',
      date: d.date, totalAmountUSD: usd(d.totalLBP), paymentStatus: d.paid ? 'paid' : 'pending', destination: 'shop', note: 'من Aronium',
      items: d.items.map((it, i) => {
        const pid = productIdMap.get(it.productId) || `ar-p-${it.productId}`;
        const prod = imported.find(p => p.id === pid);
        return { id: `ar-pur-${d.id}-${i}`, productId: pid, productName: it.name, qty: it.qty, costPriceUSD: usd(it.priceLBP), newPriceUSD: prod?.priceUSD ?? 0 };
      }),
    }));

  // daily totals, grouped by month
  const months = new Map<string, SalesArchiveMonth>();
  for (const d of snap.days) {
    const id = d.date.slice(0, 7);
    const m = months.get(id) || { id, source: 'aronium' as const, days: [] };
    m.days.push({ date: d.date, invoices: d.invoices, salesLBP: d.salesLBP, salesUSD: usd(d.salesLBP), costUSD: usd(Math.max(0, d.costLBP - d.refundCostLBP)), refundsUSD: usd(d.refundsLBP), refundsLBP: d.refundsLBP });
    months.set(id, m);
  }
  const archive = [...months.values()];

  const debtors = realCustomers.filter(c => c.owedLBP > 0);
  return {
    products, categories, customers, suppliers, invoices, purchases, archive,
    summary: {
      productsFromAronium: imported.length,
      replacedExisting: replaced.size,
      addedNew: imported.length - replaced.size,
      keptExisting: kept.length,
      skippedDisabled: snap.disabledProducts,
      categoriesAdded,
      customers: realCustomers.length,
      debtors: debtors.length,
      debtLBP: debtors.reduce((s, c) => s + c.owedLBP, 0),
      debtUSD: usd(debtors.reduce((s, c) => s + c.owedLBP, 0)),
      suppliers: realSuppliers.length,
      customerInvoices: invoices.length,
      purchases: purchases.length,
      archiveDays: snap.days.length,
      archiveInvoices: snap.days.reduce((s, d) => s + d.invoices, 0),
      archiveSalesLBP: snap.days.reduce((s, d) => s + d.salesLBP, 0),
      lastSaleDate: snap.lastSaleDate,
      expiredByDate: imported.filter(p => p.expiryDate !== '2099-12-31' && p.expiryDate < today).length,
    },
  };
}
