"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, LogOut } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser-client";
import { getActiveUserId } from "@/lib/supabase/active-user";
import { clearSyncedLocalData } from "@/lib/db/dexie-db";
import { emitOfflineSyncChange, getSyncCounts } from "@/lib/offline-sync";
import { InstallGuidance } from "@/components/pwa/install-guidance";
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from "@/hooks/use-categories";
import {
  usePaymentMethods,
  useCreatePaymentMethod,
  useUpdatePaymentMethod,
  useDeletePaymentMethod,
} from "@/hooks/use-payment-methods";
import { cn } from "@/lib/cn";
import { iconMap } from "@/lib/icon-map";
import type { Category, PaymentMethod, TransactionKind } from "@/types/transaction";

type Tab = "categories" | "payment-methods";

export function SettingsScreen() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("categories");

  async function handleSignOut() {
    const counts = await getSyncCounts();
    const unsynced = counts.pending + counts.syncing + counts.failed;
    if (
      unsynced > 0 &&
      !confirm(
        `You have ${unsynced} unsynchronized transaction(s) saved offline. Sign out anyway?`,
      )
    ) {
      return;
    }
    const userId = await getActiveUserId();
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    await clearSyncedLocalData(userId);
    emitOfflineSyncChange();
    queryClient.clear();
    window.location.replace("/login");
  }

  return (
    <div className="flex flex-col gap-4 pt-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-ink">Settings</h1>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex items-center gap-1.5 rounded-chip bg-surface px-3 py-1.5 text-xs font-semibold text-ink-soft hover:bg-ink hover:text-white transition-colors"
        >
          <LogOut className="size-3.5" /> Sign Out
        </button>
      </div>
      <div role="tablist" className="flex gap-2">
        {(["categories", "payment-methods"] as Tab[]).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cn(
              "rounded-chip px-4 py-2 text-sm font-semibold transition-colors",
              tab === t ? "bg-ink text-white" : "bg-surface text-ink-soft",
            )}
          >
            {t === "categories" ? "Categories" : "Payment Methods"}
          </button>
        ))}
      </div>
      {tab === "categories" ? <CategoriesTab /> : <PaymentMethodsTab />}
      <InstallGuidance />
    </div>
  );
}

// ─── Categories Tab ───────────────────────────────────────────────────────────

