/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Product, Invoice, InvoiceItem } from "../types";
import { 
  PlusIcon, 
  Trash2Icon, 
  PrinterIcon, 
  FileTextIcon, 
  UserIcon, 
  MapPinIcon, 
  PhoneIcon,
  ArrowRightIcon, 
  BadgePercentIcon,
  CheckCircle2Icon
} from "lucide-react";
import Logo from "./Logo";
import InvoiceFacebookQr from "./InvoiceFacebookQr";

interface InvoiceCreatorProps {
  products: Product[];
  onCompleteInvoice: (invoice: Omit<Invoice, "invoiceNumber" | "id" | "createdAt">) => { success: boolean; invoice?: Invoice; error?: string };
  onNavigate: (tab: string) => void;
}

export default function InvoiceCreator({ products, onCompleteInvoice, onNavigate }: InvoiceCreatorProps) {
  // 1. Customer Details States
  const [customerName, setCustomerName] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  // 2. State for active list of items to place in invoice
  const [invoiceItems, setInvoiceItems] = useState<Omit<InvoiceItem, "id" | "totalPrice">[]>([]);

  // 3. Active item entry states
  const [selectedProductId, setSelectedProductId] = useState("");
  const [entryQuantity, setEntryQuantity] = useState("1");
  const [customPrice, setCustomPrice] = useState("");

  // 4. discount state
  const [discount, setDiscount] = useState("0");

  // Output control states
  const [recentCompletedInvoice, setRecentCompletedInvoice] = useState<Invoice | null>(null);
  const [uiError, setUiError] = useState("");

  // Auto-set the custom price when product changes
  const handleProductChange = (pId: string) => {
    setSelectedProductId(pId);
    if (pId) {
      const prod = products.find(p => p.id === pId);
      if (prod) {
        setCustomPrice(prod.sellingPrice.toString());
      }
    } else {
      setCustomPrice("");
    }
  };

  // Add Item to active temporary list
  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    setUiError("");

    if (!selectedProductId) {
      setUiError("الرجاء اختيار منتج من القائمة أولاً.");
      return;
    }

    const prod = products.find(p => p.id === selectedProductId);
    if (!prod) {
      setUiError("المنتج المحدد غير موجود.");
      return;
    }

    const qty = parseInt(entryQuantity);
    const price = parseFloat(customPrice);

    if (isNaN(qty) || qty <= 0) {
      setUiError("الكمية المطلوبة يجب أن تكون أكبر من صفر.");
      return;
    }

    if (isNaN(price) || price < 0) {
      setUiError("السعر يجب أن يكون موجباً.");
      return;
    }

    // Check availability limit
    const alreadyAddedQty = invoiceItems
      .filter(item => item.productId === selectedProductId)
      .reduce((sum, item) => sum + item.quantity, 0);

    const totalNeeded = alreadyAddedQty + qty;

    if (totalNeeded > prod.availableQuantity) {
      setUiError(`عذراً! الكمية المتاحة في المخزن من "${prod.modelName}" هي ${prod.availableQuantity} فقط (لقد أضفت ${alreadyAddedQty} سابقاً).`);
      return;
    }

    // Add to items list (merge if already exist, or append)
    const existingIndex = invoiceItems.findIndex(item => item.productId === selectedProductId);
    if (existingIndex !== -1) {
      const updated = [...invoiceItems];
      updated[existingIndex].quantity += qty;
      // update price to the latest on-the-fly custom price
      updated[existingIndex].price = price;
      setInvoiceItems(updated);
    } else {
      setInvoiceItems([
        ...invoiceItems,
        {
          productId: selectedProductId,
          modelName: prod.modelName,
          quantity: qty,
          price: price
        }
      ]);
    }

    // Clear item selector
    setSelectedProductId("");
    setEntryQuantity("1");
    setCustomPrice("");
  };

  // Remove item from invoice draft
  const handleRemoveItem = (index: number) => {
    const updated = [...invoiceItems];
    updated.splice(index, 1);
    setInvoiceItems(updated);
  };

  // Compute invoice financial sums
  const totalBeforeDiscount = invoiceItems.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  const discountVal = parseFloat(discount) || 0;
  const totalAfterDiscount = Math.max(0, totalBeforeDiscount - discountVal);

  // Finalize Invoice (Create database entry & Subtract quantities)
  const handleFinalizeInvoice = () => {
    setUiError("");

    if (!customerName.trim()) {
      setUiError("يجب إدخال اسم العميل لتسجيل الفاتورة.");
      return;
    }

    if (invoiceItems.length === 0) {
      setUiError("الرجاء إضافة منتج واحد على الأقل للفاتورة.");
      return;
    }

    if (discountVal < 0 || discountVal > totalBeforeDiscount) {
      setUiError("قيمة الخصم غير صالحة. لا يمكن للخصم أن يتعدى إجمالي الفاتورة أو يكون سالباً.");
      return;
    }

    // Prepare complete elements
    const invoiceData = {
      customerName: customerName.trim(),
      customerAddress: customerAddress.trim() || "غير محدد",
      customerPhone: customerPhone.trim(),
      items: invoiceItems.map((item, idx) => {
        const product = products.find(p => p.id === item.productId);

        return {
          id: `inv-item-${Date.now()}-${idx}`,
          productId: item.productId,
          modelName: item.modelName,
          quantity: item.quantity,
          price: item.price,
          costPrice: product?.originalPrice ?? 0,
          totalPrice: item.quantity * item.price
        };
      }),
      discount: discountVal,
      totalBeforeDiscount,
      totalAfterDiscount
    };

    const response = onCompleteInvoice(invoiceData);

    if (response.success && response.invoice) {
      setRecentCompletedInvoice(response.invoice);
      // Clean draft states
      setCustomerName("");
      setCustomerAddress("");
      setCustomerPhone("");
      setInvoiceItems([]);
      setDiscount("0");
    } else {
      setUiError(response.error || "تعذر حفظ الفاتورة. راجعي بيانات المنتجات والكميات ثم حاولي مرة أخرى.");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* If invoice has just been successfully completed, show print preview layout */}
      {recentCompletedInvoice ? (
        <div className="space-y-6">
          
          {/* Completion Success Toast */}
          <div className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-2xl flex flex-col sm:flex-row items-center gap-4 text-emerald-400 animate-in fade-in duration-200">
            <CheckCircle2Icon className="w-12 h-12 text-emerald-500 shrink-0" />
            <div className="space-y-1 text-center sm:text-right">
              <h3 className="font-bold text-lg font-sans text-emerald-400">تم حفظ الفاتورة بنجاح وخصمها تلقائياً من مخزون المتجر! 🎉</h3>
              <p className="text-xs text-emerald-500">
                تم تسجيل الفاتورة برقم <strong className="text-emerald-350">{recentCompletedInvoice.invoiceNumber}</strong> لـ {recentCompletedInvoice.customerName} بقيمة {recentCompletedInvoice.totalAfterDiscount} ج.م.
              </p>
            </div>
            
            <div className="flex gap-2 mr-auto pt-3 sm:pt-0">
              <button
                onClick={handlePrint}
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition-all cursor-pointer inline-flex items-center gap-2 shadow-sm"
              >
                <PrinterIcon className="w-4 h-4" />
                طباعة الفاتورة أو حفظ كـ PDF
              </button>
              <button
                onClick={() => setRecentCompletedInvoice(null)}
                className="bg-zinc-800 hover:bg-zinc-750 text-zinc-300 font-bold text-sm px-4 py-2.5 rounded-xl transition-all cursor-pointer"
              >
                إنشاء فاتورة ثانية
              </button>
            </div>
          </div>

          {/* Printable Invoice Page Visual Preview Wrapper */}
          <div className="bg-zinc-950 py-6 sm:py-10 px-2 sm:px-6 rounded-3xl flex justify-center border border-zinc-800">
            
            {/* The Actual Real Printable A4 Invoice Container */}
            <div 
              id="invoice-print-area"
              className="invoice-print-area bg-white w-[210mm] max-w-full min-h-[297mm] p-6 sm:p-12 shadow-md rounded-2xl flex flex-col justify-between text-black border border-slate-100/60"
            >
              <div>
                {/* 1. Header Centered Shop Logo */}
                <div className="text-center border-b border-rose-100 pb-6 mb-6">
                  <Logo size="lg" centered={true} />
                </div>

                {/* Invoice Meta details inside header */}
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-8 bg-pink-50/20 p-5 rounded-2xl border border-pink-50/50">
                  <div className="space-y-1">
                    <span className="text-xs text-slate-400 font-bold font-mono">بيانات الفاتورة</span>
                    <h4 className="font-bold text-rose-600 text-base font-sans">رقم الفاتورة: {recentCompletedInvoice.invoiceNumber}</h4>
                    <p className="text-xs text-slate-600">
                      تاريخ الإنشاء: {new Date(recentCompletedInvoice.createdAt).toLocaleString("ar-EG", {
                        year: 'numeric', month: 'long', day: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  </div>

                  {/* 2. Customer Section (بيانات العميل) */}
                  <div className="space-y-1 sm:text-left sm:ml-auto">
                    <span className="text-xs text-slate-400 font-bold block">العميل المستلم</span>
                    <h4 className="font-bold text-slate-900 text-base">{recentCompletedInvoice.customerName}</h4>
                    {recentCompletedInvoice.customerAddress && (
                      <p className="text-xs text-slate-600 flex items-center justify-end gap-1">
                        {recentCompletedInvoice.customerAddress}
                        <MapPinIcon className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      </p>
                    )}
                    {recentCompletedInvoice.customerPhone && (
                      <p className="text-xs text-slate-600 flex items-center justify-end gap-1">
                        {recentCompletedInvoice.customerPhone}
                        <PhoneIcon className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      </p>
                    )}
                  </div>
                </div>

                {/* 3. Products Table Columns horizontally */}
                <div className="overflow-x-auto mb-8">
                  <table className="w-full text-sm text-right border-collapse">
                    <thead>
                      <tr className="bg-rose-600 text-white font-bold text-xs uppercase tracking-wider">
                        <th className="py-3 px-4 rounded-r-xl">الموديل (المنتج)</th>
                        <th className="py-3 px-4 text-center">عدد القطع</th>
                        <th className="py-3 px-4 text-center">السعر للقطعة</th>
                        <th className="py-3 px-4 text-left rounded-l-xl">إجمالي سعر القطع</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-rose-100">
                      {recentCompletedInvoice.items.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/40 text-slate-800">
                          <td className="py-4 px-4 font-bold text-slate-950">{item.modelName}</td>
                          <td className="py-4 px-4 text-center font-mono font-medium">{item.quantity}</td>
                          <td className="py-4 px-4 text-center font-mono">{item.price.toLocaleString()} ج.م</td>
                          <td className="py-4 px-4 text-left font-mono font-bold text-slate-900">
                            {item.totalPrice.toLocaleString()} ج.م
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* 4. Invoice Footer / Totals (قيمة الخصم، الإجمالي بعد الخصم) */}
                <div className="w-full sm:max-w-xs mr-auto space-y-2.5 pb-6 mb-6 text-sm border-b border-rose-100">
                  <div className="flex justify-between items-center text-slate-500">
                    <span>الإجمالي الفرعي</span>
                    <span className="font-mono">{recentCompletedInvoice.totalBeforeDiscount.toLocaleString()} ج.م</span>
                  </div>
                  
                  {recentCompletedInvoice.discount > 0 && (
                    <div className="flex justify-between items-center text-rose-600 font-bold">
                      <span>قيمة الخصم</span>
                      <span className="font-mono">-{recentCompletedInvoice.discount.toLocaleString()} ج.م</span>
                    </div>
                  )}

                  <div className="flex justify-between items-center text-lg font-extrabold text-slate-900 bg-pink-50 p-3 rounded-xl border border-pink-100">
                    <span>إجمالي الفاتورة النهائي</span>
                    <span className="font-mono text-xl text-rose-600">{recentCompletedInvoice.totalAfterDiscount.toLocaleString()} ج.م</span>
                  </div>
                </div>
              </div>

              {/* 5. Fixed Static Invoice Footer */}
              <div className="border-t border-rose-100 pt-6 mt-12 text-center text-xs text-black space-y-4">
                <InvoiceFacebookQr />
                <p className="font-bold tracking-wide">شكراً لتسوقكِ وثقتكِ في متجرنا!</p>
                <div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-1.5 pt-1.5 text-[11px] font-sans">
                  <span>اسم البيدج: <strong className="text-slate-700">girl's secret (متجر أونلاين)</strong></span>
                  <span>|</span>
                  <span>رقم التواصل: <strong className="text-slate-700 font-mono">01211129146</strong></span>
                </div>
              </div>

            </div>
          </div>

          {/* Quick Actions at bottom */}
          <div className="flex justify-center gap-3">
            <button
              onClick={() => onNavigate("invoices-list")}
              className="bg-[#0c0c0e] hover:bg-zinc-900 text-zinc-100 border border-zinc-800 font-bold text-sm px-6 py-3 rounded-2xl transition-all cursor-pointer"
            >
              التوجه لأرشيف الفواتير السابقة
            </button>
            <button
              onClick={() => setRecentCompletedInvoice(null)}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm px-6 py-3 rounded-2xl transition-all cursor-pointer shadow-md"
            >
              بدء فاتورة مبيعات جديدة
            </button>
          </div>

        </div>
      ) : (
        /* Regular Invoice Creator Layout Sheet */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Client Section and item additions */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Info and helper alerts */}
            {uiError && (
              <div className="bg-rose-500/10 border-r-4 border-rose-600 p-4 text-rose-400 text-xs font-bold rounded-xl rounded-r-none">
                {uiError}
              </div>
            )}

            {/* Part A: Client Info card */}
            <div className="bg-[#0c0c0e] rounded-2xl p-5 border border-zinc-800 shadow-sm space-y-4">
              <h3 className="font-bold text-zinc-100 text-base font-sans pb-2 border-b border-zinc-800 flex items-center gap-2">
                <UserIcon className="w-5 h-5 text-rose-500 shrink-0" />
                بيانات عميل الفاتورة
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-400 block">اسم العميل بالكامل</label>
                  <input
                    type="text"
                    placeholder="مثال: ياسمين صلاح الدين"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:border-rose-500 outline-none rounded-xl px-4 py-2.5 text-sm font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-400 block">رقم تليفون العميل</label>
                  <input
                    type="tel"
                    inputMode="tel"
                    placeholder="مثال: 01012345678"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:border-rose-500 outline-none rounded-xl px-4 py-2.5 text-sm font-medium text-left"
                    dir="ltr"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-400 block">عنوان العميل / المحافظة</label>
                  <input
                    type="text"
                    placeholder="مثال: المعادي - القاهرة"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:border-rose-500 outline-none rounded-xl px-4 py-2.5 text-sm font-medium"
                  />
                </div>
              </div>
            </div>

            {/* Part B: Item Picker picker to append */}
            <div className="bg-[#0c0c0e] rounded-2xl p-5 border border-zinc-800 shadow-sm space-y-4">
              <h3 className="font-bold text-zinc-100 text-base font-sans pb-2 border-b border-zinc-800 flex items-center gap-2">
                <FileTextIcon className="w-5 h-5 text-rose-500 shrink-0" />
                إدراج القطع والموديلات للفاتورة
              </h3>

              <form onSubmit={handleAddItem} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  
                  {/* Select Product */}
                  <div className="space-y-1.5 sm:col-span-3">
                    <label className="text-xs font-bold text-zinc-400 block">اختر المنتج للمبيعات</label>
                    <select
                      value={selectedProductId}
                      onChange={(e) => handleProductChange(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 text-zinc-200 focus:border-rose-500 outline-none rounded-xl px-3.5 py-2.5 text-sm cursor-pointer"
                    >
                      <option value="" className="bg-zinc-900 text-zinc-400">-- اضغط لاختيار الموديل من مخزن المتجر --</option>
                      {products.map(p => (
                        <option 
                          key={p.id} 
                          value={p.id}
                          disabled={p.availableQuantity === 0}
                          className="bg-zinc-900 text-zinc-200 disabled:text-zinc-600"
                        >
                          {p.modelName} (المتاح للبيع: {p.availableQuantity} قطع) - {p.sellingPrice} ج.م
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Quantity to add */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-400 block">عدد القطع (الكمية)</label>
                    <input
                      type="number"
                      min="1"
                      placeholder="قطع"
                      value={entryQuantity}
                      onChange={(e) => setEntryQuantity(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:border-rose-500 outline-none rounded-xl px-4 py-2 text-sm text-left font-mono"
                    />
                  </div>

                  {/* Cust Price */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-400 block">سعر المستهلك للفاتورة</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        placeholder="السعر"
                        value={customPrice}
                        onChange={(e) => setCustomPrice(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:border-rose-500 outline-none rounded-xl pl-10 pr-3.5 py-2 text-sm text-left font-mono"
                      />
                      <span className="absolute top-1/2 left-3.5 -translate-y-1/2 text-[10px] font-bold text-zinc-500">ج.م</span>
                    </div>
                  </div>

                  {/* Add button trigger */}
                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm h-10 px-4 rounded-xl transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 shadow-sm active:scale-95 duration-100"
                    >
                      <PlusIcon className="w-4 h-4" />
                      إدراج القطعة
                    </button>
                  </div>

                </div>
              </form>
            </div>

            {/* Part C: Currently selected invoice lines list */}
            <div className="bg-[#0c0c0e] rounded-2xl border border-zinc-800 shadow-sm overflow-hidden animate-pulse-once">
              <div className="p-4 bg-zinc-950 border-b border-zinc-800">
                <h4 className="font-bold text-zinc-200 font-sans text-sm">العناصر المدرجة حالياً بالعقد</h4>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-zinc-300 border-collapse">
                  <thead>
                    <tr className="bg-zinc-950/40 text-rose-300 font-bold border-b border-zinc-800 text-xs">
                      <th className="py-2.5 px-4 text-right header-cell">الموديل (الكود)</th>
                      <th className="py-2.5 px-4 text-center header-cell">عدد القطع</th>
                      <th className="py-2.5 px-4 text-center header-cell">سعر البيع</th>
                      <th className="py-2.5 px-4 text-center header-cell">إجمالي سعر القطع</th>
                      <th className="py-2.5 px-4 text-left header-cell">حذف</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoiceItems.map((item, idx) => (
                      <tr key={idx} className="border-b border-zinc-800/50 hover:bg-rose-500/5 text-zinc-300 transition-colors">
                        <td className="py-3 px-4 font-bold text-zinc-100">{item.modelName}</td>
                        <td className="py-3 px-4 text-center font-mono font-medium">{item.quantity}</td>
                        <td className="py-3 px-4 text-center font-mono">{item.price} ج.م</td>
                        <td className="py-3 px-4 text-center font-mono font-bold text-zinc-100">
                          {(item.quantity * item.price).toLocaleString()} ج.م
                        </td>
                        <td className="py-3 px-4 text-left">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(idx)}
                            className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer transition-colors"
                          >
                            <Trash2Icon className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {invoiceItems.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-zinc-500">
                          لم يتم إدراج أي قطع حتى الآن في هذه الفاتورة.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Column: Calculations & Summary Final Sheet */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="bg-[#0c0c0e] text-zinc-100 rounded-2xl p-6 shadow-md border border-zinc-800 space-y-6">
              <h3 className="font-bold text-rose-300 text-lg font-sans border-b border-zinc-800 pb-3 flex items-center gap-2">
                <BadgePercentIcon className="w-5 h-5 text-rose-500" />
                ملخص حساب الفاتورة النهائي
              </h3>

              <div className="space-y-4">
                
                {/* Details list */}
                <div className="space-y-3.5 divide-y divide-zinc-800 text-sm">
                  
                  {/* Sum before discount */}
                  <div className="flex justify-between items-center pt-1.5 text-zinc-400">
                    <span>إجمالي القطع قبل الخصم</span>
                    <span className="font-bold text-zinc-200 font-mono text-base">
                      {totalBeforeDiscount.toLocaleString()} ج.م
                    </span>
                  </div>

                  {/* Enter discount */}
                  <div className="space-y-2 pt-4">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-zinc-400">قيمة الخصم المباشر (إن وجد)</span>
                      <span className="text-xs text-rose-400 font-bold block">بمعدل خصم {(totalBeforeDiscount > 0 ? (discountVal / totalBeforeDiscount * 100).toFixed(0) : 0)}%</span>
                    </div>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        placeholder="خصم بالجنيه"
                        value={discount}
                        onChange={(e) => setDiscount(e.target.value)}
                        className="w-full bg-zinc-900 text-zinc-100 border border-zinc-800 outline-none rounded-xl pl-12 pr-4 py-2.5 text-left font-mono focus:border-rose-500"
                      />
                      <span className="absolute top-1/2 left-4 -translate-y-1/2 text-xs text-zinc-500">ج.م</span>
                    </div>
                  </div>

                  {/* Net Bill total after discount */}
                  <div className="flex justify-between items-center pt-4 font-extrabold text-transparent bg-clip-text bg-gradient-to-l from-white via-rose-300 to-rose-500 text-lg">
                    <span>الإجمالي النهائي المستحق:</span>
                    <span className="font-mono text-xl font-black text-rose-300">
                      {totalAfterDiscount.toLocaleString()} ج.م
                    </span>
                  </div>

                </div>

                <div className="bg-zinc-950/40 border border-zinc-800 p-4 rounded-xl space-y-1.5 text-[11px] text-zinc-400">
                  <p className="font-bold text-rose-400">سوف يتم تنفيذ الآتي عند تأكيد الفاتورة:</p>
                  <ul className="list-disc list-inside space-y-1 pr-1 font-sans text-right">
                    <li>خصم القطع المباعة من الكمية المتاحة بالمتجر.</li>
                    <li>إضافة القطع المباعة لقائمة المبيعات للعقد وحفظ الفاتورة في أرشيف الفواتير للطباعة والـ PDF.</li>
                  </ul>
                </div>

                {/* Confirm button */}
                <button
                  onClick={handleFinalizeInvoice}
                  disabled={invoiceItems.length === 0}
                  className="w-full bg-gradient-to-l from-pink-600 hover:from-pink-700 via-rose-600 hover:via-rose-700 to-rose-700 outline-none text-white font-extrabold text-sm py-4 rounded-xl transition-all cursor-pointer shadow-md inline-flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 duration-100"
                >
                  <CheckCircle2Icon className="w-5 h-5" />
                  تأكيد وحفظ الفاتورة النهائية
                </button>

              </div>
            </div>

            {/* Quick Helper card */}
            <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-2xl space-y-2 text-xs">
              <strong className="text-rose-400 font-bold block">ملاحظة الفواتير:</strong>
              <p className="text-zinc-400 leading-relaxed font-sans">
                تأكدي من صحة بيانات العميل والموديلات المطلوبة ومراجعة كميات المخزن المتاحة قبل النقر على "حفظ". الفواتير المسجلة يمكن طباعتها أو إلغاؤها بمرونة لاحقاً.
              </p>
            </div>



          </div>

        </div>
      )}

    </div>
  );
}
