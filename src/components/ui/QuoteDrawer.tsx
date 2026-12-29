"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  MATERIALS,
  formatPrice,
  resolveSwatch,
  type CurrencyCode,
  type ZoneId,
} from "@/data/furniture";
import type { ZoneSelections } from "@/components/three/useAnimatedMaterial";

export interface CartItem {
  uid: string;
  pieceId: string;
  pieceName: string;
  dimensions: string;
  price: number;
  selections: ZoneSelections;
}

interface QuoteDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  currency: CurrencyCode;
  onRemove: (uid: string) => void;
  onClear: () => void;
}

export function QuoteDrawer({
  open,
  onClose,
  items,
  currency,
  onRemove,
  onClear,
}: QuoteDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [customerNote, setCustomerNote] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const total = items.reduce((sum, item) => sum + item.price, 0);

  const quoteSummaryText = useMemo(() => {
    const lines = [
      "Forma & Co. (Concept Project) — Furniture Quote Inquiry",
      "----------------------------------------",
      ...items.map((item, idx) => {
        const specs = (Object.keys(item.selections) as ZoneId[])
          .map((z) => {
            const sel = item.selections[z];
            if (!sel) return null;
            const mat = MATERIALS[sel.material];
            const sw = resolveSwatch(sel.material, sel.swatchId);
            return `${mat.name} (${sw.name})`;
          })
          .filter(Boolean)
          .join(", ");
        return `${idx + 1}. ${item.pieceName} — ${item.dimensions} — ${formatPrice(item.price, currency)}\n   Finishes: ${specs}`;
      }),
      "----------------------------------------",
      `Estimated Total: ${formatPrice(total, currency)}`,
    ];

    if (customerNote.trim()) {
      lines.push(`Customer Note / Contact: ${customerNote.trim()}`);
    }

    return lines.join("\n");
  }, [items, total, currency, customerNote]);

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(quoteSummaryText)}`;
  const mailtoUrl = `mailto:studio@formaandco.example?subject=${encodeURIComponent(
    "Furniture Quote Request — Forma & Co."
  )}&body=${encodeURIComponent(quoteSummaryText)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(quoteSummaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="quote-dialog-title"
      className="m-auto w-full max-w-lg rounded-2xl border border-stone-300/80 bg-[#FAF8F4] p-0 text-stone-900 shadow-2xl backdrop:bg-stone-950/35 backdrop:backdrop-blur-xs"
    >
      <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
        <div>
          <h1 id="quote-dialog-title" className="text-lg font-medium tracking-tight">
            Quote Inquiry
          </h1>
          <p className="text-xs text-stone-600">
            {items.length} configured {items.length === 1 ? "piece" : "pieces"} · Concept Project Demo
          </p>
        </div>
        <div className="flex items-center gap-2">
          {items.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="rounded-full px-2.5 py-1 text-xs text-stone-500 transition hover:bg-stone-200/70 hover:text-stone-900"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quote drawer"
            className="rounded-full border border-stone-300 px-3 py-1 text-xs font-medium text-stone-700 transition hover:bg-stone-200/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
          >
            Close
          </button>
        </div>
      </div>

      <div className="max-h-[48vh] overflow-y-auto px-6 py-4">
        {items.length === 0 ? (
          <p className="py-10 text-center text-sm text-stone-600">
            Your quote list is empty. Customize a piece and click Add to Quote.
          </p>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li
                key={item.uid}
                className="flex items-start justify-between gap-4 rounded-xl border border-stone-200 bg-white/80 p-3.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-medium text-stone-900">
                      {item.pieceName}
                    </span>
                    <span className="shrink-0 text-sm font-medium tabular-nums text-stone-900">
                      {formatPrice(item.price, currency)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-stone-500">{item.dimensions}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(Object.keys(item.selections) as ZoneId[]).map((zone) => {
                      const sel = item.selections[zone];
                      if (!sel) return null;
                      const swatch = resolveSwatch(sel.material, sel.swatchId);
                      const mat = MATERIALS[sel.material];
                      return (
                        <span
                          key={zone}
                          className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-2 py-0.5 text-[11px] text-stone-700"
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full border border-stone-400/40"
                            style={{
                              backgroundColor: swatch.hex,
                              forcedColorAdjust: "none",
                            }}
                          />
                          {mat.name} · {swatch.name}
                        </span>
                      );
                    })}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(item.uid)}
                  className="shrink-0 rounded-md px-2 py-1 text-xs text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {items.length > 0 && (
        <div className="border-t border-stone-200 px-6 py-4">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="text-stone-600">Estimated Total</span>
            <span className="text-base font-semibold tabular-nums text-stone-950">
              {formatPrice(total, currency)}
            </span>
          </div>

          <label htmlFor="quote-note" className="sr-only">
            Your name, city, or phone number (optional)
          </label>
          <input
            id="quote-note"
            type="text"
            value={customerNote}
            onChange={(e) => setCustomerNote(e.target.value)}
            placeholder="Your name / city / phone (optional)"
            className="mb-3 w-full rounded-full border border-stone-300 bg-white px-4 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-900"
          />

          <div className="grid grid-cols-2 gap-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center rounded-full bg-emerald-800 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900"
            >
              Send via WhatsApp
            </a>
            <a
              href={mailtoUrl}
              className="flex items-center justify-center rounded-full bg-stone-900 px-4 py-2.5 text-xs font-semibold text-stone-50 transition hover:bg-stone-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
            >
              Send via Email
            </a>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="mt-2 w-full rounded-full border border-stone-300 py-1.5 text-[11px] font-medium text-stone-700 transition hover:bg-stone-200/60"
          >
            {copied ? "Specification Copied ✓" : "Copy Specification Summary"}
          </button>
        </div>
      )}
    </dialog>
  );
}
