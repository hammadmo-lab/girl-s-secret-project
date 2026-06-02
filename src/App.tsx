/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Product, Invoice } from "./types";
import { initialProducts, initialInvoices } from "./data/sampleData";
import Logo from "./components/Logo";
import Dashboard from "./components/Dashboard";
import InventoryManager from "./components/InventoryManager";
import InvoiceCreator from "./components/InvoiceCreator";
import InvoiceList from "./components/InvoiceList";
import { 
  LayoutDashboardIcon, 
  PackageIcon, 
  FilePlusIcon, 
  FilesIcon, 
  DatabaseIcon, 
  DownloadIcon, 
  UploadIcon, 
  RotateCcwIcon,
  PhoneIcon,
  HeartIcon
} from "lucide-react";

const PRODUCTS_STORAGE_KEY = "girls_secret_products";
const INVOICES_STORAGE_KEY = "girls_secret_invoices";
const BACKUP_SOURCE = "girls_secret_manager";

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const isNonNegativeNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;

const isPositiveNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value > 0;

const isNonNegativeInteger = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) >= 0;

const isValidProduct = (value: unknown): value is Product => {
  if (!isObject(value)) return false;

  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.modelName) &&
    isNonNegativeInteger(value.originalQuantity) &&
    isNonNegativeInteger(value.availableQuantity) &&
    isNonNegativeInteger(value.soldQuantity) &&
    isNonNegativeNumber(value.originalPrice) &&
    isPositiveNumber(value.sellingPrice) &&
    isNonEmptyString(value.createdAt)
  );
};

const isValidInvoiceItem = (value: unknown): value is Invoice["items"][number] => {
  if (!isObject(value)) return false;

  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.productId) &&
    isNonEmptyString(value.modelName) &&
    isNonNegativeInteger(value.quantity) &&
    value.quantity > 0 &&
    isNonNegativeNumber(value.price) &&
    (value.costPrice === undefined || isNonNegativeNumber(value.costPrice)) &&
    isNonNegativeNumber(value.totalPrice) &&
    Math.abs(value.totalPrice - value.quantity * value.price) < 0.01
  );
};

const isValidInvoice = (value: unknown): value is Invoice => {
  if (!isObject(value) || !Array.isArray(value.items)) return false;

  const totalBeforeDiscount = value.items.reduce((sum, item) => {
    if (!isValidInvoiceItem(item)) return Number.NaN;
    return sum + item.totalPrice;
  }, 0);

  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.invoiceNumber) &&
    isNonEmptyString(value.customerName) &&
    typeof value.customerAddress === "string" &&
    (value.customerPhone === undefined || typeof value.customerPhone === "string") &&
    isNonNegativeNumber(value.discount) &&
    isNonNegativeNumber(value.totalBeforeDiscount) &&
    isNonNegativeNumber(value.totalAfterDiscount) &&
    isNonEmptyString(value.createdAt) &&
    Number.isFinite(totalBeforeDiscount) &&
    Math.abs(value.totalBeforeDiscount - totalBeforeDiscount) < 0.01 &&
    Math.abs(value.totalAfterDiscount - Math.max(0, value.totalBeforeDiscount - value.discount)) < 0.01
  );
};

