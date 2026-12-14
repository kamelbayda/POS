/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Search, 
  Scan, 
  ShoppingCart, 
  Plus, 
  Trash2, 
  Settings, 
  Users, 
  TrendingUp, 
  Layers, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle,
  DollarSign, 
  Globe, 
  Download, 
  Copy, 
  FileText, 
  X, 
  Lock, 
  User, 
  RefreshCw, 
  Edit, 
  ClipboardList, 
  AlertTriangle, 
  Printer, 
  Barcode,
  RotateCcw,
  ArrowLeftRight,
  Minus,
  Check,
  Sun,
  Moon,
  Calendar,
  Hourglass,
  Truck,
  ShoppingBag,
  MessageSquare,
  Sparkles,
  Bot,
  Archive,
  EyeOff,
  Cloud,
  Save,
  Upload,
  FileSpreadsheet,
  KeyRound,
  Unlock,
  Database,
  Receipt,
  MessageCircle,
  Tag,
  Gift,
  Clock,
  CreditCard,
  Monitor,
  Maximize,
  Home,
  Menu,
  ArrowLeft,
  ArrowRight,
  Percent,
  Bookmark,
  Briefcase,
  Delete,
  Keyboard,
  Key,
  ExternalLink
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Category, Invoice, User as UserType, SystemSettings, PrinterConfig, CartItem, StockCountItem, ReturnRecord, WasteRecord, Promotion, Customer, ExpenseRecord, PurchaseItem, PurchaseInvoice, Supplier, CartSession, RepairTicket, TradeIn, TopupWallet, InstallmentPlan, SalesArchiveMonth } from './types';
import { AroniumImportPanel } from './features/aronium/AroniumImportPanel';
import type { AroniumPlan } from './features/aronium/aronium';
import { SalesArchivePanel } from './features/aronium/SalesArchivePanel';
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS, DEFAULT_USERS, getSeededProducts, getSeededInvoices, DEFAULT_CUSTOMERS, DEFAULT_SUPPLIERS, DEFAULT_PROMOTIONS, DEFAULT_EXPENSES } from './mockData';
import { CustomersTab } from './features/customers/CustomersTab';
import { SuppliersTab } from './features/suppliers/SuppliersTab';
import { ReturnsWasteTab } from './features/returns-waste/ReturnsWasteTab';
import { UsersTab } from './features/users/UsersTab';
import { DisplayAccountPanel } from './components/DisplayAccountPanel';
import { StockCountTab } from './features/stock-count/StockCountTab';
import { InvoicesLogTab } from './features/invoices/InvoicesLogTab';
import { PriceLabelsTab } from './features/price-labels/PriceLabelsTab';
import { ShelfTagsTab } from './features/shelf-tags/ShelfTagsTab';
import { InventoryTab } from './features/inventory/InventoryTab';
import { ReportsTab } from './features/reports/ReportsTab';
import { SettingsTab } from './features/settings/SettingsTab';
import { useStoreActions } from './hooks/useStoreActions';
import { useUiPreferences } from './hooks/useUiPreferences';
import { useDataMaintenance } from './hooks/useDataMaintenance';
import { useInvoiceActions } from './features/invoices/useInvoiceActions';
import { useAccounts } from './hooks/useAccounts';
import { useStoreData } from './hooks/useStoreData';
import { usePrintSpooler } from './hooks/usePrintSpooler';
import { useExcelImport } from './features/inventory/useExcelImport';
import { usePosRegister } from './features/pos/usePosRegister';
import { PosModernScreen } from './features/pos/PosModernScreen';
import { PosTerminalScreen } from './features/pos/PosTerminalScreen';
import { PosTerminalScreenClassic } from './features/pos/PosTerminalScreenClassic';
import { AppHeaderClassic } from './components/AppHeaderClassic';
import { AppHeader } from './components/AppHeader';
import { Sidebar } from './components/Sidebar';
import { AdminOnlyNotice } from './components/AdminOnlyNotice';
import { getGridColsStyle, getCardStyle } from './features/pos/posGrid';
import { VirtualKeyboard } from './components/VirtualKeyboard';
import { LoginScreen } from './screens/LoginScreen';
import { LockScreen } from './screens/LockScreen';
import { PrintReportModal } from './modals/PrintReportModal';
import { BarcodeLabelModal } from './modals/BarcodeLabelModal';
import { SetupWizardModal } from './modals/SetupWizardModal';
import { ImportExcelModal } from './modals/ImportExcelModal';
import { InvoiceReceiptModal } from './modals/InvoiceReceiptModal';
import { ExpiryWarningModal } from './modals/ExpiryWarningModal';
import { AddCategoryModal } from './modals/AddCategoryModal';
import { PurchaseContactModal } from './modals/PurchaseContactModal';
import { ScaleSimulatorModal } from './modals/ScaleSimulatorModal';
import { NumpadModal } from './modals/NumpadModal';
import { TouchPaymentModal } from './modals/TouchPaymentModal';
import { DiscountModal } from './modals/DiscountModal';
import { CustomerPickerModal } from './modals/CustomerPickerModal';
import { AdminVerificationModal } from './modals/AdminVerificationModal';
import { PromotionsTab, PromotionChange } from './features/promotions/PromotionsTab';
import * as storage from './lib/storage';
import { useToday, toISODate, addDays } from './lib/date';
import { generateBarcodePattern } from './lib/barcode';
import { printElementViaIFrame, playReceiptPrintSound } from './lib/print';
import { LockScreenClock } from './components/LockScreenClock';
import { usePrinterHardware } from './hooks/usePrinterHardware';
import { useLicense } from './hooks/useLicense';
import { hashPassword, verifyPassword, needsRehash } from './lib/password';
import { PurchasesTab } from './features/purchases/PurchasesTab';
import { PurchasesTabClassic } from './features/purchases/PurchasesTabClassic';
import { openWhatsNew } from './lib/whatsNew';
import { WarehouseTab } from './features/warehouse/WarehouseTab';
import { FirebaseSyncTab } from './features/firebase-sync/FirebaseSyncTab';
import { ForgotPasswordModal } from './modals/ForgotPasswordModal';
import { CloudBackupBanner } from './components/CloudBackupBanner';
import { useCloudSync } from './hooks/useCloudSync';
import { CloudAlignModal } from './components/CloudAlignModal';
import { CloudJoinModal } from './components/CloudJoinModal';
import { BeeCashMark, BeeCashWordmark } from './components/BeeCashLogo';
import { handleMathBlur, handleMathKeyDown } from './mathEvaluator';
import { SubscribeModal } from './modals/SubscribeModal';
import { BusinessType, StoredRequest, getStoredRequest, clearStoredRequest, checkRequest } from './lib/subscription';
import { SerialPickerModal } from './modals/SerialPickerModal';
import { RepairsTab } from './features/repairs/RepairsTab';
import { TradeInsTab } from './features/tradeins/TradeInsTab';
import { TopupsTab, DEFAULT_TOPUP_WALLETS } from './features/topups/TopupsTab';
import { InstallmentsTab } from './features/installments/InstallmentsTab';
import { ShopSwitcherModal } from './modals/ShopSwitcherModal';
import { listShops, updateActiveShop } from './lib/shops';
import { demoSwap } from './lib/demoData';
import { trialInvoicesUsed, TRIAL_LIMIT } from './lib/trial';
import { reportUsage, fetchInbox, markMessageRead, InboxMessage } from './lib/trialPing';
import { TrialMessageModal } from './modals/TrialMessageModal';
import { categoryIdOf, UNCATEGORIZED } from './lib/categories';

/** localStorage key of the signed-in account and open page, kept across a refresh. */
const SESSION_KEY = 'pos_session';

// System operational date base

