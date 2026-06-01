/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Product, Invoice } from "../types";
import { 
  PackageIcon, 
  ShoppingBagIcon, 
  TrendingUpIcon, 
  DollarSignIcon, 
  AlertTriangleIcon,
  PlusIcon
} from "lucide-react";

interface DashboardProps {
  products: Product[];
  invoices: Invoice[];
  onNavigate: (tab: string) => void;
}

export default function Dashboard({ products, invoices, onNavigate }: DashboardProps) {
  // 1. Calculate Stats
  const totalAvailable = products.reduce((acc, p) => acc + p.availableQuantity, 0);
  const totalSold = products.reduce((acc, p) => acc + p.soldQuantity, 0);
  const totalProductsCount = products.length;

  // Total sales revenue from invoices
  const totalRevenue = invoices.reduce((acc, inv) => acc + inv.totalAfterDiscount, 0);

  // Total investment cost inside stock currently (cost of available items)
  const stockCostValue = products.reduce((acc, p) => acc + (p.availableQuantity * p.originalPrice), 0);
  
  // Total expected sales value of current stock
  const stockSalesValue = products.reduce((acc, p) => acc + (p.availableQuantity * p.sellingPrice), 0);

  // Calculate approximate profit: (sold items × (sellingPrice - originalPrice)) - total invoice discounts
  const estimatedProfits = invoices.reduce((acc, inv) => {
    let invoiceProfits = 0;
    inv.items.forEach(item => {
      const prod = products.find(p => p.id === item.productId);
      const cost = item.costPrice ?? (prod ? prod.originalPrice : 0);
      invoiceProfits += (item.price - cost) * item.quantity;
    });
    return acc + invoiceProfits - inv.discount;
  }, 0);

  // Low Stock Alert (quantity <= 5)
  const lowStockProducts = products.filter(p => p.availableQuantity <= 5);

  // Latest 4 Invoices
  const latestInvoices = [...invoices].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ).slice(0, 4);

  // Top 4 selling products
  const topSellingProducts = [...products]
    .sort((a, b) => b.soldQuantity - a.soldQuantity)
    .slice(0, 4);

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-rose-950/40 via-zinc-900 to-[#0c0c0e] p-6 sm:p-8 text-white border border-zinc-800/80 shadow-xl">
        <div className="relative z-10 max-w-lg">
          <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight mb-2 font-sans text-transparent bg-clip-text bg-gradient-to-r from-zinc-100 via-rose-300 to-rose-400">
            أهلاً بكِ في لوحة تحكّم Girl's Secret ✨
          </h1>
          <p className="text-zinc-400 text-sm leading-relaxed">
            تابعي مبيعاتك، أظهري مخزونك، واطبعي فواتيرك الاحترافية بلمسة واحدة. هنا كل أسرار متجركِ المنظم!
          </p>
          <button
            onClick={() => onNavigate("create-invoice")}
            className="mt-4 sm:mt-6 inline-flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 rounded-full font-bold text-sm shadow-md transition-all active:scale-95 duration-150 cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            إنشاء فاتورة جديدة
          </button>
        </div>
        {/* Background Decorative Rings */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-rose-500/5 rounded-full blur-2xl -translate-x-12 -translate-y-12"></div>
        <div className="absolute bottom-0 right-1/3 w-40 h-40 bg-zinc-500/5 rounded-full blur-xl translate-y-12"></div>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Metric 1: Available Items */}
        <div className="bg-[#0c0c0e] rounded-2xl p-5 border border-zinc-800 shadow-sm flex items-center justify-between group hover:border-zinc-700 transition-all">
          <div className="space-y-1.5">
            <span className="text-xs text-zinc-500 font-medium block">القطع المتاحة بالمخزن</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-zinc-100">{totalAvailable}</span>
              <span className="text-xs text-emerald-400 font-medium">قطعة جاهزة</span>
            </div>
            <p className="text-[10px] text-zinc-500">من {totalProductsCount} موديل مسجّل بالمتجر</p>
          </div>
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-300 group-hover:scale-110 transition-transform">
            <PackageIcon className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 2: Sold Items */}
        <div className="bg-[#0c0c0e] rounded-2xl p-5 border border-zinc-800 shadow-sm flex items-center justify-between group hover:border-zinc-700 transition-all">
          <div className="space-y-1.5">
            <span className="text-xs text-zinc-500 font-medium block">إجمالي القطع المباعة</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-zinc-100">{totalSold}</span>
              <span className="text-xs text-rose-400 font-medium">قطعة مبيعات</span>
            </div>
            <p className="text-[10px] text-zinc-500">
              بمعدل بيع {(totalSold + totalAvailable > 0 ? (totalSold / (totalSold + totalAvailable) * 100).toFixed(0) : 0)}% من مخزونكِ
            </p>
          </div>
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 group-hover:scale-110 transition-transform">
            <ShoppingBagIcon className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 3: Total Revenue */}
        <div className="bg-[#0c0c0e] rounded-2xl p-5 border border-zinc-800 shadow-sm flex items-center justify-between group hover:border-zinc-700 transition-all">
          <div className="space-y-1.5">
            <span className="text-xs text-zinc-500 font-medium block">إجمالي الإيرادات (المبيعات)</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-zinc-100">{totalRevenue.toLocaleString()}</span>
              <span className="text-xs text-zinc-400 font-bold">ج.م</span>
            </div>
            <p className="text-[10px] text-zinc-500">إجمالي قيم الفواتير الفعلية بعد الخصم</p>
          </div>
          <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400 group-hover:scale-110 transition-transform">
            <DollarSignIcon className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 4: Est Profit */}
        <div className="bg-[#0c0c0e] rounded-2xl p-5 border border-zinc-800 shadow-sm flex items-center justify-between group hover:border-zinc-700 transition-all">
          <div className="space-y-1.5">
            <span className="text-xs text-zinc-500 font-medium block">صافي الأرباح التقديري</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-emerald-400">{estimatedProfits.toLocaleString()}</span>
              <span className="text-xs text-emerald-500 font-bold">ج.م</span>
            </div>
            <p className="text-[10px] text-zinc-500">خصماً من تكلفة شراء القطع المباعة</p>
          </div>
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 group-hover:scale-110 transition-transform">
            <TrendingUpIcon className="w-6 h-6" />
          </div>
        </div>

       </div>

      {/* Sub-panels: Alert Stock & Stock value metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Column 1 & 2: Alert list & Sales insights */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section: Low Stock Warning */}
          {lowStockProducts.length > 0 && (
            <div className="bg-[#0c0c0e] rounded-2xl p-5 border border-zinc-800 shadow-sm">
              <div className="flex items-center gap-2 mb-4 text-amber-400">
                <AlertTriangleIcon className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-base font-sans">تنبيه المخزون المنخفض (قطع متبقية منخفضة جداً)</h3>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-zinc-300">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-500 font-medium">
                      <th className="py-2.5 text-right font-semibold">الموديل (المنتج)</th>
                      <th className="py-2.5 text-center font-semibold">المتبقي حالياً</th>
                      <th className="py-2.5 text-left font-semibold">الإجراء</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStockProducts.map(p => (
                      <tr key={p.id} className="border-b border-zinc-900/50 hover:bg-zinc-900/30">
                        <td className="py-3 text-right font-medium text-zinc-200">{p.modelName}</td>
                        <td className="py-3 text-center">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold leading-none ${
                            p.availableQuantity === 0 
                              ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" 
                              : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          }`}>
                            {p.availableQuantity === 0 ? "نفذ تماماً" : `${p.availableQuantity} قطع`}
                          </span>
                        </td>
                        <td className="py-3 text-left">
                          <button
                            onClick={() => onNavigate("inventory")}
                            className="text-xs text-rose-400 hover:text-rose-300 hover:underline cursor-pointer"
                          >
                            تحديث الكميات
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Section: Top Selling Items */}
          <div className="bg-[#0c0c0e] rounded-2xl p-5 border border-zinc-800 shadow-sm">
            <h3 className="font-bold text-base text-zinc-200 mb-4 font-sans border-b border-zinc-900 pb-2">الأكثر مبيعاً ورواجاً 🔥</h3>
            
            <div className="space-y-4">
              {topSellingProducts.map((p, idx) => {
                const totalUnits = p.soldQuantity + p.availableQuantity;
                const percentSold = totalUnits > 0 ? (p.soldQuantity / totalUnits) * 100 : 0;
                
                return (
                  <div key={p.id} className="space-y-1">
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-medium text-zinc-100 flex items-center gap-1.5">
                        <span className="text-zinc-500 font-mono">#{idx+1}</span>
                        {p.modelName}
                      </span>
                      <span className="text-xs text-zinc-400">
                        تم بيع <strong className="text-rose-400">{p.soldQuantity}</strong> من أصل {totalUnits} قطعة
                      </span>
                    </div>
                    {/* Visual Progress Bar */}
                    <div className="w-full bg-zinc-900 h-2.5 rounded-full overflow-hidden border border-zinc-800">
                      <div 
                        className="bg-gradient-to-l from-rose-500 to-rose-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${percentSold}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}

              {products.length === 0 && (
                <div className="text-center py-6 text-zinc-500 text-sm">
                  لا توجد منتجات مسجلة بالمخزن حالياً
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Column 3: Stock Value Summary and Latest Invoices */}
        <div className="space-y-6">

          {/* Section: Stock Value Summary */}
          <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 text-white rounded-2xl p-5 shadow-sm space-y-4 border border-zinc-800">
            <h3 className="font-bold text-base text-rose-300 font-sans">سيولة المخزن وقيمته 💰</h3>
            
            <div className="space-y-3.5 divide-y divide-zinc-800 text-sm">
              <div className="flex justify-between items-center pt-1.5">
                <span className="text-zinc-500">رأس مال البضاعة المتاحة حالياً</span>
                <span className="font-semibold text-zinc-100">{stockCostValue.toLocaleString()} ج.م</span>
              </div>
              <div className="flex justify-between items-center pt-3">
                <span className="text-zinc-500">القيمة الإيرادية المتوقعة للمتبقي</span>
                <span className="font-semibold text-zinc-100">{stockSalesValue.toLocaleString()} ج.م</span>
              </div>
              <div className="flex justify-between items-center pt-2.5 font-bold text-rose-400">
                <span>الأرباح المتوقعة عند بيع كل المتبقي</span>
                <span>{(stockSalesValue - stockCostValue).toLocaleString()} ج.م</span>
              </div>
            </div>
          </div>

          {/* Section: Recent Invoices */}
          <div className="bg-[#0c0c0e] rounded-2xl p-5 border border-zinc-800 shadow-sm">
            <div className="flex justify-between items-center mb-4 border-b border-zinc-900 pb-2">
              <h3 className="font-bold text-base text-zinc-200 font-sans">أحدث الفواتير 📄</h3>
              <button
                onClick={() => onNavigate("invoices-list")}
                className="text-xs text-rose-400 hover:text-rose-300 hover:underline cursor-pointer"
              >
                عرض الكل
              </button>
            </div>

            <div className="space-y-3">
              {latestInvoices.map(inv => (
                <div 
                  key={inv.id} 
                  className="p-3 bg-zinc-900/50 hover:bg-rose-500/5 rounded-xl transition-colors cursor-pointer border border-zinc-800 hover:border-zinc-700"
                  onClick={() => onNavigate("invoices-list")}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-sm text-zinc-200">{inv.customerName}</span>
                    <span className="text-xs text-zinc-500 font-mono">{inv.invoiceNumber}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400">
                      {inv.items.reduce((sum, item) => sum + item.quantity, 0)} قطع
                    </span>
                    <span className="font-semibold text-zinc-200">{inv.totalAfterDiscount} ج.م</span>
                  </div>
                </div>
              ))}

              {invoices.length === 0 && (
                <div className="text-center py-6 text-zinc-500 text-sm">
                  لم يتم إنشاء أي فواتير بعد
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