const parseStoredCollection = <T,>(storageKey: string, validator: (value: unknown) => value is T): T[] | null => {
  const rawValue = localStorage.getItem(storageKey);
  if (!rawValue) return null;

  try {
    const parsed = JSON.parse(rawValue);
    if (!Array.isArray(parsed) || !parsed.every(validator)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
};

export default function App() {
  // --- Active Tab State ---
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  // --- Core Application States ---
  const [products, setProducts] = useState<Product[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  
  // --- Notification / Feedback Toast ---
  const [toastMessage, setToastMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // --- Load Initial Data on Mount ---
  useEffect(() => {
    const savedProducts = parseStoredCollection(PRODUCTS_STORAGE_KEY, isValidProduct);
    const savedInvoices = parseStoredCollection(INVOICES_STORAGE_KEY, isValidInvoice);

    if (savedProducts) {
      setProducts(savedProducts);
    } else {
      setProducts(initialProducts);
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(initialProducts));
    }

    if (savedInvoices) {
      setInvoices(savedInvoices);
    } else {
      setInvoices(initialInvoices);
      localStorage.setItem(INVOICES_STORAGE_KEY, JSON.stringify(initialInvoices));
    }
  }, []);

  // --- Auto-Save on Mutations ---
  const saveToStorage = (updatedProducts: Product[], updatedInvoices: Invoice[]) => {
    setProducts(updatedProducts);
    setInvoices(updatedInvoices);
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(updatedProducts));
    localStorage.setItem(INVOICES_STORAGE_KEY, JSON.stringify(updatedInvoices));
  };

  // --- Show Temporary Toast Alerts ---
  const triggerToast = (text: string, type: "success" | "error" = "success") => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // --- Product Mutation Handlers ---
  const handleAddProduct = (newProdData: Omit<Product, "id" | "createdAt" | "soldQuantity" | "availableQuantity">) => {
    const newProduct: Product = {
      ...newProdData,
      id: `prod-${Date.now()}`,
      availableQuantity: newProdData.originalQuantity,
      soldQuantity: 0,
      createdAt: new Date().toISOString()
    };

    const updated = [...products, newProduct];
    saveToStorage(updated, invoices);
    triggerToast(`تمت إضافة الموديل الجديد "${newProdData.modelName}" بنجاح!`);
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    const updated = products.map(p => p.id === updatedProduct.id ? updatedProduct : p);
    saveToStorage(updated, invoices);
    triggerToast("تم تعديل معلومات الموديل وحفظ التغييرات.");
  };

  const handleDeleteProduct = (productId: string) => {
    const updated = products.filter(p => p.id !== productId);
    saveToStorage(updated, invoices);
    triggerToast("تم حذف المنتج نهائياً من قاعدة البيانات.", "error");
  };

  // --- Invoice Subtractions Handler ---
  const handleCompleteInvoice = (invoiceData: Omit<Invoice, "invoiceNumber" | "id" | "createdAt">) => {
    // 1. Stock Validity Check inside Transaction
    for (const item of invoiceData.items) {
      const dbProduct = products.find(p => p.id === item.productId);
      if (!dbProduct) {
        return { success: false, error: `المنتج "${item.modelName}" لم يعد متوفراً في المتجر.` };
      }
      if (dbProduct.availableQuantity < item.quantity) {
        return { 
          success: false, 
          error: `الكمية المطلوبة من "${item.modelName}" غير متوفرة. (المتاح: ${dbProduct.availableQuantity} قطع، المطلوب: ${item.quantity}).` 
        };
      }
    }

    // 2. Compute Custom Invoice Number (GS-1001, GS-1002...)
    let nextNum = 1001;
    if (invoices.length > 0) {
      // Find maximum invoice number from existing logs
      const numbers = invoices.map(inv => {
        const numPart = inv.invoiceNumber.replace("GS-", "");
        const parsed = parseInt(numPart);
        return isNaN(parsed) ? 1000 : parsed;
      });
      nextNum = Math.max(...numbers) + 1;
    }

    const newInvoice: Invoice = {
      ...invoiceData,
      id: `inv-${Date.now()}`,
      invoiceNumber: `GS-${nextNum}`,
      createdAt: new Date().toISOString()
    };

    // 3. Deduct Stock dynamically
    const updatedProducts = products.map(p => {
      const boughtItem = invoiceData.items.find(item => item.productId === p.id);
      if (boughtItem) {
        return {
          ...p,
          availableQuantity: p.availableQuantity - boughtItem.quantity,
          soldQuantity: p.soldQuantity + boughtItem.quantity
        };
      }
      return p;
    });

    const updatedInvoices = [...invoices, newInvoice];
    saveToStorage(updatedProducts, updatedInvoices);
    triggerToast(`تم إصدار وتأكيد الفاتورة ${newInvoice.invoiceNumber} بنجاح!`);

    return { success: true, invoice: newInvoice };
  };

  // --- Cancel/Refund Invoice and Stock Restoration ---
  const handleCancelInvoice = (invoiceId: string, restoreStock: boolean) => {
    const invToCancel = invoices.find(inv => inv.id === invoiceId);
    if (!invToCancel) return;

    let updatedProducts = [...products];

    if (restoreStock) {
      // Reverse purchased items back into the available inventory stock
      updatedProducts = products.map(p => {
        const item = invToCancel.items.find(line => line.productId === p.id);
        if (item) {
          // Add back to available, subtract from sold
          const newAvailable = p.availableQuantity + item.quantity;
          const newSold = Math.max(0, p.soldQuantity - item.quantity);
          return {
            ...p,
            availableQuantity: newAvailable,
            // Adjust original quantity if needed, otherwise leave it
            soldQuantity: newSold
          };
        }
        return p;
      });
    }

    const updatedInvoices = invoices.filter(inv => inv.id !== invoiceId);
    saveToStorage(updatedProducts, updatedInvoices);
    triggerToast(
      restoreStock 
        ? "تم إلغاء الفاتورة بالكامل وإرجاع القطع المباعة إلى رفوف المخزن." 
        : "تم شطب وإلغاء الفاتورة نهائياً دون تعديل كميات المخزن.",
      "error"
    );
  };

  // --- Database JSON Import / Export Procedures ---
  const handleExportBackup = () => {
    const backupObj = {
      source: BACKUP_SOURCE,
      exportTime: new Date().toISOString(),
      products,
      invoices
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupObj, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    
    const formattedDate = new Date().toISOString().split("T")[0];
    downloadAnchor.setAttribute("download", `girls_secret_backup_${formattedDate}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    
    triggerToast("تم تصدير وحفظ ملف النسخة الاحتياطية بنجاح 💾");
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const uploadedFiles = e.target.files;

    if (!uploadedFiles || uploadedFiles.length === 0) return;

    fileReader.readAsText(uploadedFiles[0], "UTF-8");
    fileReader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        
        if (!isObject(parsed) || parsed.source !== BACKUP_SOURCE || !Array.isArray(parsed.products) || !Array.isArray(parsed.invoices)) {
          alert("خطأ: بنية ملف النسخ الاحتياطي غير صالحة ولا تطابق صيغة جيرلز سيكريت.");
          return;
        }

        if (!parsed.products.every(isValidProduct) || !parsed.invoices.every(isValidInvoice)) {
          alert("خطأ: ملف النسخ الاحتياطي يحتوي على بيانات غير مكتملة أو أرقام غير صالحة.");
          return;
        }

        if (window.confirm("تم التحقق من الملف المرفوع! هل أنتِ متأكدة من استبدال البيانات الحالية بالبيانات المستوردة؟ (سيؤدي ذلك لمسح ما هو مسجل حالياً)")) {
          saveToStorage(parsed.products, parsed.invoices);
          triggerToast("تم استيراد النسخة الاحتياطية واستعادة كافة البيانات بالمخزن بنجاح!");
        }
      } catch (err) {
        alert("خطأ أثناء قراءة الملف. تأكدي أن الملف بصيغة JSON خالية من الأخطاء.");
      } finally {
        e.target.value = "";
      }
    };
    fileReader.onerror = () => {
      alert("تعذر قراءة ملف النسخة الاحتياطية. جرّبي اختيار الملف مرة أخرى.");
      e.target.value = "";
    };
  };

  // --- Reset All Database and Restore Presets ---
  const handleResetApplication = () => {
    if (window.confirm("تحذير خطير: سيؤدي تفريغ البيانات لمحو جميع الفواتير والمخزن نهائياً واستعادة البيانات الافتراضية. هل تودين الاستمرار؟")) {
      saveToStorage(initialProducts, initialInvoices);
      setActiveTab("dashboard");
      triggerToast("تم تفريغ كافة المدخلات واستعادة البيانات الافتراضية التوضيحية.", "error");
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-300 flex flex-col antialiased">
      
      {/* Dynamic Toast System Popup */}
      {toastMessage && (
        <div className="fixed top-5 left-5 z-50 animate-bounce">
          <div className={`px-5 py-3.5 rounded-2xl shadow-xl border font-bold text-xs sm:text-sm text-right flex items-center gap-2.5 ${
            toastMessage.type === "success" 
              ? "bg-[#0c0c0e] text-emerald-400 border-zinc-800" 
              : "bg-[#0c0c0e] text-rose-400 border-zinc-800"
          }`} dir="rtl">
            <span className={`w-2.5 h-2.5 rounded-full ${
              toastMessage.type === "success" 
                ? "bg-emerald-400" 
                : "bg-rose-500"
            }`}></span>
            {toastMessage.text}
          </div>
        </div>
      )}

      {/* Primary Top Header Frame */}
      <header className="bg-[#09090b] border-b border-zinc-800 sticky top-0 z-40 shadow-sm print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Logo Brand Segment */}
          <div className="flex items-center gap-3">
            <Logo size="sm" showText={false} />
            <div className="text-right" dir="rtl">
              <h1 className="text-lg font-black tracking-tight text-white font-sans flex items-center gap-2">
                <span>GIRL'S SECRET</span>
                <span className="text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2 py-0.5 rounded-full font-sans font-bold">متجر أونلاين</span>
              </h1>
              <p className="text-[10px] text-zinc-500 font-bold">نظام الأرشفة الذكي وتوجيه مبيعات المخزن</p>
            </div>
          </div>

          {/* Quick Info & Phone Static display */}
          <div className="flex items-center gap-5" dir="rtl">
            <div className="flex items-center gap-2 text-rose-400 font-bold text-xs bg-rose-500/10 border border-rose-500/25 px-3.5 py-1.5 rounded-full">
              <PhoneIcon className="w-3.5 h-3.5 animate-pulse" />
              <span>01211129146</span>
            </div>
            
            <span className="text-zinc-800">|</span>

            {/* Quick backup export shortcut */}
            <button
              onClick={handleExportBackup}
              title="تصدير نسخة احتياطية سريعة"
              className="p-1 px-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-1 cursor-pointer"
            >
              <DownloadIcon className="w-3.5 h-3.5 text-zinc-450" />
              حفظ نسخة
            </button>
          </div>

        </div>
      </header>

      {/* Main tab selections wrapper */}
      <div className="bg-[#09090b]/90 backdrop-blur-md border-b border-zinc-800 sticky top-[67px] sm:top-[74px] md:top-[65px] z-30 shadow-xs print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex justify-start gap-1 p-1 overflow-x-auto" dir="rtl">
            
            {/* Tab 1: Dashboard */}
            <button
              id="tab-dashboard"
              onClick={() => setActiveTab("dashboard")}
              className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap border ${
                activeTab === "dashboard"
                  ? "bg-zinc-900 text-rose-300 border-zinc-800"
                  : "text-zinc-500 border-transparent hover:text-zinc-200 hover:bg-zinc-900/50"
              }`}
            >
              <LayoutDashboardIcon className="w-4 h-4" />
              لوحة التحكم والاحصائيات
            </button>

            {/* Tab 2: Inventory */}
            <button
              id="tab-inventory"
              onClick={() => setActiveTab("inventory")}
              className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap border ${
                activeTab === "inventory"
                  ? "bg-zinc-900 text-rose-300 border-zinc-800"
                  : "text-zinc-500 border-transparent hover:text-zinc-200 hover:bg-zinc-900/50"
              }`}
            >
              <PackageIcon className="w-4 h-4" />
              المستودع والمخزن الجاري
            </button>

            {/* Tab 3: Create Invoice */}
            <button
              id="tab-create-invoice"
              onClick={() => setActiveTab("create-invoice")}
              className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap border ${
                activeTab === "create-invoice"
                  ? "bg-zinc-900 text-rose-300 border-zinc-800"
                  : "text-zinc-500 border-transparent hover:text-zinc-200 hover:bg-zinc-900/50"
              }`}
            >
              <FilePlusIcon className="w-4 h-4" />
              إنشاء فاتورة مبيعات
            </button>

            {/* Tab 4: Invoices List */}
            <button
              id="tab-invoices-list"
              onClick={() => setActiveTab("invoices-list")}
              className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap border ${
                activeTab === "invoices-list"
                  ? "bg-zinc-900 text-rose-300 border-zinc-800"
                  : "text-zinc-500 border-transparent hover:text-zinc-200 hover:bg-zinc-900/50"
              }`}
            >
              <FilesIcon className="w-4 h-4" />
              أرشيف الفواتير السابقة
            </button>

            {/* Tab 5: Backups */}
            <button
              id="tab-backups"
              onClick={() => setActiveTab("backups")}
              className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap border ${
                activeTab === "backups"
                  ? "bg-zinc-900 text-rose-300 border-zinc-800"
                  : "text-zinc-500 border-transparent hover:text-zinc-200 hover:bg-zinc-900/50"
              }`}
            >
              <DatabaseIcon className="w-4 h-4" />
              إدارة وحفظ البيانات
            </button>

          </nav>
        </div>
      </div>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 print:p-0">
        <div className="print:block">
          
          {activeTab === "dashboard" && (
            <Dashboard 
              products={products} 
              invoices={invoices} 
              onNavigate={(tab) => setActiveTab(tab)} 
            />
          )}

          {activeTab === "inventory" && (
            <InventoryManager
              products={products}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
            />
          )}

          {activeTab === "create-invoice" && (
            <InvoiceCreator
              products={products}
              onCompleteInvoice={handleCompleteInvoice}
              onNavigate={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === "invoices-list" && (
            <InvoiceList
              invoices={invoices}
              products={products}
              onCancelInvoice={handleCancelInvoice}
            />
          )}

          {activeTab === "backups" && (
            <div className="space-y-6 text-right" dir="rtl">
              
              <div className="bg-[#09090b] p-6 rounded-2xl border border-zinc-800">
                <h2 className="text-xl font-bold text-zinc-100 font-sans">خيارات تصدير واستيراد البيانات</h2>
                <p className="text-xs text-zinc-500">ميزة للتأكد من عدم ضياع بيانات متجرك وحفظها كملفات آمنة بالكمبيوتر.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Export Console block */}
                <div className="bg-[#0c0c0e] p-6 rounded-2xl border border-zinc-800 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="p-3 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-xl w-fit">
                      <DownloadIcon className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-zinc-100 font-sans">تصدير وحفظ البيانات الحالية (جهازكِ آمن)</h3>
                    <p className="text-xs text-zinc-450 leading-relaxed font-sans">
                      انقري هنا لتحميل ملف يحتوي على كافة أسماء المنتجات وسعر البيع وجرد المخزن والمبيعات وتاريخ الفواتير بالكامل كملف JSON مشفر. يمكنك رفع هذا الملف في أي وقت لاحق من أي متصفح لاستئناف العمل.
                    </p>
                  </div>
                  <button
                    onClick={handleExportBackup}
                    className="w-full sm:w-fit bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm px-5 py-3 rounded-xl transition-all cursor-pointer inline-flex items-center justify-center gap-2 shadow-sm"
                  >
                    <DownloadIcon className="w-4 h-4" />
                    تحميل نسخة احتياطية كاملة (.json)
                  </button>
                </div>

                {/* Import Console block */}
                <div className="bg-[#0c0c0e] p-6 rounded-2xl border border-zinc-800 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl w-fit">
                      <UploadIcon className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-zinc-100 font-sans">استيراد ورفع بيانات سابقة</h3>
                    <p className="text-xs text-zinc-450 leading-relaxed font-sans">
                      إذا كان لديك ملف نسخة احتياطية محفوظ مسبقاً (.json) من متجر Girl's Secret، قومي باختيار الملف هنا لاستدعاء المنتجات وأرشيف الفواتير القديم وتثبيته فورياً.
                    </p>
                  </div>
                  <div>
                    <label className="relative cursor-pointer w-full sm:w-fit bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-5 py-3 rounded-xl transition-all inline-flex items-center justify-center gap-2 shadow-sm">
                      <UploadIcon className="w-4 h-4" />
                      اختر ملف النسخ (.json)
                      <input 
                        type="file" 
                        accept=".json"
                        onChange={handleImportBackup}
                        className="hidden" 
                      />
                    </label>
                  </div>
                </div>

                {/* Reset all console block */}
                <div className="bg-[#0c0c0e] p-6 rounded-2xl border border-zinc-800 md:col-span-2 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="space-y-1.5 max-w-lg">
                    <h3 className="text-base font-bold text-rose-400 flex items-center gap-1.5 font-sans">
                      <RotateCcwIcon className="w-5 h-5 text-rose-500 shrink-0" />
                      تفريغ المتصفح وإرجاع المنتجات الافتراضية للتجربة
                    </h3>
                    <p className="text-xs text-zinc-500">
                      سيقوم هذا الخيار بمسح قاعدة البيانات المدخلة واستدعاء الملابس وموديلات المحاكاة الخمسة الافتراضية لمحة توضيحية سريعة.
                    </p>
                  </div>
                  <button
                    onClick={handleResetApplication}
                    className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 font-bold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer whitespace-nowrap leading-none"
                  >
                    تصفير وتهيئة السجلات
                  </button>
                </div>

              </div>

            </div>
          )}

        </div>
      </main>

      {/* Primary Fixed Responsive Page Footer - center and branding */}
      <footer className="bg-[#09090b] border-t border-zinc-800 mt-12 py-6 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-2.5" dir="rtl">
          <div className="flex justify-center items-center gap-1 text-zinc-500 font-medium text-xs">
            <span>صُنع بحب وعناية لمتجر</span>
            <span className="text-rose-400 font-extrabold flex items-center gap-1 text-[13px]">
              Girl's Secret
              <HeartIcon className="w-3.5 h-3.5 fill-current" />
            </span>
            <span>بواسطة نظام الأرشفة الذكي للعام 2026</span>
          </div>
          <div className="flex justify-center items-center gap-x-4 gap-y-1 text-zinc-500 text-[10px] sm:text-[11px] flex-wrap font-sans">
            <span>البيدج الرسمية: <strong className="text-zinc-300">girl's secret (متجر أونلاين)</strong></span>
            <span>رقم الهاتف المسجل: <strong className="text-zinc-300 font-mono">01211129146</strong></span>
            <span>النسخة الحالية: <strong className="text-zinc-300 font-mono">v1.2.0-stable</strong></span>
          </div>
        </div>
      </footer>

    </div>
  );
}
