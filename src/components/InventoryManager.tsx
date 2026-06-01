/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Product } from "../types";
import { 
  PlusIcon, 
  Trash2Icon, 
  Edit3Icon, 
  SearchIcon, 
  CheckIcon, 
  XIcon, 
  PackageMinusIcon,
  PackagePlusIcon
} from "lucide-react";

interface InventoryManagerProps {
  products: Product[];
  onAddProduct: (product: Omit<Product, "id" | "createdAt" | "soldQuantity" | "availableQuantity">) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
}

export default function InventoryManager({ 
  products, 
  onAddProduct, 
  onUpdateProduct, 
  onDeleteProduct 
}: InventoryManagerProps) {
  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState("");

  // Create Product Form States
  const [showAddForm, setShowAddForm] = useState(false);
  const [newModelName, setNewModelName] = useState("");
  const [newQuantity, setNewQuantity] = useState("");
  const [newOriginalPrice, setNewOriginalPrice] = useState("");
  const [newSellingPrice, setNewSellingPrice] = useState("");
  
  // Edit State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editModelName, setEditModelName] = useState("");
  const [editOriginalQty, setEditOriginalQty] = useState(0);
  const [editAvailableQty, setEditAvailableQty] = useState(0);
  const [editSoldQty, setEditSoldQty] = useState(0);
  const [editOriginalPrice, setEditOriginalPrice] = useState(0);
  const [editSellingPrice, setEditSellingPrice] = useState(0);

  // Form error states
  const [formError, setFormError] = useState("");

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!newModelName.trim()) {
      setFormError("الرجاء إدخال اسم الموديل بالكامل.");
      return;
    }

    const qty = parseInt(newQuantity);
    const origPrice = parseFloat(newOriginalPrice);
    const sellPrice = parseFloat(newSellingPrice);

    if (isNaN(qty) || qty <= 0) {
      setFormError("الكمية الأصلية المتاحة يجب أن تكون أكبر من الصفر.");
      return;
    }

    if (isNaN(origPrice) || origPrice < 0) {
      setFormError("سعر التكلفة يجب أن يكون رقماً صحيحاً وموجباً.");
      return;
    }

    if (isNaN(sellPrice) || sellPrice <= 0) {
      setFormError("سعر البيع بعد البيع يجب أن يكون موجباً وأكبر من الصفر.");
      return;
    }

    if (sellPrice < origPrice) {
      if (!window.confirm("تحذير: سعر البيع أقل من سعر تكلفة المنتج (خسارة). هل تود المتابعة؟")) {
        return;
      }
    }

    onAddProduct({
      modelName: newModelName.trim(),
      originalQuantity: qty,
      originalPrice: origPrice,
      sellingPrice: sellPrice,
    });

    // Reset Form
    setNewModelName("");
    setNewQuantity("");
    setNewOriginalPrice("");
    setNewSellingPrice("");
    setShowAddForm(false);
  };

  const handleStartEdit = (p: Product) => {
    setEditingId(p.id);
    setEditModelName(p.modelName);
    setEditOriginalQty(p.originalQuantity);
    setEditAvailableQty(p.availableQuantity);
    setEditSoldQty(p.soldQuantity);
    setEditOriginalPrice(p.originalPrice);
    setEditSellingPrice(p.sellingPrice);
  };

  const handleSaveEdit = (pId: string) => {
    if (!editModelName.trim()) return;

    if (!Number.isInteger(editAvailableQty) || editAvailableQty < 0) {
      alert("الكمية المتاحة يجب أن تكون رقماً صحيحاً ولا يمكن أن تكون أقل من الصفر.");
      return;
    }

    if (!Number.isInteger(editSoldQty) || editSoldQty < 0) {
      alert("الكمية المباعة يجب أن تكون رقماً صحيحاً ولا يمكن أن تكون أقل من الصفر.");
      return;
    }

    if (editAvailableQty + editSoldQty > editOriginalQty) {
      alert("مجموع الكمية المتاحة والمباعة لا يمكن أن يتجاوز الكمية الأصلية المسجلة.");
      return;
    }

    if (!Number.isFinite(editOriginalPrice) || editOriginalPrice < 0) {
      alert("سعر التكلفة يجب أن يكون رقماً صالحاً ولا يمكن أن يكون أقل من الصفر.");
      return;
    }

    if (!Number.isFinite(editSellingPrice) || editSellingPrice <= 0) {
      alert("سعر البيع يجب أن يكون رقماً صالحاً وأكبر من الصفر.");
      return;
    }

    onUpdateProduct({
      id: pId,
      modelName: editModelName.trim(),
      originalQuantity: editOriginalQty,
      availableQuantity: editAvailableQty,
      soldQuantity: editSoldQty,
      originalPrice: editOriginalPrice,
      sellingPrice: editSellingPrice,
      createdAt: products.find(p => p.id === pId)?.createdAt || new Date().toISOString()
    });

    setEditingId(null);
  };

  // Adjust quantities directly inside edit panel nicely
  const handleModifyQuantity = (delta: number) => {
    const updatedAvailable = editAvailableQty + delta;
    if (updatedAvailable < 0) return;
    
    setEditAvailableQty(updatedAvailable);
    if (delta > 0) {
      // If adding new physical items to current stock, also tick up the original inventory log
      setEditOriginalQty(prev => prev + delta);
    }
  };

  // Filter products by searching model name
  const filteredProducts = products.filter(p =>
    p.modelName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Upper Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#0c0c0e] p-5 rounded-2xl border border-zinc-800 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 font-sans">قاعدة بيانات المخزون</h2>
          <p className="text-xs text-zinc-500">إضافة وتعديل ومتابعة تفاصيل المنتجات والموديلات</p>
        </div>
        
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-4 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer shadow-sm active:scale-95 duration-100"
        >
          {showAddForm ? <XIcon className="w-4 h-4" /> : <PlusIcon className="w-4 h-4" />}
          {showAddForm ? "إلغاء الإضافة" : "إضافة موديل جديد"}
        </button>
      </div>

      {/* Add New Product Sheet */}
      {showAddForm && (
        <form 
          onSubmit={handleAddSubmit}
          className="bg-[#0c0c0e] p-6 rounded-2xl border border-zinc-800 shadow-md space-y-4 max-w-3xl animate-in fade-in duration-200"
        >
          <h3 className="font-bold text-zinc-200 border-b border-zinc-800 pb-2 flex items-center gap-2">
            <span className="w-3 h-3 bg-rose-500 rounded-full"></span>
            معلومات الموديل الجديد
          </h3>

          {formError && (
            <div className="bg-rose-500/10 border-r-4 border-rose-600 p-3 text-rose-400 text-xs font-bold rounded-lg rounded-r-none">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Model Name */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-bold text-zinc-400 block">اسم الموديل / الكود</label>
              <input
                type="text"
                placeholder="مثال: فستان حرير سواريه كود 402"
                value={newModelName}
                onChange={(e) => setNewModelName(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/30 outline-none rounded-xl px-4 py-2.5 text-sm transition-colors text-right placeholder-zinc-600"
              />
            </div>

            {/* Quantity */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400 block">الكمية الكلية المتاحة الأصلية</label>
              <input
                type="number"
                placeholder="مثال: 50"
                min="1"
                value={newQuantity}
                onChange={(e) => setNewQuantity(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/30 outline-none rounded-xl px-4 py-2.5 text-sm transition-colors text-left font-mono placeholder-zinc-600"
              />
            </div>

            {/* Original Cost Price */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400 block">سعر التكلفة الأصلي (سعر الشراء)</label>
              <div className="relative">
                <input
                  type="number"
                  placeholder="مثال: 200"
                  min="0"
                  step="any"
                  value={newOriginalPrice}
                  onChange={(e) => setNewOriginalPrice(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/30 outline-none rounded-xl pl-12 pr-4 py-2.5 text-sm transition-colors text-left font-mono placeholder-zinc-600"
                />
                <span className="absolute top-1/2 left-4 -translate-y-1/2 text-xs font-bold text-zinc-500">ج.م</span>
              </div>
            </div>

            {/* Selling Price */}
            <div className="space-y-1.5 md:col-span-2 lg:col-span-1">
              <label className="text-xs font-bold text-zinc-400 block">سعر البيع بعد الخصم (سعر البيع للمستهلك)</label>
              <div className="relative">
                <input
                  type="number"
                  placeholder="مثال: 299"
                  min="1"
                  step="any"
                  value={newSellingPrice}
                  onChange={(e) => setNewSellingPrice(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/30 outline-none rounded-xl pl-12 pr-4 py-2.5 text-sm transition-colors text-left font-mono placeholder-zinc-600"
                />
                <span className="absolute top-1/2 left-4 -translate-y-1/2 text-xs font-bold text-zinc-500">ج.م</span>
              </div>
            </div>

          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-zinc-800">
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl transition-all cursor-pointer shadow-sm active:scale-95"
            >
              تسجيل المنتج بالمخزن
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-sm px-5 py-2.5 rounded-xl transition-all cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </form>
      )}

      {/* Product List Panel */}
      <div className="bg-[#0c0c0e] rounded-2xl border border-zinc-800 shadow-sm overflow-hidden">
        
        {/* Search Bar */}
        <div className="p-4 border-b border-zinc-800 bg-zinc-950 flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:max-w-xs">
            <input
              type="text"
              placeholder="البحث باسم الموديل..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/30 outline-none rounded-xl pr-10 pl-4 py-2.5 text-sm text-right transition-colors"
            />
            <SearchIcon className="absolute top-1/2 right-3.5 -translate-y-1/2 text-zinc-500 w-4 h-4" />
          </div>
          <span className="text-xs text-zinc-500 mr-auto">
            تم إيجاد {filteredProducts.length} منتج من أصل {products.length}
          </span>
        </div>

        {/* Desktop Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-zinc-300">
            <thead>
              <tr className="bg-zinc-950/70 text-rose-300 font-bold border-b border-zinc-800">
                <th className="py-3 px-4 text-right header-cell">الموديل (المنتج)</th>
                <th className="py-3 px-4 text-center header-cell">الكمية الأصلية</th>
                <th className="py-3 px-4 text-center header-cell">المتاح حالياً</th>
                <th className="py-3 px-4 text-center header-cell">المباع</th>
                <th className="py-3 px-4 text-center header-cell">سعر التكلفة</th>
                <th className="py-3 px-4 text-center header-cell">سعر البيع</th>
                <th className="py-3 px-4 text-center header-cell">إجمالي الأرباح المتوقعة</th>
                <th className="py-3 px-4 text-left header-cell">خيارات</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((p) => {
                const isEditing = editingId === p.id;
                
                return (
                  <tr 
                    key={p.id} 
                    className={`border-b border-zinc-800/60 hover:bg-rose-500/5 transition-colors ${
                      isEditing ? "bg-rose-500/10" : ""
                    }`}
                  >
                    {/* Model Name */}
                    <td className="py-4 px-4 font-semibold text-zinc-100">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editModelName}
                          onChange={(e) => setEditModelName(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-800 text-zinc-200 focus:border-rose-500 outline-none rounded-lg px-2.5 py-1.5 text-sm text-right font-medium"
                        />
                      ) : (
                        <div className="space-y-0.5 animate-pulse-once">
                          <span>{p.modelName}</span>
                          {p.availableQuantity === 0 && (
                            <span className="block text-[10px] text-red-400 font-bold">⚠️ نفذت الكمية</span>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Original Registered Quantity */}
                    <td className="py-4 px-4 text-center font-mono">
                      {isEditing ? (
                        <input
                          type="number"
                          value={editOriginalQty}
                          disabled
                          className="w-16 bg-zinc-950 text-zinc-500 border border-zinc-800 rounded-lg px-2 py-1 text-center font-mono"
                          title="يتم حسابه تلقائياً عند تغيير المتاح"
                        />
                      ) : (
                        <span className="text-zinc-500 font-mono">{p.originalQuantity}</span>
                      )}
                    </td>

                    {/* Stock Available Currently */}
                    <td className="py-4 px-4 text-center">
                      {isEditing ? (
                        <div className="inline-flex items-center gap-1.5 justify-center">
                          <button
                            type="button"
                            onClick={() => handleModifyQuantity(-1)}
                            className="p-1 text-amber-500 hover:bg-zinc-800 rounded-lg cursor-pointer"
                            title="طرح قطعة من المتوفر"
                          >
                            <PackageMinusIcon className="w-4 h-4" />
                          </button>
                          <span className="font-bold font-mono px-3 py-1 bg-zinc-950 text-zinc-100 border border-zinc-800 rounded-lg min-w-10 text-center">
                            {editAvailableQty}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleModifyQuantity(1)}
                            className="p-1 text-emerald-500 hover:bg-zinc-800 rounded-lg cursor-pointer"
                            title="إضافة قطعة للمتوفر وللكمية الأصلية"
                          >
                            <PackagePlusIcon className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold font-mono ${
                          p.availableQuantity <= 3 
                            ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" 
                            : p.availableQuantity <= 8 
                              ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" 
                              : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        }`}>
                          {p.availableQuantity} قطع متبقية
                        </span>
                      )}
                    </td>

                    {/* Sold Quantity */}
                    <td className="py-4 px-4 text-center font-mono font-bold text-zinc-200 bg-zinc-950/20">
                      {isEditing ? (
                        <input
                          type="number"
                          min="0"
                          value={editSoldQty}
                          onChange={(e) => {
                            const val = parseInt(e.target.value) || 0;
                            setEditSoldQty(val);
                          }}
                          className="w-16 bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-2 py-1 text-center font-mono"
                        />
                      ) : (
                        <span>{p.soldQuantity} قطعة</span>
                      )}
                    </td>

                    {/* Original Cost Price */}
                    <td className="py-4 px-4 text-center font-mono">
                      {isEditing ? (
                        <div className="inline-block relative">
                          <input
                            type="number"
                            value={editOriginalPrice}
                            min="0"
                            onChange={(e) => setEditOriginalPrice(parseFloat(e.target.value) || 0)}
                            className="w-24 bg-zinc-900 border border-zinc-800 text-zinc-100 outline-none rounded-lg py-1 px-1.5 text-left font-mono"
                          />
                        </div>
                      ) : (
                        <span className="text-zinc-500 font-mono">{p.originalPrice} ج.م</span>
                      )}
                    </td>

                    {/* Selling price after sales */}
                    <td className="py-4 px-4 text-center font-mono font-bold text-rose-400">
                      {isEditing ? (
                        <input
                          type="number"
                          value={editSellingPrice}
                          min="0"
                          onChange={(e) => setEditSellingPrice(parseFloat(e.target.value) || 0)}
                          className="w-24 bg-zinc-900 border border-zinc-800 text-rose-400 outline-none rounded-lg py-1 px-1.5 text-left font-mono"
                        />
                      ) : (
                        <span className="font-mono">{p.sellingPrice} ج.م</span>
                      )}
                    </td>

                    {/* Net profit potential inside all available quantities */}
                    <td className="py-4 px-4 text-center font-mono font-bold text-emerald-400 bg-emerald-500/5">
                      {!isEditing ? (
                        <span>
                          {((p.sellingPrice - p.originalPrice) * p.availableQuantity).toLocaleString()} ج.م
                        </span>
                      ) : (
                        <span className="text-xs text-zinc-500">احفظ التعديل للعرض</span>
                      )}
                    </td>

                    {/* Actions Panel */}
                    <td className="py-4 px-4 text-left">
                      <div className="inline-flex items-center gap-1">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => handleSaveEdit(p.id)}
                              className="p-1.5 text-emerald-400 hover:bg-zinc-800 rounded-lg cursor-pointer"
                              title="حفظ التعديلات"
                            >
                              <CheckIcon className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="p-1.5 text-zinc-500 hover:bg-zinc-800 rounded-lg cursor-pointer"
                              title="إلغاء"
                            >
                              <XIcon className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleStartEdit(p)}
                              className="p-1.5 text-rose-300 hover:bg-zinc-800 rounded-lg cursor-pointer"
                              title="تعديل الموديل"
                            >
                              <Edit3Icon className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`هل أنتِ متأكدة من حذف الموديل "${p.modelName}" تماماً من المخزن؟`)) {
                                  onDeleteProduct(p.id);
                                }
                              }}
                              className="p-1.5 hover:bg-rose-500/10 text-rose-400 rounded-lg cursor-pointer"
                              title="حذف الموديل"
                            >
                              <Trash2Icon className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>

                  </tr>
                );
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-zinc-500">
                    لا توجد منتجات تطابق البحث المكتوب.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
