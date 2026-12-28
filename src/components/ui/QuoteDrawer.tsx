"use client";

import { useEffect, useRef, useState } from "react";
import { MATERIALS, resolveSwatch, type ZoneId } from "@/data/furniture";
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
  onRemove: (uid: string) => void;
  onClear: () => void;
}

export function QuoteDrawer({
  open,
  onClose,
  items,
  onRemove,
  onClear,
}: QuoteDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [submitted, setSubmitted] = useState(false);
  const [email, setEmail] = useState("");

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      onClear();
      setSubmitted(false);
      setEmail("");
      onClose();
    }, 1600);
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
            Studio Quote &amp; Cart
          </h1>
          <p className="text-xs text-stone-600">
            {items.length} configured {items.length === 1 ? "piece" : "pieces"}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quote drawer"
          className="rounded-full border border-stone-300 px-3 py-1 text-xs font-medium text-stone-700 transition hover:bg-stone-200/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
        >
          Close
        </button>
      </div>

      <div className="max-h-[55vh] overflow-y-auto px-6 py-4">
        {submitted ? (
          <div className="rounded-xl border border-emerald-800/20 bg-emerald-50/80 p-5 text-center">
            <p className="text-sm font-medium text-emerald-950">
              Quote request received
            </p>
            <p className="mt-1 text-xs text-emerald-800">
              Our studio team will send your specification sheet shortly.
            </p>
          </div>
        ) : items.length === 0 ? (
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
                      ${item.price.toLocaleString()}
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

      {items.length > 0 && !submitted && (
        <form onSubmit={handleSubmit} className="border-t border-stone-200 px-6 py-4">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="text-stone-600">Estimated Total</span>
            <span className="text-base font-semibold tabular-nums text-stone-950">
              ${total.toLocaleString()}
            </span>
          </div>
          <div className="flex gap-2">
            <label htmlFor="quote-email" className="sr-only">
              Email for quote
            </label>
            <input
              id="quote-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="studio@yourcompany.com"
              className="min-w-0 flex-1 rounded-full border border-stone-300 bg-white px-4 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-900"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-stone-900 px-5 py-2 text-sm font-medium text-stone-50 transition hover:bg-stone-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
            >
              Request Quote
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
