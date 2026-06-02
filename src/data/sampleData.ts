/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, Invoice } from "../types";

export const initialProducts: Product[] = [
  {
    id: "prod-1",
    modelName: "بيجامة ستان تركي - كود 501",
    originalQuantity: 50,
    availableQuantity: 42,
    soldQuantity: 8,
    originalPrice: 250,
    sellingPrice: 349,
    createdAt: "2026-05-15T10:00:00Z"
  },
  {
    id: "prod-2",
    modelName: "فستان سواريه لافندر - كود 202",
    originalQuantity: 15,
    availableQuantity: 12,
    soldQuantity: 3,
    originalPrice: 600,
    sellingPrice: 899,
    createdAt: "2026-05-18T14:30:00Z"
  },
  {
    id: "prod-3",
    modelName: "طقم كاجوال حرير - كود 103",
    originalQuantity: 40,
    availableQuantity: 34,
    soldQuantity: 6,
    originalPrice: 180,
    sellingPrice: 299,
    createdAt: "2026-05-20T11:15:00Z"
  },
  {
    id: "prod-4",
    modelName: "عباية استقبال خليجي - كود 340",
    originalQuantity: 25,
    availableQuantity: 21,
    soldQuantity: 4,
    originalPrice: 400,
    sellingPrice: 549,
    createdAt: "2026-05-22T09:00:00Z"
  },
  {
    id: "prod-5",
    modelName: "برفان جيرلز سيكريت - كود 07",
    originalQuantity: 80,
    availableQuantity: 60,
    soldQuantity: 20,
    originalPrice: 120,
    sellingPrice: 199,
    createdAt: "2026-05-25T16:45:00Z"
  }
];

export const initialInvoices: Invoice[] = [
  {
    id: "inv-1",
    invoiceNumber: "GS-1001",
    customerName: "فاطمة أحمد علي",
    customerAddress: "الدقي، الجيزة",
    customerPhone: "01012345678",
    createdAt: "2026-05-28T12:00:00Z",
    items: [
      {
        id: "item-1-1",
        productId: "prod-1",
        modelName: "بيجامة ستان تركي - كود 501",
        quantity: 2,
        price: 349,
        costPrice: 250,
        totalPrice: 698
      },
      {
        id: "item-1-2",
        productId: "prod-5",
        modelName: "برفان جيرلز سيكريت - كود 07",
        quantity: 1,
        price: 199,
        costPrice: 120,
        totalPrice: 199
      }
    ],
    discount: 50,
    totalBeforeDiscount: 897,
    totalAfterDiscount: 847
  },
  {
    id: "inv-2",
    invoiceNumber: "GS-1002",
    customerName: "سارة محمود عبدالله",
    customerAddress: "مصر الجديدة، القاهرة",
    customerPhone: "01123456789",
    createdAt: "2026-05-30T15:30:00Z",
    items: [
      {
        id: "item-2-1",
        productId: "prod-2",
        modelName: "فستان سواريه لافندر - كود 202",
        quantity: 1,
        price: 899,
        costPrice: 600,
        totalPrice: 899
      }
    ],
    discount: 0,
    totalBeforeDiscount: 899,
    totalAfterDiscount: 899
  }
];