function CategoriesTab() {
  const { data: categories = [], isLoading } = useCategories();
  const createCat = useCreateCategory();
  const updateCat = useUpdateCategory();
  const deleteCat = useDeleteCategory();
  const [editing, setEditing] = useState<Category | null>(null);
  const [creating, setCreating] = useState(false);

  const expense = categories.filter((c) => c.kind === "expense");
  const income = categories.filter((c) => c.kind === "income");

  if (isLoading) return <p className="py-8 text-center text-sm text-ink-soft">Loading…</p>;

  return (
    <>
      {[{ label: "Expense", items: expense }, { label: "Income", items: income }].map(
        ({ label, items }) => (
          <section key={label}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">
              {label}
            </p>
            <ul className="flex flex-col gap-2">
              {items.map((cat) => {
                const Icon = iconMap[cat.icon] ?? iconMap["shapes"];
                return (
                  <li
                    key={cat.id}
                    className="flex items-center gap-3 rounded-card bg-surface px-4 py-3"
                  >
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-full",
                        cat.color,
                      )}
                    >
                      <Icon className="size-5" />
                    </span>
                    <span className="flex-1 text-sm font-medium text-ink">{cat.name}</span>
                    <button
                      type="button"
                      aria-label="Edit"
                      onClick={() => setEditing(cat)}
                      className="flex size-8 items-center justify-center rounded-full text-ink-soft hover:bg-white active:scale-90"
                    >
                      <Pencil className="size-4" />
                    </button>
                    {!cat.isDefault && (
                      <button
                        type="button"
                        aria-label="Delete"
                        onClick={async () => {
                          if (!confirm("Delete this category?")) return;
                          await deleteCat.mutateAsync(cat.id);
                        }}
                        className="flex size-8 items-center justify-center rounded-full text-ink-soft hover:text-red-500 active:scale-90"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ),
      )}

      <button
        type="button"
        onClick={() => setCreating(true)}
        className="flex items-center gap-2 rounded-chip bg-surface px-4 py-3 text-sm font-semibold text-ink-soft hover:bg-ink hover:text-white transition-colors"
      >
        <Plus className="size-4" /> Add category
      </button>

      {editing && (
        <CategoryFormModal
          initial={editing}
          onSave={async (data) => {
            await updateCat.mutateAsync({ id: editing.id, input: data });
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
        />
      )}
      {creating && (
        <CategoryFormModal
          onSave={async (data) => {
            await createCat.mutateAsync(data);
            setCreating(false);
          }}
          onClose={() => setCreating(false)}
        />
      )}
    </>
  );
}

type CatFormData = { name: string; kind: TransactionKind; icon: string; color: string; sortOrder: number };

function CategoryFormModal({
  initial,
  onSave,
  onClose,
}: {
  initial?: Category;
  onSave: (data: CatFormData) => Promise<void>;
  onClose: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [kind, setKind] = useState<TransactionKind>(initial?.kind ?? "expense");
  const [icon, setIcon] = useState(initial?.icon ?? "shapes");
  const [color, setColor] = useState(initial?.color ?? "bg-pastel-stone");
  const [saving, setSaving] = useState(false);

  const COLORS = [
    "bg-pastel-peach", "bg-pastel-sand", "bg-pastel-mint", "bg-pastel-sky",
    "bg-pastel-rose", "bg-pastel-lavender", "bg-pastel-butter", "bg-pastel-sage",
    "bg-pastel-stone",
  ];
  const ICONS = Object.keys(iconMap);

  async function handleSave() {
    if (!name.trim()) return;
    setSaving(true);
    try { await onSave({ name: name.trim(), kind, icon, color, sortOrder: initial?.sortOrder ?? 0 }); }
    finally { setSaving(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-app rounded-t-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">{initial ? "Edit Category" : "New Category"}</h2>
          <button type="button" aria-label="Close" onClick={onClose}
            className="flex size-8 items-center justify-center rounded-full bg-surface">
            ✕
          </button>
        </div>
        <div className="flex flex-col gap-4">
          <input type="text" value={name} onChange={(e) => setName(e.target.value)}
            placeholder="Category name" maxLength={50}
            className="h-11 w-full rounded-chip bg-surface px-4 text-sm outline-none focus:ring-2 focus:ring-ink" />
          <div className="flex gap-2">
            {(["expense", "income"] as TransactionKind[]).map((k) => (
              <button key={k} type="button" onClick={() => setKind(k)}
                className={cn("flex-1 rounded-chip py-2 text-sm font-semibold",
                  kind === k ? "bg-ink text-white" : "bg-surface text-ink-soft")}>
                {k.charAt(0).toUpperCase() + k.slice(1)}
              </button>
            ))}
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold text-ink-soft">Color</p>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((c) => (
                <button key={c} type="button" onClick={() => setColor(c)}
                  className={cn("size-8 rounded-full", c, color === c && "ring-2 ring-ink ring-offset-2")} />
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold text-ink-soft">Icon</p>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {ICONS.map((ic) => {
                const Icon = iconMap[ic];
                return (
                  <button key={ic} type="button" onClick={() => setIcon(ic)}
                    className={cn("flex size-10 shrink-0 items-center justify-center rounded-full",
                      color, icon === ic && "ring-2 ring-ink ring-offset-2")}>
                    <Icon className="size-5" />
                  </button>
                );
              })}
            </div>
          </div>
          <button type="button" disabled={!name.trim() || saving} onClick={handleSave}
            className="mt-1 h-12 w-full rounded-chip bg-ink text-sm font-semibold text-white disabled:opacity-40">
            {saving ? "Saving…" : initial ? "Save changes" : "Create category"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Payment Methods Tab ──────────────────────────────────────────────────────

function PaymentMethodsTab() {
  const { data: methods = [], isLoading } = usePaymentMethods();
  const createPM = useCreatePaymentMethod();
  const updatePM = useUpdatePaymentMethod();
  const deletePM = useDeletePaymentMethod();
  const [editing, setEditing] = useState<PaymentMethod | null>(null);
  const [creating, setCreating] = useState(false);

  if (isLoading) return <p className="py-8 text-center text-sm text-ink-soft">Loading…</p>;

  return (
    <>
      <ul className="flex flex-col gap-2">
        {methods.map((pm) => {
          const Icon = iconMap[pm.icon] ?? iconMap["wallet"];
          return (
            <li key={pm.id} className="flex items-center gap-3 rounded-card bg-surface px-4 py-3">
              <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", pm.color)}>
                <Icon className="size-5" />
              </span>
              <span className="flex-1 text-sm font-medium text-ink">{pm.name}</span>
              <button type="button" aria-label="Edit" onClick={() => setEditing(pm)}
                className="flex size-8 items-center justify-center rounded-full text-ink-soft hover:bg-white active:scale-90">
                <Pencil className="size-4" />
              </button>
              {!pm.isDefault && (
                <button type="button" aria-label="Delete"
                  onClick={async () => { if (!confirm("Delete this payment method?")) return; await deletePM.mutateAsync(pm.id); }}
                  className="flex size-8 items-center justify-center rounded-full text-ink-soft hover:text-red-500 active:scale-90">
                  <Trash2 className="size-4" />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={() => setCreating(true)}
        className="flex items-center gap-2 rounded-chip bg-surface px-4 py-3 text-sm font-semibold text-ink-soft hover:bg-ink hover:text-white transition-colors">
        <Plus className="size-4" /> Add payment method
      </button>
      {editing && (
        <PaymentMethodFormModal initial={editing}
          onSave={async (data) => { await updatePM.mutateAsync({ id: editing.id, input: data }); setEditing(null); }}
          onClose={() => setEditing(null)} />
      )}
      {creating && (
        <PaymentMethodFormModal
          onSave={async (data) => { await createPM.mutateAsync(data); setCreating(false); }}
          onClose={() => setCreating(false)} />
      )}
    </>
  );
}

type PMFormData = { name: string; icon: string; color: string; sortOrder: number };

function PaymentMethodFormModal({
  initial, onSave, onClose,
}: { initial?: PaymentMethod; onSave: (d: PMFormData) => Promise<void>; onClose: () => void }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [icon, setIcon] = useState(initial?.icon ?? "wallet");
  const [color, setColor] = useState(initial?.color ?? "bg-pastel-sky");
  const [saving, setSaving] = useState(false);

  const COLORS = [
    "bg-pastel-peach", "bg-pastel-sand", "bg-pastel-mint", "bg-pastel-sky",
    "bg-pastel-rose", "bg-pastel-lavender", "bg-pastel-butter", "bg-pastel-sage",
    "bg-pastel-stone",
  ];
  const ICONS = ["wallet", "credit-card", "banknote", "building", "smartphone", "shapes"];

  async function handleSave() {
    if (!name.trim()) return;
    setSaving(true);
    try { await onSave({ name: name.trim(), icon, color, sortOrder: initial?.sortOrder ?? 0 }); }
    finally { setSaving(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-app rounded-t-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">{initial ? "Edit Payment Method" : "New Payment Method"}</h2>
          <button type="button" aria-label="Close" onClick={onClose}
            className="flex size-8 items-center justify-center rounded-full bg-surface">✕</button>
        </div>
        <div className="flex flex-col gap-4">
          <input type="text" value={name} onChange={(e) => setName(e.target.value)}
            placeholder="Payment method name" maxLength={50}
            className="h-11 w-full rounded-chip bg-surface px-4 text-sm outline-none focus:ring-2 focus:ring-ink" />
          <div>
            <p className="mb-2 text-xs font-semibold text-ink-soft">Color</p>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((c) => (
                <button key={c} type="button" onClick={() => setColor(c)}
                  className={cn("size-8 rounded-full", c, color === c && "ring-2 ring-ink ring-offset-2")} />
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold text-ink-soft">Icon</p>
            <div className="flex gap-2">
              {ICONS.map((ic) => {
                const Icon = iconMap[ic];
                return (
                  <button key={ic} type="button" onClick={() => setIcon(ic)}
                    className={cn("flex size-10 shrink-0 items-center justify-center rounded-full",
                      color, icon === ic && "ring-2 ring-ink ring-offset-2")}>
                    <Icon className="size-5" />
                  </button>
                );
              })}
            </div>
          </div>
          <button type="button" disabled={!name.trim() || saving} onClick={handleSave}
            className="mt-1 h-12 w-full rounded-chip bg-ink text-sm font-semibold text-white disabled:opacity-40">
            {saving ? "Saving…" : initial ? "Save changes" : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}
