/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Invoice, Product } from "../types";
import { 
  SearchIcon, 
  PrinterIcon, 
  XOctagonIcon, 
  CalendarIcon, 
  UserIcon, 
  MapPinIcon, 
  PhoneIcon,
  Trash2Icon,
  ShoppingBagIcon,
  Undo2Icon
} from "lucide-react";
import Logo from "./Logo";
import InvoiceFacebookQr from "./InvoiceFacebookQr";

interface InvoiceListProps {
  invoices: Invoice[];
  products: Product[];
  onCancelInvoice: (invoiceId: string, restoreStock: boolean) => void;
}

export default function InvoiceList({ invoices, products, onCancelInvoice }: InvoiceListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // Manage canceling dialog confirmation
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);

  const filteredInvoices = invoices.filter(inv =>
    inv.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (inv.customerPhone || "").includes(searchQuery) ||
    inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenPrintPreview = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
  };

  const handlePrint = () => {
    window.print();
  };

  const confirmCancelInvoice = (restore: boolean) => {
    if (cancelTargetId) {
      onCancelInvoice(cancelTargetId, restore);
      setCancelTargetId(null);
      // Close preview if the cancelled invoice was open
      if (selectedInvoice?.id === cancelTargetId) {
        setSelectedInvoice(null);
      }
    }
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Printable Overlaid Past Invoice Screen */}
      {selectedInvoice ? (
        <div className="space-y-6">
          
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-pink-50 shadow-sm">
            <div>
              <h2 className="text-lg font-bold text-slate-900 font-sans">معاينة وطباعة الفاتورة {selectedInvoice.invoiceNumber}</h2>
              <p className="text-xs text-slate-500">مراجعة الفاتورة قبل إرسالها للطباعة أو تصديرها كملف PDF</p>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={handlePrint}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5"
              >
                <PrinterIcon className="w-4 h-4" />
                طباعة الآن / تصدير PDF
              </button>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-all cursor-pointer"
              >
                عودة للأرشيف
              </button>
            </div>
          </div>

          {/* Printable Invoice Page Visual Preview Wrapper */}
          <div className="bg-slate-100 py-6 sm:py-10 px-2 sm:px-6 rounded-3xl flex justify-center border border-pink-100/50">
            
            {/* Real Printable A4 container */}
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
                    <span className="text-xs text-slate-400 font-bold">بيانات الفاتورة</span>
                    <h4 className="font-bold text-rose-600 text-base">رقم الفاتورة: {selectedInvoice.invoiceNumber}</h4>
                    <p className="text-xs text-slate-600">
                      تاريخ الإنشاء: {new Date(selectedInvoice.createdAt).toLocaleString("ar-EG", {
                        year: 'numeric', month: 'long', day: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  </div>

                  {/* 2. Customer Section (بيانات العميل) */}
                  <div className="space-y-1 sm:text-left sm:ml-auto">
                    <span className="text-xs text-slate-400 font-bold block">العميل المستلم</span>
                    <h4 className="font-bold text-slate-900 text-base">{selectedInvoice.customerName}</h4>
                    {selectedInvoice.customerAddress && (
                      <p className="text-xs text-slate-600 flex items-center justify-end gap-1">
                        {selectedInvoice.customerAddress}
                        <MapPinIcon className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      </p>
                    )}
                    {selectedInvoice.customerPhone && (
                      <p className="text-xs text-slate-600 flex items-center justify-end gap-1">
                        {selectedInvoice.customerPhone}
                        <PhoneIcon className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      </p>
                    )}
                  </div>
                </div>

                {/* 3. Products Table Columns horizontally */}
                <div className="overflow-x-auto mb-8">
                  <table className="w-full text-sm text-right border-collapse">
                    <thead>
                      <tr className="bg-rose-500 text-white font-bold text-xs uppercase tracking-wider">
                        <th className="py-3 px-4 rounded-r-xl">الموديل (المنتج)</th>
                        <th className="py-3 px-4 text-center">عدد القطع</th>
                        <th className="py-3 px-4 text-center">السعر للقطعة</th>
                        <th className="py-3 px-4 text-left rounded-l-xl">إجمالي سعر القطع</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-rose-100">
                      {selectedInvoice.items.map((item) => (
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

                {/* 4. Invoice Footer / Totals */}
                <div className="w-full sm:max-w-xs mr-auto space-y-2.5 pb-6 mb-6 text-sm border-b border-rose-100">
                  <div className="flex justify-between items-center text-slate-500">
                    <span>الإجمالي الفرعي</span>
                    <span className="font-mono">{selectedInvoice.totalBeforeDiscount.toLocaleString()} ج.م</span>
                  </div>
                  
                  {selectedInvoice.discount > 0 && (
                    <div className="flex justify-between items-center text-rose-600 font-bold">
                      <span>قيمة الخصم</span>
                      <span className="font-mono">-{selectedInvoice.discount.toLocaleString()} ج.م</span>
                    </div>
                  )}

                  <div className="flex justify-between items-center text-lg font-extrabold text-slate-900 bg-pink-50 p-3 rounded-xl border border-pink-100">
                    <span>إجمالي الفاتورة النهائي</span>
                    <span className="font-mono text-xl text-rose-600">{selectedInvoice.totalAfterDiscount.toLocaleString()} ج.م</span>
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

        </div>
      ) : (
        /* Original Historical List Dashboard */
        <div className="space-y-6">
          
          {/* Header Action bar */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl border border-pink-50 shadow-sm">
            <div>
              <h2 className="text-xl font-bold text-slate-950 font-sans">أرشيف الفواتير الصادرة</h2>
              <p className="text-xs text-slate-500">الفواتير المحفوظة والمرتبة زمنياً مع إمكانيات البحث وطباعة الـ PDF</p>
            </div>

            {/* Quick Search */}
            <div className="relative w-full sm:max-w-xs">
              <input
                type="text"
                placeholder="البحث باسم العميل أو رقم الفاتورة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-slate-200 focus:border-rose-400 focus:ring-1 focus:ring-rose-400 outline-none rounded-xl pr-10 pl-4 py-2.5 text-sm"
              />
              <SearchIcon className="absolute top-1/2 right-3.5 -translate-y-1/2 text-slate-400 w-4 h-4" />
            </div>
          </div>

          {/* Cancellation stock restoring modal warning */}
          {cancelTargetId && (
            <div className="fixed inset-0 z-50 overflow-y-auto bg-black/45 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-rose-100 shadow-xl text-right" dir="rtl">
                <div className="p-3 bg-red-100 text-red-700 rounded-xl w-fit">
                  <XOctagonIcon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-950">إلغاء وتراجع عن الفاتورة الصادرة</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  أنتم تقبلون الآن على إلغاء هذه الفاتورة بالكامل من السجلات التاريخية. هل تريدون إعادة وإضافة السلع المدرجة بداخل الفاتورة تلقائياً إلى مخزون المتجر المتاح مرة أخرى؟
                </p>
                <div className="flex flex-col sm:flex-row gap-2 pt-2">
                  <button
                    onClick={() => confirmCancelInvoice(true)}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 rounded-xl transition-all cursor-pointer inline-flex items-center justify-center gap-1"
                  >
                    <Undo2Icon className="w-4 h-4" />
                    إلغاء وإرجاع القطع للمخزن
                  </button>
                  <button
                    onClick={() => confirmCancelInvoice(false)}
                    className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs py-3 rounded-xl transition-all cursor-pointer"
                  >
                    إلغاء دون استرجاع قطع للمخزن
                  </button>
                  <button
                    onClick={() => setCancelTargetId(null)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-3 rounded-xl transition-all cursor-pointer"
                  >
                    تراجع
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Table List of Invoices */}
          <div className="bg-white rounded-2xl border border-pink-50 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-slate-600">
                <thead>
                  <tr className="bg-pink-50/30 text-rose-950 font-bold border-b border-pink-100">
                    <th className="py-3 px-4 text-right">رقم الفاتورة</th>
                    <th className="py-3 px-4 text-right">المستلم والعميل</th>
                    <th className="py-3 px-4 text-center">القطع المشتراة</th>
                    <th className="py-3 px-4 text-center">الإجمالي قبل الخصم</th>
                    <th className="py-3 px-4 text-center">الخصم</th>
                    <th className="py-3 px-4 text-center">الإجمالي بعد الخصم</th>
                    <th className="py-3 px-4 text-center">تاريخ الإصدار</th>
                    <th className="py-3 px-4 text-left">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.map((inv) => (
                    <tr key={inv.id} className="border-b border-rose-50 hover:bg-pink-50/10 transition-colors">
                      {/* Invoice ID */}
                      <td className="py-4 px-4 font-bold text-rose-600 font-mono">
                        {inv.invoiceNumber}
                      </td>

                      {/* Customer Name */}
                      <td className="py-4 px-4">
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-900 block">{inv.customerName}</span>
                          <span className="text-[11px] text-slate-400 flex items-center gap-0.5">
                            <MapPinIcon className="w-3 h-3 text-slate-300" />
                            {inv.customerAddress}
                          </span>
                          {inv.customerPhone && (
                            <span className="text-[11px] text-slate-400 flex items-center gap-0.5 font-mono" dir="ltr">
                              <PhoneIcon className="w-3 h-3 text-slate-300" />
                              {inv.customerPhone}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Purchased parts sum */}
                      <td className="py-4 px-4 text-center">
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                          {inv.items.reduce((sum, item) => sum + item.quantity, 0)} قطع
                        </span>
                      </td>

                      {/* Before Discount */}
                      <td className="py-4 px-4 text-center font-mono">
                        {inv.totalBeforeDiscount.toLocaleString()} ج.م
                      </td>

                      {/* Discount value details */}
                      <td className="py-4 px-4 text-center font-mono">
                        {inv.discount > 0 ? (
                          <span className="text-rose-600 font-bold">-{inv.discount.toLocaleString()} ج.م</span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>

                      {/* Calculated final payment */}
                      <td className="py-4 px-4 text-center font-mono font-extrabold text-slate-950 bg-slate-50/30">
                        {inv.totalAfterDiscount.toLocaleString()} ج.م
                      </td>

                      {/* Creation Timestamp formatted */}
                      <td className="py-4 px-4 text-center text-xs text-slate-500 font-sans">
                        <div className="inline-flex items-center gap-1 text-slate-400">
                          <CalendarIcon className="w-3.5 h-3.5 text-slate-300" />
                          <span>
                            {new Date(inv.createdAt).toLocaleDateString("ar-EG", {
                              month: 'short', day: 'numeric', year: 'numeric'
                            })}
                          </span>
                        </div>
                      </td>

                      {/* Actions pane */}
                      <td className="py-4 px-4 text-left">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => handleOpenPrintPreview(inv)}
                            className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg cursor-pointer"
                            title="معاينة وطباعة الفاتورة"
                          >
                            <PrinterIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setCancelTargetId(inv.id)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                            title="إلغاء الفاتورة من السجلات"
                          >
                            <Trash2Icon className="w-4 h-4" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  ))}

                  {filteredInvoices.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-400">
                        لا توجد فواتير صادرة تطابق المعطيات.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
