/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  modelName: string;         // اسم الموديل
  originalQuantity: number;  // الكمية الأصلية المتاحة عند التسجيل أو الإضافة
  availableQuantity: number; // الكمية المتاحة حالياً
  soldQuantity: number;      // الكمية المباعة
  originalPrice: number;     // السعر الأصلي (التكلفة)
  sellingPrice: number;      // السعر بعد البيع (سعر البيع)
  createdAt: string;         // تاريخ الإضافة
}

export interface InvoiceItem {
  id: string;                // معرّف عشوائي لعنصر الفاتورة
  productId: string;         // معرف المنتج المرتبط
  modelName: string;         // اسم الموديل
  quantity: number;          // عدد القطع المطلوبة
  price: number;             // سعر القطعة في الفاتورة
  costPrice?: number;        // سعر تكلفة القطعة وقت إصدار الفاتورة
  totalPrice: number;        // إجمالي السعر (عدد القطع × سعر القطعة)
}

export interface Invoice {
  id: string;
  invoiceNumber: string;     // رقم الفاتورة (مثلاً: GS-1001)
  customerName: string;      // اسم العميل
  customerAddress: string;   // عنوان العميل
  customerPhone?: string;    // رقم تليفون العميل (اختياري)
  items: InvoiceItem[];      // العناصر المدرجة في الفاتورة
  discount: number;          // قيمة الخصم (إن وجد)
  totalBeforeDiscount: number; // الإجمالي قبل الخصم
  totalAfterDiscount: number;  // الإجمالي بعد الخصم
  createdAt: string;         // تاريخ ووقت الإنشاء
}
