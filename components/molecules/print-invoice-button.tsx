"use client";

import { ButtonApp } from "@/components/atoms/button-app";

export function PrintInvoiceButton() {
  return (
    <ButtonApp type="button" size="sm" onClick={() => window.print()}>
      Cetak / simpan PDF
    </ButtonApp>
  );
}
