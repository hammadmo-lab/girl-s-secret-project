/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

export const FACEBOOK_PAGE_URL =
  "https://www.facebook.com/profile.php?id=100083367721385";

export default function InvoiceFacebookQr() {
  return (
    <a
      href={FACEBOOK_PAGE_URL}
      target="_blank"
      rel="noreferrer"
      className="inline-flex flex-col items-center gap-1.5 text-black no-underline"
      aria-label="فتح صفحة فيسبوك Girl's Secret"
    >
      <img
        src="/facebook-qr.png"
        alt="Facebook QR code"
        className="h-24 w-24 object-contain"
        draggable={false}
      />
      <span className="text-[10px] font-bold">QR صفحة الفيسبوك</span>
    </a>
  );
}