export default function App() {
  // Today's date (YYYY-MM-DD, local time); rolls over at midnight
  const SYS_DATE = useToday();

  // Cloud writes are done by useCloudSync, which mirrors every list as it changes (and sends
  // stock and balances as increments). Feature hooks still call this; it is intentionally a no-op.
  const syncWriteToCloud = async (_collectionName: string, _docId: string, _data: any, _isDelete: boolean = false) => {};

  // --- BILINGUAL & MULTI-PLATFORM DEVICE STATES ---
  const [lang, setLang] = useState<'ar' | 'en'>(() => {
    return (storage.getItem('pos_language') as 'ar' | 'en') || 'ar';
  });

  const handleToggleLang = () => {
    const nextLang = lang === 'ar' ? 'en' : 'ar';
    setLang(nextLang);
    storage.setItem('pos_language', nextLang);
    showToast('success', nextLang === 'ar' ? 'تم تحويل لغة الواجهة إلى العربية' : 'Interface language switched to English');
  };

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  useEffect(() => {
    const direction = lang === 'ar' ? 'rtl' : 'ltr';
    document.dir = direction;
    document.documentElement.dir = direction;
    document.documentElement.setAttribute('dir', direction);
    document.body.dir = direction;
    document.body.setAttribute('dir', direction);
    if (lang === 'en') {
      document.body.classList.add('lang-en');
      document.body.classList.remove('lang-ar');
    } else {
      document.body.classList.add('lang-ar');
      document.body.classList.remove('lang-en');
    }
  }, [lang]);

  // --- DATABASE & APP STATE INITIALIZATION ---

  const storeData = useStoreData({ SYS_DATE });
  const {
    loaded: storeLoaded,
    products,
    setProducts,
    categories,
    setCategories,
    settings,
    setSettings,
    users,
    setUsers,
    invoices,
    setInvoices,
    customers,
    setCustomers,
    suppliers,
    setSuppliers,
    returns,
    setReturns,
    waste,
    setWaste,
    promotions,
    setPromotions,
    expenses,
    setExpenses,
    purchaseInvoices,
    setPurchaseInvoices,
  } = storeData;
  
  

  
  // App navigation & session state
  const [activeTab, setActiveTab] = useState<string>('pos');
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [loginUsername, setLoginUsername] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');
  

  

  // --- ON-SCREEN KEYBOARD ---
  const [isBarcodeKeyboardOpen, setIsBarcodeKeyboardOpen] = useState<boolean>(false);
  const [keyboardTarget, setKeyboardTarget] = useState<'barcode' | 'search'>('barcode');

  // --- INTERACTIVE CUSTOMER SELECT & REGISTER MODAL STATES ---
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState<boolean>(false);
  const [modalCustomerSearch, setModalCustomerSearch] = useState<string>('');
  const [isAddingNewCustomerInModal, setIsAddingNewCustomerInModal] = useState<boolean>(false);
  const [newCustName, setNewCustName] = useState<string>('');
  const [newCustPhone, setNewCustPhone] = useState<string>('');
  const [newCustType, setNewCustType] = useState<'retail' | 'wholesale'>('retail');
  const [newCustLimit, setNewCustLimit] = useState<number>(1000);

  // Operations to manage multi-client carts

  const uiPreferences = useUiPreferences();
  const {
    theme,
    setTheme,
    posLayoutMode,
    setPosLayoutMode,
    globalFontScale,
    setGlobalFontScale,
    globalButtonScale,
    setGlobalButtonScale,
    globalZoomScale,
    setGlobalZoomScale,
    sidebarCollapsed,
    setSidebarCollapsed,
    terminalProductPage,
    setTerminalProductPage,
    terminalItemsPerPage,
    setTerminalItemsPerPage,
  } = uiPreferences;
  

  
  // Modals & alerts state
  const [showInvoiceReceipt, setShowInvoiceReceipt] = useState<Invoice | null>(null);
  const [barcodeLabelProduct, setBarcodeLabelProduct] = useState<Product | null>(null);
  const [barcodeLabelCopies, setBarcodeLabelCopies] = useState<number>(1);
  const [printReportType, setPrintReportType] = useState<'dashboard' | 'pl' | 'expenses' | 'stock_audit' | 'expiry_report' | 'returns_report' | 'waste_report' | 'reorder_report' | null>(null);
  const [expiryWarningModal, setExpiryWarningModal] = useState<Product | null>(null);
  const [generalAlert, setGeneralAlert] = useState<{ type: 'success' | 'error' | 'warning'; message: string } | null>(null);

  // --- ACCOUNT PASSWORDS ---
  // admin / kaseer keep their password in dedicated keys (set by the setup wizard); other accounts on the user record

  /** Checks a password and upgrades a legacy plaintext one to a hash on success. */

  // Warehouse & Shop separate stock counts and reports states
  const [stockAuditReportLoc, setStockAuditReportLoc] = useState<'shop' | 'warehouse' | 'combined'>('shop');

  
  // Days without a sale after which a product counts as stagnant (inventory & reports)
  const [stagnantDaysThreshold, setStagnantDaysThreshold] = useState<number>(30);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState<boolean>(false);
  
  // --- QUICK REGISTER CUSTOMER STATES ---

  // --- SEAMLESS CUSTOMER SEARCH & SELECT ---
  const [showPurchaseContactModal, setShowPurchaseContactModal] = useState<boolean>(false);
  const [showForgotPassword, setShowForgotPassword] = useState<boolean>(false);
  const [showCloudJoin, setShowCloudJoin] = useState<boolean>(false);

  // --- CONTACT / PURCHASE FORM STATES ---
  const [contactName, setContactName] = useState<string>('');
  const [contactPhone, setContactPhone] = useState<string>('');
  const [contactEmail, setContactEmail] = useState<string>('');
  const [contactShop, setContactShop] = useState<string>('');
  const [contactMessage, setContactMessage] = useState<string>('');
  
  // --- ELECTRONIC SCALE SIMULATOR STATES ---
  const [selectedScaleProduct, setSelectedScaleProduct] = useState<Product | null>(null);
  const [simulatedWeight, setSimulatedWeight] = useState<number>(0.500); // weight in kg
  const [isScaleSimulatorOpen, setIsScaleSimulatorOpen] = useState<boolean>(false);

  // Categories shown at the till: the shop's categories, plus "no category" when some products
  // match none of them (saved under a deleted category), so no product is hidden
  const posCategories = useMemo(() => {
    const orphans = products.some(p => categoryIdOf(p.category, categories) === UNCATEGORIZED);
    return orphans ? [...categories, { id: UNCATEGORIZED, name: lang === 'ar' ? 'بدون قسم' : 'No category', emoji: '❔' }] : categories;
  }, [categories, products, lang]);

  // Dynamic categories sorted by total sold items count (most popular / best-selling sections first)
  const sortedCategoriesBySales = useMemo(() => {
    const salesMap: { [categoryId: string]: number } = {};
    invoices.forEach(inv => {
      if (inv && inv.items) {
        inv.items.forEach(item => {
          const matchingProd = products.find(p => p.id === item.productId);
          const catId = matchingProd ? categoryIdOf(matchingProd.category, categories) : 'other';
          if (catId) {
            salesMap[catId] = (salesMap[catId] || 0) + (item.quantity || 0);
          }
        });
      }
    });

    return [...posCategories].sort((a, b) => {
      const qtyB = salesMap[b.id] || 0;
      const qtyA = salesMap[a.id] || 0;
      if (qtyB !== qtyA) {
        return qtyB - qtyA; // Descending by quantity sold
      }
      return a.name.localeCompare(b.name, 'ar');
    });
  }, [categories, posCategories, invoices, products]);

  // Compute expired status on items (phone shops: goods have no expiry date, so never expired)
  const noExpiry = settings.businessType === 'phones';
  // Worked out once per change of products, invoices or date, not on every tap: it used to scan
  // every invoice for every product on each render, which froze big shops (2,000+ products).
  const processedProducts = useMemo(() => {
    const DAY = 1000 * 60 * 60 * 24;
    const today = new Date(SYS_DATE).getTime();
    // latest sale date per product, in one pass over the invoices
    const lastSold = new Map<string, { time: number; date: string }>();
    for (const inv of invoices) {
      const t = new Date(inv.date).getTime();
      for (const item of inv.items) {
        const prev = lastSold.get(item.productId);
        if (!prev || t > prev.time) lastSold.set(item.productId, { time: t, date: inv.date });
      }
    }
    return products.map(p => {
      const expiryTime = new Date(p.expiryDate).getTime();
      const isExpired = !noExpiry && expiryTime < today;
      // Near expiry is true if differences is less or equal to setting days
      const diffDays = Math.ceil((expiryTime - today) / DAY);
      const isNearExpiry = !noExpiry && !isExpired && diffDays <= settings.expiryAlertDays;

      const fromHere = lastSold.get(p.id);
      // a sale recorded in the previous program (Aronium) counts when it is more recent
      const last = p.lastSoldAt && (!fromHere || p.lastSoldAt > fromHere.date) ? { date: p.lastSoldAt } : fromHere;
      const lastSoldDate: string | null = last ? last.date : null;
      const daysSinceLastSale: number | null = last ? Math.floor((today - new Date(last.date).getTime()) / DAY) : null;
      const isStagnant = daysSinceLastSale === null || daysSinceLastSale >= stagnantDaysThreshold;

      return {
        ...p,
        isExpired,
        isNearExpiry,
        lastSoldDate,
        daysSinceLastSale,
        isStagnant
      };
    })
      // Products in stock first, sold-out ones after (stable: keeps the order within each group)
      .sort((a, b) => Number(a.quantity <= 0) - Number(b.quantity <= 0));
  }, [products, invoices, SYS_DATE, noExpiry, settings.expiryAlertDays, stagnantDaysThreshold]);

  // Toast auto dismiss
  useEffect(() => {
    if (generalAlert) {
      const tm = setTimeout(() => setGeneralAlert(null), 4000);
      return () => clearTimeout(tm);
    }
  }, [generalAlert]);

  // --- LOGIN HANDLER ---

  const handleLogout = () => {
    setCurrentUser(null);
    setCart([]);
    setBarcodeInput('');
    setSearchQuery('');
    setDiscountInput('0');
    setPaidUSDInput('');
    setPaidLBPInput('');
  };

  // --- TOAST TRIGGER ---
  const showToast = (type: 'success' | 'error' | 'warning', message: string) => {
    setGeneralAlert({ type, message });
  };

  // A device must always have accounts to sign in with (an empty list once came from an
  // older cloud download); fall back to the defaults
  useEffect(() => {
    if (storeLoaded && users.length === 0) {
      setUsers(DEFAULT_USERS);
      storage.setJSON('pos_users', DEFAULT_USERS);
    }
  }, [storeLoaded, users.length]);

  // Keep the signed-in account and open page across a page refresh; only "logout" ends
  // the session. The account is looked up again so a deleted user cannot come back.
  const sessionRestored = useRef(false);
  useEffect(() => {
    if (!storeLoaded || sessionRestored.current) return;
    sessionRestored.current = true;
    const saved = storage.getJSON<{ userId?: string; tab?: string } | null>(SESSION_KEY, null);
    const user = saved?.userId ? users.find(u => u.id === saved.userId) : undefined;
    if (user) {
      setCurrentUser(user);
      if (saved?.tab) setActiveTab(saved.tab);
    }
  }, [storeLoaded, users]);
  useEffect(() => {
    if (!sessionRestored.current) return;
    if (currentUser) storage.setJSON(SESSION_KEY, { userId: currentUser.id, tab: activeTab });
    else storage.removeItem(SESSION_KEY);
  }, [currentUser, activeTab]);

  // Live sync between every device signed in to the same cloud shop
  // Phone shops: devices left for repair (synced like the other lists)
  const [tradeIns, setTradeInsState] = useState<TradeIn[]>(() => storage.getJSON<TradeIn[]>('pos_tradeins', []));
  const setTradeIns = (rows: TradeIn[]) => {
    setTradeInsState(rows);
    storage.setJSON('pos_tradeins', rows);
  };
  // Daily sales totals brought from the previous program (Aronium), one record per month
  const [salesArchive, setSalesArchiveState] = useState<SalesArchiveMonth[]>(() => storage.getJSON<SalesArchiveMonth[]>('pos_sales_archive', []));
  const setSalesArchive = (rows: SalesArchiveMonth[]) => {
    setSalesArchiveState(rows);
    storage.setJSON('pos_sales_archive', rows);
  };
  const [repairs, setRepairsState] = useState<RepairTicket[]>(() => storage.getJSON<RepairTicket[]>('pos_repairs', []));
  const setRepairs = (rows: RepairTicket[]) => {
    setRepairsState(rows);
    storage.setJSON('pos_repairs', rows);
  };

  /** A service sold outside the cart (repair, top-up, instalment markup): one invoice line, counted in sales and profit. */
  const recordServiceSale = (sale: { productId: string; name: string; priceUSD: number; costUSD: number; paymentMethod: 'cash' | 'debt'; paidNowUSD: number; customerId?: string; note?: string; keepBalance?: boolean }): Invoice | null => {
    if (!isActivated && trialInvoicesUsed(invoices) >= TRIAL_LIMIT) {
      showToast('error', lang === 'ar' ? 'انتهت الفترة التجريبية (15 فاتورة). اشترك لتكمّل.' : 'Trial ended (15 invoices). Subscribe to continue.');
      return null;
    }
    const now = new Date();
    const inv: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}-${(invoices.length + 1).toString().padStart(4, '0')}`,
      date: SYS_DATE,
      time: now.toTimeString().slice(0, 5),
      items: [{ productId: sale.productId, productName: sale.name, priceUSD: sale.priceUSD, quantity: 1, totalUSD: sale.priceUSD, unitCostUSD: sale.costUSD }],
      subtotalUSD: sale.priceUSD,
      discountUSD: 0,
      totalUSD: sale.priceUSD,
      totalLBP: sale.priceUSD * settings.exchangeRate,
      paymentMethod: sale.paymentMethod,
      cashier: currentUser?.name || '',
      exchangeRate: settings.exchangeRate,
      paidAmountUSD: sale.paidNowUSD,
      ...(sale.customerId ? { customerId: sale.customerId } : {}),
      ...(sale.note ? { note: sale.note } : {}),
    };
    const updatedInvoices = [inv, ...invoices];
    setInvoices(updatedInvoices);
    storage.setJSON('pos_invoices', updatedInvoices);
    const debt = sale.priceUSD - sale.paidNowUSD;
    if (sale.paymentMethod === 'debt' && sale.customerId && debt > 0 && !sale.keepBalance) {
      const updatedCustomers = customers.map(c => (c.id === sale.customerId ? { ...c, creditBalance: c.creditBalance + debt } : c));
      setCustomers(updatedCustomers);
      storage.setJSON('pos_customers', updatedCustomers);
    }
    return inv;
  };

  /** Saves a sales invoice built outside the till (e.g. a trade-in exchange); false when the trial is used up. */
  const recordInvoice = (inv: Invoice): boolean => {
    if (!isActivated && trialInvoicesUsed(invoices) >= TRIAL_LIMIT) {
      showToast('error', lang === 'ar' ? 'انتهت الفترة التجريبية (15 فاتورة). اشترك لتكمّل.' : 'Trial ended (15 invoices). Subscribe to continue.');
      return false;
    }
    const updatedInvoices = [inv, ...invoices];
    setInvoices(updatedInvoices);
    storage.setJSON('pos_invoices', updatedInvoices);
    return true;
  };

  /** A repaired device handed back: its price becomes a sales invoice (parts cost counts in profit). */
  const deliverRepair = (t: RepairTicket, finalCostUSD: number, partsCostUSD: number, paymentMethod: 'cash' | 'debt'): string | null => {
    const remaining = Math.max(0, finalCostUSD - t.depositUSD);
    const inv = recordServiceSale({
      productId: `repair-${t.id}`,
      name: `${lang === 'ar' ? 'تصليح' : 'Repair'}: ${t.device} (${t.ticketNumber})`,
      priceUSD: finalCostUSD,
      costUSD: partsCostUSD,
      paymentMethod,
      // the deposit was taken at intake; on credit only the rest goes on the account
      paidNowUSD: paymentMethod === 'cash' ? remaining : t.depositUSD,
      customerId: t.customerId,
      ...(t.depositUSD > 0 ? { note: lang === 'ar' ? `عربون ${t.depositUSD.toFixed(2)}$ انقبض عند استلام الجهاز` : `Deposit ${t.depositUSD.toFixed(2)}$ taken at intake` } : {}),
    });
    if (!inv) return null;
    showToast('success', lang === 'ar' ? `انسلّم الجهاز وانسجّلت فاتورة ${inv.invoiceNumber} (${finalCostUSD.toFixed(2)}$).` : `Delivered; invoice ${inv.invoiceNumber} recorded.`);
    return inv.id;
  };

  // Phone shops: operator credit (Alfa / Touch) and instalment plans
  const [topupWallets, setTopupWalletsState] = useState<TopupWallet[]>(() => storage.getJSON<TopupWallet[]>('pos_topup_wallets', DEFAULT_TOPUP_WALLETS));
  const setTopupWallets = (rows: TopupWallet[]) => {
    setTopupWalletsState(rows);
    storage.setJSON('pos_topup_wallets', rows);
  };
  const [installments, setInstallmentsState] = useState<InstallmentPlan[]>(() => storage.getJSON<InstallmentPlan[]>('pos_installments', []));
  const setInstallments = (rows: InstallmentPlan[]) => {
    setInstallmentsState(rows);
    storage.setJSON('pos_installments', rows);
  };

  const cloudSync = useCloudSync({
    loaded: storeLoaded,
    SYS_DATE,
    lang,
    lists: {
      products: { items: products, set: setProducts },
      categories: { items: categories, set: setCategories },
      customers: { items: customers, set: setCustomers },
      suppliers: { items: suppliers, set: setSuppliers },
      promotions: { items: promotions, set: setPromotions },
      users: { items: users, set: setUsers },
      invoices: { items: invoices, set: setInvoices },
      returns: { items: returns, set: setReturns },
      waste: { items: waste, set: setWaste },
      expenses: { items: expenses, set: setExpenses },
      purchaseInvoices: { items: purchaseInvoices, set: setPurchaseInvoices },
      repairs: { items: repairs, set: setRepairs },
      salesArchive: { items: salesArchive, set: setSalesArchive },
      tradeIns: { items: tradeIns, set: setTradeIns },
      topupWallets: { items: topupWallets, set: setTopupWallets },
      installments: { items: installments, set: setInstallments },
    },
    settings,
    setSettings,
    showToast,
  });

  const accounts = useAccounts({ lang, users, setUsers, currentUser, setCurrentUser, loginUsername, loginPassword, setLoginError, showToast });
  const {
    isScreenLocked,
    setIsScreenLocked,
    lockPasscode,
    setLockPasscode,
    lockError,
    setLockError,
    isLockShaking,
    adminPasscode,
    adminRealName,
    setAdminRealName,
    cashierRealName,
    setCashierRealName,
    showSetupWizard,
    setShowSetupWizard,
    adminVerificationAction,
    adminVerificationOpen,
    setAdminVerificationOpen,
    adminVerificationPasswordInput,
    setAdminVerificationPasswordInput,
    adminVerificationError,
    setAdminVerificationError,
    adminVerificationTitle,
    executeWithAdminAuth,
    saveWizardData,
    setAccountPassword,
    handleUnlock,
    handleLogin,
  } = accounts;

  const printSpooler = usePrintSpooler({ lang, settings, setShowInvoiceReceipt, showToast });
  const {
    activePrintJobs,
    setActivePrintJobs,
    addPrintJob,
  } = printSpooler;

  const excelImport = useExcelImport({ SYS_DATE, syncWriteToCloud, lang, products, setProducts, categories, setCategories, showToast });
  const {
    showImportExcelModal,
    setShowImportExcelModal,
    importStatus,
    setImportStatus,
    importError,
    setImportError,
    parsedProducts,
    setParsedProducts,
    updateExistingOnMatch,
    setUpdateExistingOnMatch,
    downloadExcelTemplate,
    handleExcelImport,
    confirmExcelImport,
  } = excelImport;

  // Direct POS hardware (raw USB / serial receipt printing, cash drawer)
  // Licence (verified offline, refreshed against the licence server when online)
  /** Kind of shop (supermarket / phones): saved at once so it survives a refresh and syncs. */
  const saveBusinessType = (type: BusinessType) => {
    setSettings(prev => {
      const next = { ...prev, businessType: type };
      storage.setJSON('pos_settings', next);
      return next;
    });
  };

  const licenseState = useLicense({
    shopName: settings.shopName,
    ownerEmail: (users.find(u => u.username === 'admin')?.email || users.find(u => u.role === 'admin' && u.email)?.email || ''),
    lang,
    showToast,
    onActivated: () => {
      if (storage.getItem('pos_setup_wizard_completed') !== 'true') setShowSetupWizard(true);
    },
  });
  const { isActivated } = licenseState;

  // A key is sold for one kind of shop: it sets that kind and keeps it (settings, cloud sync or
  // edited storage can't switch a supermarket key to the phone-shop sections)
  const licensedBusinessType = licenseState.license?.businessType;
  useEffect(() => {
    if (licensedBusinessType && licensedBusinessType !== (settings.businessType || 'supermarket')) saveBusinessType(licensedBusinessType);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [licensedBusinessType, settings.businessType]);

  // Phone shops get their own look (blue, white and green; see index.css). The first time a shop
  // becomes a phone shop it switches to the light look, which is where that theme is designed.
  const isPhoneShop = settings.businessType === 'phones';
  useEffect(() => {
    document.documentElement.classList.toggle('biz-phones', isPhoneShop);
    if (isPhoneShop && storage.getItem('pos_phone_theme_set') !== 'true') {
      storage.setItem('pos_phone_theme_set', 'true');
      setTheme('light');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPhoneShop]);

  // The demo data follows the kind of shop (a phone shop shouldn't start with milk and bread)
  useEffect(() => {
    if (!storeLoaded || !settings.businessType) return;
    const swap = demoSwap(settings.businessType, { products, categories, suppliers, customers, invoices }, SYS_DATE);
    if (!swap) return;
    if (swap.products) { setProducts(swap.products); storage.setJSON('pos_products', swap.products); }
    if (swap.categories) { setCategories(swap.categories); storage.setJSON('pos_categories', swap.categories); }
    if (swap.suppliers) { setSuppliers(swap.suppliers); storage.setJSON('pos_suppliers', swap.suppliers); }
    if (swap.customers) { setCustomers(swap.customers); storage.setJSON('pos_customers', swap.customers); }
    if (swap.invoices) { setInvoices(swap.invoices); storage.setJSON('pos_invoices', swap.invoices); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeLoaded, settings.businessType]);

  // Every shop gets a permanent id once (synced to its other computers); licence keys are tied to it
  useEffect(() => {
    if (!storeLoaded || settings.shopUid) return;
    setSettings(prev => {
      if (prev.shopUid) return prev;
      const next = { ...prev, shopUid: crypto.randomUUID() };
      storage.setJSON('pos_settings', next);
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeLoaded, settings.shopUid]);

  // The licence admin page lists who is trying / using the program
  const ownerAccount = users.find(u => u.username === 'admin') || users.find(u => u.role === 'admin');
  const usedInvoices = trialInvoicesUsed(invoices);
  useEffect(() => {
    if (!storeLoaded || !licenseState.checked || !settings.shopUid) return;
    reportUsage({
      shopName: settings.shopName,
      businessType: settings.businessType,
      ownerName: ownerAccount?.email ? ownerAccount.name : undefined, // the seeded admin has no email nor a real name
      ownerEmail: ownerAccount?.email,
      ownerPhone: settings.phone,
      invoicesUsed: usedInvoices,
      licenseKey: licenseState.license?.key,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeLoaded, licenseState.checked, licenseState.license?.key, settings.shopUid, settings.shopName, settings.businessType, ownerAccount?.email, ownerAccount?.name, usedInvoices]);

  // Messages the admin sends to shops on trial (checked at start and every 5 minutes)
  const [inbox, setInbox] = useState<InboxMessage[]>([]);
  useEffect(() => {
    if (!storeLoaded || !licenseState.checked || isActivated) return;
    let stop = false;
    const check = () => fetchInbox().then(msgs => { if (!stop && msgs.length) setInbox(msgs); });
    const first = setTimeout(check, 3000);
    const timer = setInterval(check, 5 * 60 * 1000);
    return () => { stop = true; clearTimeout(first); clearInterval(timer); };
  }, [storeLoaded, licenseState.checked, isActivated]);
  const dismissMessage = (id: string) => {
    markMessageRead(id);
    setInbox(prev => prev.filter(m => m.id !== id));
  };
  const fillMessage = (text: string) => text
    .replace(/\{name\}/g, (ownerAccount?.email && ownerAccount.name) || (lang === 'ar' ? 'عزيزنا' : 'friend'))
    .replace(/\{shop\}/g, settings.shopName || (lang === 'ar' ? 'متجرك' : 'your shop'))
    .replace(/\{left\}/g, String(Math.max(0, TRIAL_LIMIT - usedInvoices)));

  // Several shops on one browser: the shop list shows each one's name and kind
  const [showShopSwitcher, setShowShopSwitcher] = useState(false);
  const hasOtherShops = listShops().length > 1;
  useEffect(() => {
    if (storeLoaded) updateActiveShop({ name: settings.shopName, businessType: settings.businessType });
  }, [storeLoaded, settings.shopName, settings.businessType]);

  // --- SUBSCRIPTION REQUEST: once approved on the admin page, activate with the key it carries ---
  const [showSubscribe, setShowSubscribe] = useState(false);
  const [subscriptionRequest, setSubscriptionRequest] = useState<StoredRequest | null>(() => getStoredRequest());
  useEffect(() => {
    if (!subscriptionRequest || licenseState.isLicensed) return;
    let stopped = false;
    const check = async () => {
      const st = await checkRequest(subscriptionRequest);
      if (stopped || !st) return;
      if (st.status === 'approved' && st.licenseKey) {
        stopped = true;
        clearStoredRequest();
        setSubscriptionRequest(null);
        await licenseState.applyActivation(st.licenseKey);
      } else if (st.status === 'rejected') {
        stopped = true;
        clearStoredRequest();
        setSubscriptionRequest(null);
        showToast('error', lang === 'ar' ? 'طلب الاشتراك ما انقبل. تواصل معنا لتعرف السبب.' : 'Your subscription request was declined. Please contact us.');
      }
    };
    check();
    const id = setInterval(check, 60_000);
    window.addEventListener('online', check);
    return () => { stopped = true; clearInterval(id); window.removeEventListener('online', check); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subscriptionRequest?.id, licenseState.isLicensed]);

  const printerHardware = usePrinterHardware({ settings, customers, lang, showToast });
  const {
    hardwarePrinterType,
    openCashDrawer,
    printInvoiceToRawHardware,
  } = printerHardware;

  const posRegister = usePosRegister({ SYS_DATE, syncWriteToCloud, lang, products, setProducts, settings, invoices, setInvoices, customers, setCustomers, promotions, activeTab, currentUser, setIsCustomerModalOpen, setModalCustomerSearch, setIsAddingNewCustomerInModal, setNewCustName, setNewCustPhone, setNewCustType, setNewCustLimit, posLayoutMode, setShowInvoiceReceipt, setExpiryWarningModal, isActivated, setShowPurchaseContactModal, setSelectedScaleProduct, setSimulatedWeight, setIsScaleSimulatorOpen, processedProducts, showToast, hardwarePrinterType, openCashDrawer });
  const {
    cart,
    setCart,
    setBarcodeInput,
    setSearchQuery,
    setDiscountInput,
    isDiscountModalOpen,
    isNumpadOpen,
    setPaidUSDInput,
    setPaidLBPInput,
    isTouchPaymentModalOpen,
    paymentMethod,
    selectedCustomerId,
    setSelectedCustomerId,
    handleBarcodeSubmit,
    addToCart,
  } = posRegister;

  // Physical keyboard listener for virtual numpads (Touch payment & touch numpad modals)

  const storeActions = useStoreActions({ SYS_DATE, syncWriteToCloud, lang, products, setProducts, categories, setCategories, waste, setWaste, promotions, setPromotions, setExpenses, showToast, executeWithAdminAuth });
  const {
    handleAddNewCategory,
    handleProductsChange,
    deleteProduct,
    handleExpensesChange,
    handlePromotionsChange,
    handleAddStagnantPromotion,
    handleQuickWasteFromExpiry,
  } = storeActions;


  // Persist the products list locally and mirror the single changed product to the cloud

  const openImportExcelModal = () => {
    setImportStatus('idle');
    setImportError(null);
    setParsedProducts([]);
    setShowImportExcelModal(true);
  };

  const openBarcodeLabelPrint = (p: Product) => {
    setBarcodeLabelProduct(p);
    setBarcodeLabelCopies(1);
  };

  const invoiceActions = useInvoiceActions({ SYS_DATE, syncWriteToCloud, lang, products, setProducts, invoices, setInvoices, customers, setCustomers, returns, setReturns, setShowInvoiceReceipt, showToast, executeWithAdminAuth });
  const {
    handleCancelWholeInvoice,
    handleReturnSingleItem,
    handleDeleteInvoice,
  } = invoiceActions;

  // Keep the built-in admin / kaseer login credentials in sync when edited from the users tab
  const handleDefaultAccountUpdated = (username: 'admin' | 'kaseer', name: string, newPassword: string | null) => {
    if (username === 'admin') {
      storage.setItem('pos_admin_real_name', name);
      setAdminRealName(name);
      if (newPassword) setAccountPassword('admin', newPassword);
    } else {
      storage.setItem('pos_cashier_real_name', name);
      setCashierRealName(name);
      if (newPassword) setAccountPassword('kaseer', newPassword);
    }
  };

  // --- UPDATE SYSTEM GENERAL SETTINGS ---

  const dataMaintenance = useDataMaintenance({ lang, products, setProducts, settings, setInvoices, setCustomers, setSuppliers, setReturns, setWaste, setPromotions, setExpenses, setPurchaseInvoices, showToast, executeWithAdminAuth });
  const {
    handleUpdateGeneralSettings,
    handleRecalculatePricesWithMargin,
    handleWipeSalesInvoicesOnly,
    handleWipeProductsAndCategoriesOnly,
    handleWipeEntireSystemData,
  } = dataMaintenance;

  // --- COMPUTE STATISTICS FOR GRAPH & REPORT ---
  const totalSalesUSD = invoices.reduce((sum, inv) => sum + inv.totalUSD, 0);
  const totalSalesLBP = totalSalesUSD * settings.exchangeRate;
  
  // Calculate top sold items
  const productSalesMap: { [key: string]: { name: string; qty: number; amt: number } } = {};
  invoices.forEach(inv => {
    inv.items.forEach(item => {
      if (!productSalesMap[item.productId]) {
        productSalesMap[item.productId] = { name: item.productName, qty: 0, amt: 0 };
      }
      productSalesMap[item.productId].qty += item.quantity;
      productSalesMap[item.productId].amt += item.totalUSD;
    });
  });

  const topSoldProductsList = Object.values(productSalesMap)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  const renderVirtualKeyboard = () => {
    return (
      <VirtualKeyboard
        setBarcodeInput={setBarcodeInput}
        setSearchQuery={setSearchQuery}
        isBarcodeKeyboardOpen={isBarcodeKeyboardOpen}
        setIsBarcodeKeyboardOpen={setIsBarcodeKeyboardOpen}
        keyboardTarget={keyboardTarget}
        theme={theme}
        setTerminalProductPage={setTerminalProductPage}
        handleBarcodeSubmit={handleBarcodeSubmit}
      />
    );
  };

  // Render role lockout screens for cashiers
  // PRESTIGIOUS INTEGRATED SALES LOCK SCREEN
  const renderLockScreen = () => {
    return (
      <LockScreen
        SYS_DATE={SYS_DATE}
        lang={lang}
        invoices={invoices}
        currentUser={currentUser}
        setIsScreenLocked={setIsScreenLocked}
        lockPasscode={lockPasscode}
        setLockPasscode={setLockPasscode}
        lockError={lockError}
        setLockError={setLockError}
        isLockShaking={isLockShaking}
        handleUnlock={handleUnlock}
        handleLogout={handleLogout}
        keyboardPin={!isPhoneShop}
      />
    );
  };

  // IF SCREEN IS LOCKED (AND USER IS CURRENTLY LOGGED IN), SHOW LOCK SCREEN
  if (currentUser && isScreenLocked) {
    return renderLockScreen();
  }

  // IF NOT LOGGED IN, SHOW BEAUTIFUL LOGIN SCREEN (after the kind of shop is chosen)
  if (!currentUser) {
    // Wait for the saved licence: it decides the kind of shop (no flash of the business chooser)
    if (!licenseState.checked) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-emerald-50 via-slate-50 to-emerald-100/30" id="app-loading">
          <BeeCashMark className="w-16 h-16 animate-pulse" />
        </div>
      );
    }
    const storedType = storeLoaded ? settings.businessType : storage.getJSON<Partial<SystemSettings>>('pos_settings', {}).businessType;
    const chosenBusinessType: BusinessType | null = licensedBusinessType || storedType || null;
    return (
      <>
      <LoginScreen
        SYS_DATE={SYS_DATE}
        lang={lang}
        handleToggleLang={handleToggleLang}
        loginUsername={loginUsername}
        setLoginUsername={setLoginUsername}
        loginPassword={loginPassword}
        setLoginPassword={setLoginPassword}
        loginError={loginError}
        handleLogin={handleLogin}
        needsOwnerSetup={!adminPasscode && !accounts.cashierPasscode && !users.some(u => u.password)}
        onCreateOwner={(name, email, password, shopName) => {
          setSettings(prev => {
            const next = { ...prev, shopName };
            storage.setJSON('pos_settings', next);
            return next;
          });
          return accounts.createOwnerAccount(name, email, password);
        }}
        businessType={chosenBusinessType}
        onChooseBusiness={saveBusinessType}
        businessLocked={!!licensedBusinessType}
        shopName={hasOtherShops ? settings.shopName : ''}
        onSwitchShop={() => setShowShopSwitcher(true)}
        onForgotPassword={() => setShowForgotPassword(true)}
        onJoinCloud={() => setShowCloudJoin(true)}
      />
      {showShopSwitcher && <ShopSwitcherModal lang={lang} onClose={() => setShowShopSwitcher(false)} />}
      {showCloudJoin && (
        <CloudJoinModal lang={lang} onBeforeSignIn={cloudSync.joinByDownload} onClose={() => setShowCloudJoin(false)} />
      )}
      {cloudSync.choicePending && <CloudAlignModal lang={lang} onChoose={cloudSync.resolveChoice} />}
      {showForgotPassword && (
        <ForgotPasswordModal
          lang={lang}
          isLicensed={licenseState.isLicensed}
          verifyOwnerKey={licenseState.verifyOwnerKey}
          users={users}
          resetPassword={(username, plain) => accounts.setAccountPassword(username, plain)}
          linkEmail={(username, email) => setUsers(prev => {
            const updated = prev.map(u => (u.username === username ? { ...u, email } : u));
            storage.setJSON('pos_users', updated);
            return updated;
          })}
          onClose={() => setShowForgotPassword(false)}
          onDone={(email) => {
            setShowForgotPassword(false);
            setLoginUsername(email);
            setLoginPassword('');
            showToast('success', lang === 'ar' ? 'تم تعيين كلمة المرور الجديدة. سجّل الدخول بالإيميل وكلمة المرور الجديدة.' : 'New password set. Sign in with your email and the new password.');
          }}
        />
      )}
      </>
    );
  }

  // Screen and account controls: a tab in Settings (they used to sit in the top header)
  const displayAccountPanel = (
    <DisplayAccountPanel
      lang={lang}
      SYS_DATE={SYS_DATE}
      currentUser={currentUser}
      handleToggleLang={handleToggleLang}
      toggleFullScreen={toggleFullScreen}
      theme={theme}
      setTheme={setTheme}
      posLayoutMode={posLayoutMode}
      setPosLayoutMode={setPosLayoutMode}
      globalFontScale={globalFontScale}
      setGlobalFontScale={setGlobalFontScale}
      globalButtonScale={globalButtonScale}
      setGlobalButtonScale={setGlobalButtonScale}
      globalZoomScale={globalZoomScale}
      setGlobalZoomScale={setGlobalZoomScale}
      onLock={() => {
        setIsScreenLocked(true);
        storage.setItem('pos_screen_locked', 'true');
        setLockPasscode('');
        setLockError('');
        showToast('success', lang === 'ar' ? 'تم قفل الشاشة' : 'Screen locked');
      }}
      onSwitchShop={() => { handleLogout(); setShowShopSwitcher(true); }}
      handleLogout={handleLogout}
      showToast={showToast}
    />
  );

  // Settings > "Move from Aronium": saves every list the import produced
  const applyAroniumImport = (plan: AroniumPlan) => {
    setCategories(plan.categories); storage.setJSON('pos_categories', plan.categories);
    setProducts(plan.products); storage.setJSON('pos_products', plan.products);
    setCustomers(plan.customers); storage.setJSON('pos_customers', plan.customers);
    setSuppliers(plan.suppliers); storage.setJSON('pos_suppliers', plan.suppliers);
    const nextInvoices = [...invoices, ...plan.invoices].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
    setInvoices(nextInvoices); storage.setJSON('pos_invoices', nextInvoices);
    const nextPurchases = [...purchaseInvoices, ...plan.purchases].sort((a, b) => b.date.localeCompare(a.date));
    setPurchaseInvoices(nextPurchases); storage.setJSON('pos_purchases', nextPurchases);
    const byMonth = new Map(salesArchive.map(m => [m.id, m]));
    for (const m of plan.archive) byMonth.set(m.id, m);
    setSalesArchive([...byMonth.values()].sort((a, b) => a.id.localeCompare(b.id)));
  };
  const aroniumPanel = (
    <AroniumImportPanel
      lang={lang}
      exchangeRate={settings.exchangeRate}
      current={{ products, categories, customers, suppliers, invoices, purchases: purchaseInvoices }}
      onApply={applyAroniumImport}
      showToast={showToast}
    />
  );

  // MAIN SYSTEM PAGE
  return (
    <div className={`bg-[#F8FAFC] flex flex-col font-sans text-slate-800 w-full max-w-none overflow-x-hidden ${activeTab === 'pos' ? 'h-screen overflow-hidden' : 'min-h-screen md:h-screen md:overflow-hidden'}`} id="main-system" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Global CSS Style tag for dynamic font and button scale */}
      <style>{`
        html {
          /* Display size scales the rem-based layout via the root font size. CSS zoom on <html>
             shrank viewport units too and left an empty strip on the side and bottom. */
          font-size: ${globalFontScale * globalZoomScale * 100}% !important;
          width: 100% !important;
          height: 100% !important;
          ${activeTab === 'pos' ? 'overflow: hidden !important;' : ''}
        }
        
        body {
          width: 100% !important;
          margin: 0;
          padding: 0;
          ${activeTab === 'pos' ? `
            height: 100vh !important;
            width: 100vw !important;
            overflow: hidden !important;
            background-color: ${theme === 'dark' ? '#121213' : '#F8FAFC'} !important;
          ` : 'min-height: 100vh !important;'}
        }

        #root {
          width: 100% !important;
          height: 100vh !important;
          min-height: 100vh !important;
          display: flex;
          flex-direction: column;
          ${activeTab === 'pos' ? 'overflow: hidden !important;' : ''}
        }

        ${activeTab === 'pos' ? `
          #main-system {
            height: 100vh !important;
            width: 100vw !important;
            overflow: hidden !important;
            background-color: ${theme === 'dark' ? '#121213' : '#F8FAFC'} !important;
          }
          #system-footer {
            width: 100% !important;
            max-width: 100% !important;
            margin-left: 0 !important;
            margin-right: 0 !important;
          }
        ` : ''}
        
        @media print {
          html {
            font-size: 100% !important;
          }
          body {
            zoom: 1 !important;
            width: 100% !important;
            min-height: auto !important;
          }
        }

        /* Exclude printed elements or specific modals from font scaling */
        .print-receipt, .receipt-preview, .receipt-container, .no-global-scale {
          font-size: 14px !important;
        }

        /* Button & Interactive Sizing Scale */
        button:not(.no-btn-scale, .receipt-preview *, .print-receipt *, .receipt-container *, .numpad-key, .flat-numpad-key, .flat-numpad-key *),
        [role="button"]:not(.no-btn-scale, .receipt-preview *, .print-receipt *, .receipt-container *, .numpad-key, .flat-numpad-key, .flat-numpad-key *) {
          zoom: ${globalButtonScale} !important;
        }
      `}</style>
      {/* Floating Toast Notification Box */}
      <AnimatePresence>
        {generalAlert && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-[100000] max-w-md w-full px-4 select-none no-print"
          >
            <div 
              className={`shadow-xl rounded-2xl px-5 py-4 border text-right flex items-center justify-between gap-3 backdrop-blur-md ${
                generalAlert.type === 'success'
                  ? 'bg-emerald-600 border-emerald-500 text-white shadow-emerald-500/20'
                  : generalAlert.type === 'error'
                  ? 'bg-rose-600 border-rose-500 text-white shadow-rose-500/20'
                  : 'bg-amber-600 border-amber-500 text-white shadow-amber-500/20'
              }`}
            >
              <div className="flex items-center gap-3 flex-row-reverse w-full text-right">
                <div className="shrink-0">
                  {generalAlert.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : generalAlert.type === 'error' ? <XCircle className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
                </div>
                <p className="text-xs sm:text-sm font-extrabold flex-1 leading-normal text-right">
                  {generalAlert.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGeneralAlert(null)}
                className="text-white hover:text-slate-200 transition-all font-bold p-1 bg-white/10 hover:bg-white/20 rounded-lg text-xs hover:scale-105 active:scale-95 cursor-pointer"
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic post-activation Owner Account Configuration Wizard overlay */}
      {showSetupWizard && (
        <SetupWizardModal
          lang={lang}
          adminRealName={adminRealName}
          cashierRealName={cashierRealName}
          saveWizardData={saveWizardData}
          showToast={showToast}
        />
      )}

      {inbox.length > 0 && !showSubscribe && (
        <TrialMessageModal
          lang={lang}
          text={fillMessage(inbox[0].text)}
          more={inbox.length - 1}
          onSubscribe={() => { dismissMessage(inbox[0].id); setShowSubscribe(true); }}
          onClose={() => dismissMessage(inbox[0].id)}
        />
      )}

      {showSubscribe && (
        <SubscribeModal
          lang={lang}
          businessType={settings.businessType || 'supermarket'}
          shopName={settings.shopName}
          ownerName={users.find(u => u.username === 'admin')?.name || ''}
          ownerEmail={users.find(u => u.username === 'admin')?.email || ''}
          onClose={() => setShowSubscribe(false)}
          onSubmitted={req => setSubscriptionRequest(req)}
        />
      )}

      {/* --- TOP BRAND HEADER BAR --- */}
      {isPhoneShop ? (
      <AppHeaderClassic
        onSwitchShop={() => { handleLogout(); setShowShopSwitcher(true); }}
        SYS_DATE={SYS_DATE}
        lang={lang}
        handleToggleLang={handleToggleLang}
        toggleFullScreen={toggleFullScreen}
        settings={settings}
        invoices={invoices}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        theme={theme}
        setTheme={setTheme}
        posLayoutMode={posLayoutMode}
        setPosLayoutMode={setPosLayoutMode}
        globalFontScale={globalFontScale}
        setGlobalFontScale={setGlobalFontScale}
        globalButtonScale={globalButtonScale}
        setGlobalButtonScale={setGlobalButtonScale}
        globalZoomScale={globalZoomScale}
        setGlobalZoomScale={setGlobalZoomScale}
        setIsScreenLocked={setIsScreenLocked}
        setLockPasscode={setLockPasscode}
        setLockError={setLockError}
        setShowPurchaseContactModal={setShowPurchaseContactModal}
        onSubscribe={() => setShowSubscribe(true)}
        subscriptionPending={!!subscriptionRequest}
        handleLogout={handleLogout}
        showToast={showToast}
        license={licenseState}
      />
      ) : (
      <AppHeader
        lang={lang}
        settings={settings}
        invoices={invoices}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        posLayoutMode={posLayoutMode}
        setShowPurchaseContactModal={setShowPurchaseContactModal}
        onSubscribe={() => setShowSubscribe(true)}
        subscriptionPending={!!subscriptionRequest}
        license={licenseState}
      />
      )}

      {cloudSync.choicePending && <CloudAlignModal lang={lang} onChoose={cloudSync.resolveChoice} />}

      <CloudBackupBanner
        lang={lang}
        SYS_DATE={SYS_DATE}
        isAdmin={currentUser.role === 'admin'}
        openCloudSync={() => setActiveTab('firebase_sync')}
      />

      {/* --- PRIMARY LAYOUT (SIDEBAR RIGHT / CONTENT LEFT) --- */}
      <div className={`flex-1 w-full flex flex-col md:flex-row ${
        activeTab === 'pos' && posLayoutMode === 'terminal'
          ? 'px-0 py-0 gap-0 h-full min-h-0 overflow-hidden max-w-none w-full'
          : activeTab === 'pos'
          ? 'px-2 sm:px-4 py-3 gap-3.5 flex-1 h-full min-h-0 overflow-hidden max-w-none w-full'
          // Tablets and computers: only the page content scrolls; header and sidebar stay put
          : 'px-2 sm:px-4 lg:px-4 py-4 gap-4 max-w-none w-full md:min-h-0 md:overflow-hidden'
      }`}>
        
        {/* RIGHT SIDEBAR MODULES */}
        <Sidebar
          lang={lang}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          cart={cart}
          posLayoutMode={posLayoutMode}
          sidebarCollapsed={sidebarCollapsed}
          setSidebarCollapsed={setSidebarCollapsed}
          businessType={settings.businessType}
        />

        <main className={`flex-1 min-w-0 w-full ${
          activeTab === 'pos'
            ? 'h-full flex flex-col min-h-0 overflow-hidden'
            : 'flex flex-col min-h-0 md:h-full md:overflow-y-auto md:pe-1'
        }`} id="main-content-workspace">

          {/* ACTIVE TERMINAL TAB WRAPPER */}
          {activeTab === 'pos' && posLayoutMode === 'terminal' && (
            isPhoneShop ? (
            <PosTerminalScreenClassic
              register={posRegister}
              SYS_DATE={SYS_DATE}
              lang={lang}
              setLang={setLang}
              toggleFullScreen={toggleFullScreen}
              products={products}
              categories={posCategories}
              settings={settings}
              customers={customers}
              promotions={promotions}
              theme={theme}
              setTheme={setTheme}
              setPosLayoutMode={setPosLayoutMode}
              terminalProductPage={terminalProductPage}
              setTerminalProductPage={setTerminalProductPage}
              terminalItemsPerPage={terminalItemsPerPage}
              setTerminalItemsPerPage={setTerminalItemsPerPage}
              executeWithAdminAuth={executeWithAdminAuth}
              processedProducts={processedProducts}
              showToast={showToast}
              openCashDrawer={openCashDrawer}
              handleLogout={handleLogout}
              businessType={settings.businessType}
              onOpenTab={tab => setActiveTab(tab as typeof activeTab)}
            />
            ) : (
            <PosTerminalScreen
              register={posRegister}
              SYS_DATE={SYS_DATE}
              lang={lang}
              setLang={setLang}
              toggleFullScreen={toggleFullScreen}
              products={products}
              categories={posCategories}
              settings={settings}
              customers={customers}
              promotions={promotions}
              theme={theme}
              setTheme={setTheme}
              setPosLayoutMode={setPosLayoutMode}
              terminalProductPage={terminalProductPage}
              setTerminalProductPage={setTerminalProductPage}
              terminalItemsPerPage={terminalItemsPerPage}
              setTerminalItemsPerPage={setTerminalItemsPerPage}
              executeWithAdminAuth={executeWithAdminAuth}
              processedProducts={processedProducts}
              showToast={showToast}
              openCashDrawer={openCashDrawer}
              handleLogout={handleLogout}
              businessType={settings.businessType}
              onOpenTab={tab => setActiveTab(tab as typeof activeTab)}
            />
            )
          )}

          {activeTab === 'pos' && posLayoutMode === 'modern' && (
            <PosModernScreen
              register={posRegister}
              SYS_DATE={SYS_DATE}
              lang={lang}
              products={products}
              categories={posCategories}
              settings={settings}
              promotions={promotions}
              isBarcodeKeyboardOpen={isBarcodeKeyboardOpen}
              setIsBarcodeKeyboardOpen={setIsBarcodeKeyboardOpen}
              keyboardTarget={keyboardTarget}
              setKeyboardTarget={setKeyboardTarget}
              setTheme={setTheme}
              setPosLayoutMode={setPosLayoutMode}
              setExpiryWarningModal={setExpiryWarningModal}
              sortedCategoriesBySales={sortedCategoriesBySales}
              processedProducts={processedProducts}
              showToast={showToast}
              hardwarePrinterType={hardwarePrinterType}
              openCashDrawer={openCashDrawer}
              renderVirtualKeyboard={renderVirtualKeyboard}
            />
          )}

          {/* ==========================================
              TAB EXTENSION A: CUSTOMERS AND LOYALTY ()
              ========================================== */}
          {activeTab === 'customers' && (
            <CustomersTab 
              customers={customers}
              setCustomers={setCustomers}
              lang={lang}
              showToast={showToast}
              invoices={invoices}
            />
          )}

          {/* ==========================================
              SUPPLIERS AND ACCOUNTS PAYABLE ()
              ========================================== */}
          {activeTab === 'repairs' && (
            <RepairsTab
              lang={lang}
              sysDate={SYS_DATE}
              settings={settings}
              repairs={repairs}
              setRepairs={setRepairs}
              customers={customers}
              showToast={showToast}
              onDeliver={deliverRepair}
            />
          )}

          {activeTab === 'topups' && (
            <TopupsTab
              lang={lang}
              sysDate={SYS_DATE}
              wallets={topupWallets}
              setWallets={setTopupWallets}
              invoices={invoices}
              customers={customers}
              showToast={showToast}
              onSell={recordServiceSale}
            />
          )}

          {activeTab === 'installments' && (
            <InstallmentsTab
              lang={lang}
              sysDate={SYS_DATE}
              settings={settings}
              plans={installments}
              setPlans={setInstallments}
              invoices={invoices}
              customers={customers}
              setCustomers={setCustomers}
              showToast={showToast}
              onMarkup={recordServiceSale}
            />
          )}

          {activeTab === 'tradeins' && (
            <TradeInsTab
              lang={lang}
              sysDate={SYS_DATE}
              settings={settings}
              tradeIns={tradeIns}
              setTradeIns={setTradeIns}
              products={products}
              setProducts={setProducts}
              categories={categories}
              setCategories={setCategories}
              purchaseInvoices={purchaseInvoices}
              setPurchaseInvoices={setPurchaseInvoices}
              customers={customers}
              setCustomers={setCustomers}
              showToast={showToast}
              onSaleInvoice={recordInvoice}
              cashierName={currentUser?.name || ''}
              exchangeRate={settings.exchangeRate}
            />
          )}

          {activeTab === 'suppliers' && (
            <SuppliersTab
              suppliers={suppliers}
              setSuppliers={setSuppliers}
              lang={lang}
              showToast={showToast}
            />
          )}

          {/* ==========================================
              TAB EXTENSION B: RETURNS & WASTE OF STOCK ()
              ========================================== */}
          {activeTab === 'returns_waste' && (
            <ReturnsWasteTab 
              products={products}
              setProducts={setProducts}
              invoices={invoices}
              returns={returns}
              setReturns={setReturns}
              waste={waste}
              setWaste={setWaste}
              customers={customers}
              setCustomers={setCustomers}
              lang={lang}
              showToast={showToast}
              sysDate={SYS_DATE}
              currentUserRole={currentUser.role}
            />
          )}

          {/* ==========================================
              TAB EXTENSION C: PROCUREMENT & PURCHASES ()
              ========================================== */}
          {activeTab === 'purchases' && (
            (currentUser.role !== 'admin' && currentUser.role !== 'accountant') ? <AdminOnlyNotice userName={currentUser?.name} /> : (
              isPhoneShop ? (
              <PurchasesTabClassic 
                products={products}
                setProducts={setProducts}
                categories={categories}
                setCategories={setCategories}
                purchaseInvoices={purchaseInvoices}
                setPurchaseInvoices={setPurchaseInvoices}
                lang={lang}
                showToast={showToast}
                sysDate={SYS_DATE}
                noExpiry={noExpiry}
              />
              ) : (
              <PurchasesTab 
                products={products}
                setProducts={setProducts}
                categories={categories}
                setCategories={setCategories}
                purchaseInvoices={purchaseInvoices}
                setPurchaseInvoices={setPurchaseInvoices}
                lang={lang}
                showToast={showToast}
                sysDate={SYS_DATE}
                noExpiry={noExpiry}
              />
              )
            )
          )}

          {/* ==========================================
              TAB EXTENSION W: WAREHOUSE & STOCK TRANSFERS ()
              ========================================== */}
          {activeTab === 'warehouse' && (
            (currentUser.role !== 'admin' && currentUser.role !== 'accountant') ? <AdminOnlyNotice userName={currentUser?.name} /> : (
              <WarehouseTab 
                products={products}
                setProducts={setProducts}
                categories={categories}
                lang={lang}
                showToast={showToast}
                sysDate={SYS_DATE}
              />
            )
          )}

          {/* ==========================================
              TAB 2: INVENTORY - ARABIC TABLE VIEW ()
              ========================================== */}
          {activeTab === 'inventory' && (
            <InventoryTab
              products={products}
              processedProducts={processedProducts}
              categories={categories}
              settings={settings}
              currentUser={currentUser}
              today={SYS_DATE}
              stagnantDaysThreshold={stagnantDaysThreshold}
              setStagnantDaysThreshold={setStagnantDaysThreshold}
              lang={lang}
              showToast={showToast}
              onProductsChange={handleProductsChange}
              onDeleteProduct={deleteProduct}
              onOpenImport={openImportExcelModal}
              onPrintBarcodeLabel={openBarcodeLabelPrint}
              onAddCategory={() => setShowAddCategoryModal(true)}
            />
          )}

          {/* ==========================================
              TAB 3: STOCK COUNT - PHYSICAL RESOLUTION ()
              ========================================== */}
          {activeTab === 'stock_count' && (
            <div className="space-y-6" id="tab-stock-reconciliation">
              {(currentUser.role !== 'admin' && currentUser.role !== 'accountant') ? (
                <AdminOnlyNotice userName={currentUser?.name} />
              ) : (
                <StockCountTab
                  products={products}
                  setProducts={setProducts}
                  lang={lang}
                  showToast={showToast}
                />
              )}
            </div>
          )}

          {/* ==========================================
              TAB 4: REPORTS & FINANCIAL GRAPHICS ()
              ========================================== */}
          {activeTab === 'reports' && (
            <div className="space-y-6" id="tab-reports-view">
              {(currentUser.role !== 'admin' && currentUser.role !== 'accountant') ? (
                <AdminOnlyNotice userName={currentUser?.name} />
              ) : (
                <ReportsTab
                  products={products}
                  invoices={invoices}
                  returns={returns}
                  waste={waste}
                  promotions={promotions}
                  expenses={expenses}
                  settings={settings}
                  theme={theme}
                  today={SYS_DATE}
                  lang={lang}
                  showToast={showToast}
                  totalSalesUSD={totalSalesUSD}
                  totalSalesLBP={totalSalesLBP}
                  topSoldProductsList={topSoldProductsList}
                  stockAuditReportLoc={stockAuditReportLoc}
                  setStockAuditReportLoc={setStockAuditReportLoc}
                  onExpensesChange={handleExpensesChange}
                  onAddStagnantPromotion={handleAddStagnantPromotion}
                  onQuickWaste={handleQuickWasteFromExpiry}
                  onPrintReport={setPrintReportType}
                />
              )}
              {(currentUser.role === 'admin' || currentUser.role === 'accountant') && <SalesArchivePanel archive={salesArchive} lang={lang} />}
            </div>
          )}

          {/* ==========================================
              TAB 5: INVOICES LOG / COPIES ()
              ========================================== */}
          {activeTab === 'invoices' && (
            <InvoicesLogTab
              invoices={invoices}
              onOpenInvoice={setShowInvoiceReceipt}
              onDeleteInvoice={handleDeleteInvoice}
              lang={lang}
              showToast={showToast}
            />
          )}

          {/* ==========================================
              TAB 6: USERS/EMPLOYEE CONTROLLER ()
              ========================================== */}
          {activeTab === 'users' && (
            <div className={`space-y-6 ${isPhoneShop ? '' : 'lg:flex-1 lg:min-h-0 lg:flex lg:flex-col'}`} id="tab-users-settings">
              {currentUser.role !== 'admin' ? (
                <AdminOnlyNotice userName={currentUser?.name} />
              ) : (
                <UsersTab
                  users={users}
                  setUsers={setUsers}
                  currentUser={currentUser}
                  setCurrentUser={setCurrentUser}
                  lang={lang}
                  showToast={showToast}
                  onDefaultAccountUpdated={handleDefaultAccountUpdated}
                  splitScroll={!isPhoneShop}
                />
              )}
            </div>
          )}

          {/* ==========================================
              TAB 6.5: BATCH PRICE LABELS DESIGNER ()
              ========================================== */}
          {activeTab === 'shelf_tags' && (
            <ShelfTagsTab
              products={products}
              promotions={promotions}
              settings={settings}
              lang={lang}
              sysDate={SYS_DATE}
              showToast={showToast}
            />
          )}

          {activeTab === 'price_labels' && (
            <PriceLabelsTab
              products={products}
              settings={settings}
              theme={theme}
              lang={lang}
              showToast={showToast}
            />
          )}

          {/* ==========================================
              TAB 7: GENERAL SETTINGS EDITOR ()
              ========================================== */}
          {activeTab === 'settings' && (
            <div className="space-y-6" id="tab-settings-view">
              {currentUser.role !== 'admin' ? (
                <>
                  {!isPhoneShop && displayAccountPanel}
                  <AdminOnlyNotice userName={currentUser?.name} />
                </>
              ) : (
                <SettingsTab
                  licensedBusinessType={licensedBusinessType}
                  settings={settings}
                  setSettings={setSettings}
                  invoices={invoices}
                  lang={lang}
                  showToast={showToast}
                  onSaveSettings={handleUpdateGeneralSettings}
                  onRecalculatePrices={handleRecalculatePricesWithMargin}
                  displayPanel={displayAccountPanel}
                  importPanel={isPhoneShop ? undefined : aroniumPanel}
                  classicSizes={isPhoneShop ? React.cloneElement(displayAccountPanel, { part: 'sizes' }) : undefined}
                  printerHardware={printerHardware}
                  spooler={{ activePrintJobs, setActivePrintJobs, addPrintJob }}
                  license={licenseState}
                  openSetupWizard={() => setShowSetupWizard(true)}
                  contactForm={{
                    contactName, setContactName,
                    contactPhone, setContactPhone,
                    contactEmail, setContactEmail,
                    contactShop, setContactShop,
                    contactMessage, setContactMessage,
                  }}
                  dataWipe={{
                    onWipeSales: handleWipeSalesInvoicesOnly,
                    onWipeProducts: handleWipeProductsAndCategoriesOnly,
                    onWipeAll: handleWipeEntireSystemData,
                  }}
                />
            )}
          </div>
        )}

          {/* ==========================================
              TAB 7.5: OFFERS & PROMOTIONS TAB ()
              ========================================== */}
          {activeTab === 'promotions' && (
            <PromotionsTab
              products={products}
              promotions={promotions}
              onPromotionsChange={handlePromotionsChange}
              today={SYS_DATE}
              lang={lang}
              showToast={showToast}
            />
          )}

          {/* ==========================================
              TAB 8: FIREBASE CLOUD SYNC TAB ()
              ========================================== */}
          {activeTab === 'firebase_sync' && (
            <div className="space-y-6" id="tab-firebase-sync-section">
              {currentUser.role !== 'admin' ? (
                <AdminOnlyNotice userName={currentUser?.name} />
              ) : (
                <FirebaseSyncTab
                  lang={lang}
                  liveSync={cloudSync}
                  showToast={showToast}
                  products={products}
                  setProducts={setProducts}
                  categories={categories}
                  setCategories={setCategories}
                  invoices={invoices}
                  setInvoices={setInvoices}
                  customers={customers}
                  setCustomers={setCustomers}
                  suppliers={suppliers}
                  setSuppliers={setSuppliers}
                  returns={returns}
                  setReturns={setReturns}
                  waste={waste}
                  setWaste={setWaste}
                  promotions={promotions}
                  setPromotions={setPromotions}
                  expenses={expenses}
                  setExpenses={setExpenses}
                  purchaseInvoices={purchaseInvoices}
                  setPurchaseInvoices={setPurchaseInvoices}
                  settings={settings}
                  setSettings={setSettings}
                />
              )}
            </div>
          )}
        </main>

      </div>

          {/* ==========================================
              MODAL: EXCEL PRODUCTS IMPORT ()
              ========================================== */}
          {showImportExcelModal && (
            <ImportExcelModal
              lang={lang}
              setShowImportExcelModal={setShowImportExcelModal}
              importStatus={importStatus}
              setImportStatus={setImportStatus}
              importError={importError}
              parsedProducts={parsedProducts}
              setParsedProducts={setParsedProducts}
              updateExistingOnMatch={updateExistingOnMatch}
              setUpdateExistingOnMatch={setUpdateExistingOnMatch}
              downloadExcelTemplate={downloadExcelTemplate}
              handleExcelImport={handleExcelImport}
              confirmExcelImport={confirmExcelImport}
            />
          )}

          {/* ==========================================
              MODAL: DETAILED INVOICE RECEIPT PREVIEW (thermal + digital)
              ========================================== */}
          {showInvoiceReceipt && (
        <InvoiceReceiptModal
          lang={lang}
          settings={settings}
          setSettings={setSettings}
          customers={customers}
          showInvoiceReceipt={showInvoiceReceipt}
          setShowInvoiceReceipt={setShowInvoiceReceipt}
          showToast={showToast}
          openCashDrawer={openCashDrawer}
          printInvoiceToRawHardware={printInvoiceToRawHardware}
          handleCancelWholeInvoice={handleCancelWholeInvoice}
          handleReturnSingleItem={handleReturnSingleItem}
        />
      )}

      {/* --- MODAL FOR BARCODE LABEL PRINTER --- */}
      {barcodeLabelProduct && (
        <BarcodeLabelModal
          products={products}
          setProducts={setProducts}
          settings={settings}
          theme={theme}
          barcodeLabelProduct={barcodeLabelProduct}
          setBarcodeLabelProduct={setBarcodeLabelProduct}
          barcodeLabelCopies={barcodeLabelCopies}
          setBarcodeLabelCopies={setBarcodeLabelCopies}
          showToast={showToast}
        />
      )}

      {/* --- MODAL FOR PRINTING SUB-REPORTS --- */}
      {printReportType && (
        <PrintReportModal
          SYS_DATE={SYS_DATE}
          products={products}
          settings={settings}
          invoices={invoices}
          returns={returns}
          waste={waste}
          expenses={expenses}
          theme={theme}
          printReportType={printReportType}
          setPrintReportType={setPrintReportType}
          stockAuditReportLoc={stockAuditReportLoc}
          totalSalesUSD={totalSalesUSD}
          topSoldProductsList={topSoldProductsList}
        />
      )}

      {expiryWarningModal && (
        <ExpiryWarningModal
          expiryWarningModal={expiryWarningModal}
          setExpiryWarningModal={setExpiryWarningModal}
        />
      )}

      {/* --- MODAL 3: INLINE CATEGORY INSERTION --- */}
      {showAddCategoryModal && (
        <AddCategoryModal
          setShowAddCategoryModal={setShowAddCategoryModal}
          showToast={showToast}
          handleAddNewCategory={handleAddNewCategory}
        />
      )}

      {/* --- MODAL 4: QUICK REGISTER NEW CUSTOMER FROM CART --- */}

      {/* --- MODAL 5: PURCHASE & ACTIVATION CONTACT FORM MODAL --- */}
      {showPurchaseContactModal && (
        <PurchaseContactModal
          lang={lang}
          settings={settings}
          setShowPurchaseContactModal={setShowPurchaseContactModal}
          contactName={contactName}
          setContactName={setContactName}
          contactPhone={contactPhone}
          setContactPhone={setContactPhone}
          contactEmail={contactEmail}
          setContactEmail={setContactEmail}
          contactShop={contactShop}
          setContactShop={setContactShop}
          contactMessage={contactMessage}
          setContactMessage={setContactMessage}
        />
      )}

      {/* --- PHONE SHOPS: pick the IMEI of the unit being sold --- */}
      {posRegister.serialPickerProduct && (
        <SerialPickerModal
          lang={lang}
          product={products.find(p => p.id === posRegister.serialPickerProduct!.id) || posRegister.serialPickerProduct}
          inCart={posRegister.cart.flatMap(c => c.serials || [])}
          onPick={serial => posRegister.addSerialToCart(products.find(p => p.id === posRegister.serialPickerProduct!.id) || posRegister.serialPickerProduct!, serial)}
          onClose={() => posRegister.setSerialPickerProduct(null)}
        />
      )}

      {/* --- ELECTRONIC SCALE SIMULATOR MODAL --- */}
      {isScaleSimulatorOpen && selectedScaleProduct && (
        <ScaleSimulatorModal
          lang={lang}
          setBarcodeInput={setBarcodeInput}
          theme={theme}
          selectedScaleProduct={selectedScaleProduct}
          simulatedWeight={simulatedWeight}
          setSimulatedWeight={setSimulatedWeight}
          setIsScaleSimulatorOpen={setIsScaleSimulatorOpen}
          showToast={showToast}
          addToCart={addToCart}
        />
      )}

      {/* --- TOUCH NUMPAD MODAL --- */}
      {isNumpadOpen && (
        <NumpadModal
          register={posRegister}
          lang={lang}
          theme={theme}
        />
      )}

      {/* --- TOUCH SCREEN CASH SETTLEMENT & CHANGE CALCULATOR MODAL --- */}
      {isTouchPaymentModalOpen && (
        <TouchPaymentModal
          register={posRegister}
          lang={lang}
          settings={settings}
          customers={customers}
          theme={theme}
          showToast={showToast}
          hardwarePrinterType={hardwarePrinterType}
          openCashDrawer={openCashDrawer}
        />
      )}

      {/* --- FINANCIAL DISCOUNT DIALOG MODAL --- */}
      {isDiscountModalOpen && (
        <DiscountModal
          register={posRegister}
          lang={lang}
          settings={settings}
          theme={theme}
          showToast={showToast}
        />
      )}

      {/* --- INTERACTIVE CUSTOMER SELECT & QUICK CREATE MODAL --- */}
      {isCustomerModalOpen && (
        <CustomerPickerModal
          syncWriteToCloud={syncWriteToCloud}
          lang={lang}
          customers={customers}
          setCustomers={setCustomers}
          selectedCustomerId={selectedCustomerId}
          setSelectedCustomerId={setSelectedCustomerId}
          setIsCustomerModalOpen={setIsCustomerModalOpen}
          modalCustomerSearch={modalCustomerSearch}
          setModalCustomerSearch={setModalCustomerSearch}
          isAddingNewCustomerInModal={isAddingNewCustomerInModal}
          setIsAddingNewCustomerInModal={setIsAddingNewCustomerInModal}
          newCustName={newCustName}
          setNewCustName={setNewCustName}
          newCustPhone={newCustPhone}
          setNewCustPhone={setNewCustPhone}
          newCustType={newCustType}
          setNewCustType={setNewCustType}
          newCustLimit={newCustLimit}
          setNewCustLimit={setNewCustLimit}
          theme={theme}
          showToast={showToast}
        />
      )}

      {/* ADMIN PASSWORD VERIFICATION MODAL */}
      {adminVerificationOpen && (
        <AdminVerificationModal
          lang={lang}
          theme={theme}
          verifyAdminPassword={(input) => verifyPassword(input, adminPasscode)}
          adminVerificationAction={adminVerificationAction}
          setAdminVerificationOpen={setAdminVerificationOpen}
          adminVerificationPasswordInput={adminVerificationPasswordInput}
          setAdminVerificationPasswordInput={setAdminVerificationPasswordInput}
          adminVerificationError={adminVerificationError}
          setAdminVerificationError={setAdminVerificationError}
          adminVerificationTitle={adminVerificationTitle}
        />
      )}

      {/* Hidden element for real physical test printing */}
      <div 
        id="test-thermal-print" 
        style={{ 
          display: 'none',
          position: 'absolute',
          left: '-9999px',
          top: '-9999px',
          width: '300px',
          padding: '20px',
          fontFamily: 'Cairo, sans-serif',
          textAlign: 'center',
          direction: 'rtl'
        }}
      >
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '5px' }}>{settings.shopName || 'دكان أبو كامل'}</h2>
        <p style={{ fontSize: '12px', marginBottom: '10px' }}>فاتورة تجربة اتصال الطابعة المباشرة</p>
        <div style={{ borderTop: '1px dashed #000', margin: '10px 0' }}></div>
        <p style={{ fontSize: '13px', fontWeight: 'bold', margin: '10px 0' }}>جاهز للعمل وحجم الورق 80mm</p>
        <p style={{ fontSize: '11px', margin: '2px 0' }}>التاريخ: {new Date().toLocaleDateString()}</p>
        <p style={{ fontSize: '11px', margin: '2px 0' }}>الوقت: {new Date().toLocaleTimeString()}</p>
        <div style={{ borderTop: '1px dashed #000', margin: '10px 0' }}></div>
        <p style={{ fontSize: '14px', fontWeight: 'bold', color: 'green', marginTop: '10px' }}>متصل وبحالة جيدة بنسبة 100%!</p>
        <div style={{ marginTop: '20px', fontSize: '10px', color: '#666' }}>برنامج دكان أبو كامل POS v2.5</div>
      </div>

      {/* --- SYSTEM STATS & FOOTER CREDITS --- */}
      <footer className={`w-full max-w-none bg-white border-t border-slate-200 text-center text-xs text-slate-400 ${activeTab === 'pos' ? 'py-2 mt-auto shrink-0' : 'py-6 mt-12 md:py-2 md:mt-0 md:shrink-0'}`} id="system-footer">
        <p className="font-bold text-slate-500">
          © {new Date(SYS_DATE).getFullYear()} {settings.shopName}. جميع الحقوق محفوظة لمدير النظام.
        </p>
        <p className="mt-1">
          {lang === 'ar' ? 'يعمل بنظام' : 'Powered by'} <BeeCashWordmark /> {lang === 'ar' ? '· نظام الكاشير والمخزون' : '· checkout & inventory'}
          {' · '}
          <button type="button" id="footer-whats-new" onClick={openWhatsNew} className="font-bold text-[#B98600] hover:underline cursor-pointer">
            {lang === 'ar' ? 'ما الجديد' : "What's new"}
          </button>
        </p>
      </footer>
    </div>
  );
}
