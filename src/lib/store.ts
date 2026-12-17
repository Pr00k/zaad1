import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { computeNext, localDateStr, type Repeat, type Unit } from "./reminders";
import { allocateAmount } from "./allocation";
import { snapshotSchema } from "./sync-schema";
import { installmentPaymentAmount, installmentSchedule, nextInstallmentIndex, type Installment } from "./installments";
export type { Installment } from "./installments";

export type Currency = string;
export interface Vault { id: string; key?: string | undefined; name: string; pct: number; balance: number; color: string }
export interface Tx { id: string; type: "income" | "expense" | "goal"; amount: number; note: string; date: string; vaultId: string | null; createdAt: number; allocations?: { vaultId: string; amount: number }[] | undefined; installmentId?: string | undefined; installmentIndex?: number | undefined }
export interface Goal { id: string; name: string; target: number; saved: number; deadline: string; vaultId: string; createdAt: number; allocations?: { vaultId: string; amount: number }[] | undefined }
export interface Reminder {
  id: string; title: string; date: string; time: string; repeat: Repeat; intervalValue: number; intervalUnit: Unit;
  goalId: string | null; enabled: boolean; sound: string; snoozeMin: number; vibrate: boolean; nextAt: number | null; lastFired?: number | undefined;
}
export interface Settings { name: string; currency: Currency; lang: string }

const uid = () => crypto.randomUUID();
const r2 = (n: number) => Math.round(n * 100) / 100;

export const DEFAULT_VAULTS: Vault[] = [
  { id: "essential", key: "essential", name: "", pct: 50, balance: 0, color: "var(--chart-1)" },
  { id: "savings", key: "savings", name: "", pct: 15, balance: 0, color: "var(--chart-2)" },
  { id: "investment", key: "investment", name: "", pct: 10, balance: 0, color: "var(--chart-3)" },
  { id: "learning", key: "learning", name: "", pct: 10, balance: 0, color: "var(--chart-4)" },
  { id: "lifestyle", key: "lifestyle", name: "", pct: 10, balance: 0, color: "var(--chart-5)" },
  { id: "giving", key: "giving", name: "", pct: 5, balance: 0, color: "var(--chart-6)" },
  { id: "emergency", key: "emergency", name: "", pct: 0, balance: 0, color: "var(--chart-3)" },
];

export function addEmergencyVault(vaults: Vault[]): Vault[] {
  if (vaults.some((v) => v.id === "emergency" || v.key === "emergency")) return vaults;
  const emergency = DEFAULT_VAULTS.find((v) => v.id === "emergency");
  return emergency ? [...vaults, { ...emergency }] : vaults;
}

/** Apply defaults only to old versions; never resurrect intentional deletions. */
export function migrateFinancialState(persisted: unknown, version: number) {
  const state = persisted as Partial<State>;
  return version < 2 && Array.isArray(state.vaults)
    ? { ...state, vaults: addEmergencyVault(state.vaults) }
    : state;
}

type Result = { ok: true } | { ok: false; error: "insufficient" | "insufficientAll" | "invalidAmount" | "invalidInstallment" | "alreadyPaid" };

interface State {
  vaults: Vault[]; txs: Tx[]; goals: Goal[]; installments: Installment[]; reminders: Reminder[]; settings: Settings;
  saveInstallment(plan: Partial<Installment>): Result;
  deleteInstallment(id: string): void;
  payInstallment(id: string, index: number, date: string, vaultId?: string): Result;
  markInstallmentNotified(id: string, index: number): void;
  addIncome(amount: number, note: string, date: string, vaultId: string | null): Result;
  addExpense(amount: number, note: string, date: string, vaultId: string): Result;
  deleteTx(id: string): Tx | undefined;
  restoreTx(tx: Tx): void;
  saveVault(v: Partial<Vault> & { id?: string }): void;
  deleteVault(id: string): void;
  setPcts(p: Record<string, number>): void;
  saveGoal(g: Partial<Goal> & { id?: string }): void;
  deleteGoal(id: string): void;
  contribute(goalId: string, amount: number): Result;
  saveReminder(r: Partial<Reminder> & { id?: string }): void;
  deleteReminder(id: string): void;
  toggleReminder(id: string): void;
  markFired(id: string): void;
  snooze(id: string): void;
  setSettings(s: Partial<Settings>): void;
  importData(json: string): boolean;
  reset(): void;
}

export const initial = () => ({
  vaults: DEFAULT_VAULTS.map((v) => ({ ...v })), txs: [] as Tx[], goals: [] as Goal[], installments: [] as Installment[], reminders: [] as Reminder[],
  settings: { name: "", currency: "IQD", lang: "ar" } as Settings,
});

export const useZad = create<State>()(
  persist(
    (set, get) => ({
      ...initial(),
      addIncome(amount, note, date, vaultId) {
        if (!Number.isFinite(amount) || Math.round(amount * 100) <= 0) return { ok: false, error: "invalidAmount" };
        amount = r2(amount);
        set((s) => {
          const allocations = vaultId ? [{ vaultId, amount }] : allocateAmount(amount, s.vaults);
          const vaults = s.vaults.map((v) => ({ ...v, balance: r2(v.balance + (allocations.find((a) => a.vaultId === v.id)?.amount ?? 0)) }));
          return { vaults, txs: [{ id: uid(), type: "income", amount, note, date, vaultId, allocations, createdAt: Date.now() }, ...s.txs] };
        });
        return { ok: true };
      },
      addExpense(amount, note, date, vaultId) {
        if (!Number.isFinite(amount) || Math.round(amount * 100) <= 0) return { ok: false, error: "invalidAmount" };
        amount = r2(amount);
        if (vaultId === "all") {
          const allocations = allocateAmount(amount, get().vaults);
          if (!allocations.length || allocations.some((a) => (get().vaults.find((v) => v.id === a.vaultId)?.balance ?? 0) < a.amount)) return { ok: false, error: "insufficientAll" };
          set((s) => ({
            vaults: s.vaults.map((v) => ({ ...v, balance: r2(v.balance - (allocations.find((a) => a.vaultId === v.id)?.amount ?? 0)) })),
            txs: [{ id: uid(), type: "expense", amount, note, date, vaultId: null, allocations, createdAt: Date.now() }, ...s.txs],
          }));
          return { ok: true };
        }
        const v = get().vaults.find((x) => x.id === vaultId);
        if (!v || v.balance < amount) return { ok: false, error: "insufficient" };
        set((s) => ({
          vaults: s.vaults.map((x) => (x.id === vaultId ? { ...x, balance: r2(x.balance - amount) } : x)),
          txs: [{ id: uid(), type: "expense", amount, note, date, vaultId, createdAt: Date.now() }, ...s.txs],
        }));
        return { ok: true };
      },
      deleteTx(id) {
        const tx = get().txs.find((t) => t.id === id);
        if (!tx) return;
        set((s) => ({ txs: s.txs.filter((t) => t.id !== id), vaults: applyTx(s.vaults, tx, -1),
          installments: s.installments.map((p) => p.id === tx.installmentId ? { ...p, payments: p.payments.filter((payment) => payment.txId !== id), notified: p.notified.filter((index) => index !== tx.installmentIndex) } : p),
        }));
        return tx;
      },
      restoreTx(tx) {
        if (get().txs.some((t) => t.id === tx.id)) return;
        if (tx.installmentIndex !== undefined && get().installments.some((p) => p.id === tx.installmentId && p.payments.some((payment) => payment.index === tx.installmentIndex))) return;
        set((s) => ({ txs: [tx, ...s.txs].sort((a, b) => b.createdAt - a.createdAt), vaults: applyTx(s.vaults, tx, 1),
          installments: s.installments.map((p) => p.id === tx.installmentId && tx.installmentIndex !== undefined ? { ...p, payments: [...p.payments, { index: tx.installmentIndex, txId: tx.id, date: tx.date, amount: tx.amount }] } : p),
        }));
      },
      saveVault(v) {
        set((s): Partial<State> => {
          const id = v.id && s.vaults.some((x) => x.id === v.id) ? v.id : uid();
          const exists = id === v.id;
          let vaults: Vault[] = exists
            ? s.vaults.map((x): Vault => (x.id === id ? ({ ...x, ...v, ...(v.name ? { key: "" } : {}) } as Vault) : x))
            : [...s.vaults, { id, name: v.name ?? "", pct: 0, balance: 0, color: v.color ?? "var(--chart-2)" }];
          if (v.pct !== undefined) vaults = rebalancePcts(vaults, id, v.pct);
          return { vaults };
        });
      },
      deleteVault(id) {
        set((s) => {
          const victim = s.vaults.find((v) => v.id === id);
          const rest = s.vaults.filter((v) => v.id !== id);
          if (!victim || rest.length === 0) return s;
          const f = rest[0];
          if (!f) return s;
          rest[0] = { ...f, balance: r2(f.balance + victim.balance) };
          const remap = (allocations: { vaultId: string; amount: number }[]) => mergeAllocations(allocations.map((a) => a.vaultId === id ? { ...a, vaultId: f.id } : a));
          return { vaults: distributeTo100(rest),
            goals: s.goals.map((g) => ({ ...g, vaultId: g.vaultId === id ? f.id : g.vaultId, ...(g.allocations ? { allocations: remap(g.allocations) } : {}) })),
            installments: s.installments.map((p) => p.vaultId === id ? { ...p, vaultId: f.id } : p),
            txs: s.txs.map((tx) => ({ ...tx, vaultId: tx.vaultId === id ? f.id : tx.vaultId, ...(tx.allocations ? { allocations: remap(tx.allocations) } : {}) })),
          };
        });
      },
      setPcts(p) { set((s) => ({ vaults: s.vaults.map((v) => ({ ...v, pct: p[v.id] ?? v.pct })) })); },
      saveGoal(g) {
        set((s): Partial<State> => g.id
          ? { goals: s.goals.map((x) => (x.id === g.id ? { ...x, ...g } : x)) }
          : { goals: [...s.goals, { id: uid(), name: g.name ?? "", target: g.target ?? 0, saved: 0, deadline: g.deadline ?? "", vaultId: g.vaultId ?? s.vaults[0]?.id ?? "", createdAt: Date.now() }] });
      },
      deleteGoal(id) {
        set((s) => {
          const g = s.goals.find((x) => x.id === id);
          return {
            goals: s.goals.filter((x) => x.id !== id),
            vaults: g ? s.vaults.map((v) => ({ ...v, balance: r2(v.balance + (g.allocations ? g.allocations.find((a) => a.vaultId === v.id)?.amount ?? 0 : v.id === g.vaultId ? g.saved : 0)) })) : s.vaults,
            reminders: s.reminders.map((r) => (r.goalId === id ? { ...r, goalId: null } : r)),
          };
        });
      },
      contribute(goalId, amount) {
        if (!Number.isFinite(amount) || Math.round(amount * 100) <= 0) return { ok: false, error: "invalidAmount" };
        amount = r2(amount);
        const g = get().goals.find((x) => x.id === goalId);
        if (!g) return { ok: false, error: "insufficient" };
        const funding = fundingAllocations(get().vaults, g.vaultId, amount);
        if (!funding.ok) return funding;
        const allocations = funding.allocations;
        const previous = g.allocations ?? (g.saved > 0 ? [{ vaultId: g.vaultId, amount: g.saved }] : []);
        set((s) => ({
          goals: s.goals.map((x) => (x.id === goalId ? { ...x, saved: r2(x.saved + amount), allocations: mergeAllocations([...previous, ...allocations]) } : x)),
          vaults: deductAllocations(s.vaults, allocations),
          txs: [{ id: uid(), type: "goal", amount, note: g.name, date: localDateStr(), vaultId: g.vaultId === "all" ? null : g.vaultId, allocations, createdAt: Date.now() }, ...s.txs],
        }));
        return { ok: true };
      },
      saveInstallment(input) {
        const existing = get().installments.find((p) => p.id === input.id);
        const plan = { id: uid(), name: "", amount: 0, months: 1, firstMonth: localDateStr().slice(0, 7), dueDay: 1, reminderDays: 1, vaultId: "all", createdAt: Date.now(), ...existing, ...input, payments: existing?.payments ?? [], notified: existing?.notified ?? [] };
        if (plan.totalAmount !== undefined) {
          const schedule = installmentSchedule(plan.totalAmount, plan.downPayment ?? 0, plan.amount);
          if (!schedule) return { ok: false, error: "invalidInstallment" };
          plan.months = schedule.months;
          plan.totalAmount = r2(plan.totalAmount);
          plan.downPayment = r2(plan.downPayment ?? 0);
        }
        const parsed = snapshotSchema.shape.installments.unwrap().element.safeParse(plan);
        if (!parsed.success || !plan.name.trim() || r2(plan.amount) <= 0 || !Number.isFinite(plan.amount * plan.months) || (plan.vaultId !== "all" && !get().vaults.some((v) => v.id === plan.vaultId))) return { ok: false, error: "invalidInstallment" };
        if (existing?.payments.length && (plan.amount !== existing.amount || plan.months !== existing.months || plan.firstMonth !== existing.firstMonth || plan.dueDay !== existing.dueDay || plan.totalAmount !== existing.totalAmount || plan.downPayment !== existing.downPayment)) return { ok: false, error: "invalidInstallment" };
        const value = { ...parsed.data, name: plan.name.trim(), amount: r2(plan.amount), notified: existing && (existing.reminderDays !== plan.reminderDays || existing.firstMonth !== plan.firstMonth || existing.dueDay !== plan.dueDay) ? [] : plan.notified };
        set((s) => ({ installments: existing ? s.installments.map((p) => p.id === existing.id ? value : p) : [...s.installments, value] }));
        return { ok: true };
      },
      deleteInstallment(id) { set((s) => ({ installments: s.installments.filter((p) => p.id !== id) })); },
      payInstallment(id, index, date, sourceId) {
        const plan = get().installments.find((p) => p.id === id);
        if (!plan || nextInstallmentIndex(plan) !== index) return { ok: false, error: "alreadyPaid" };
        const source = sourceId ?? plan.vaultId;
        if (source !== "all" && !get().vaults.some((v) => v.id === source)) return { ok: false, error: "insufficient" };
        const amount = installmentPaymentAmount(plan, index);
        if (amount <= 0) return { ok: false, error: "invalidInstallment" };
        const funding = fundingAllocations(get().vaults, source, amount);
        if (!funding.ok) return funding;
        const tx: Tx = { id: uid(), type: "expense", amount, note: plan.name, date, vaultId: source === "all" ? null : source, allocations: funding.allocations, installmentId: id, installmentIndex: index, createdAt: Date.now() };
        set((s) => ({ vaults: deductAllocations(s.vaults, funding.allocations), txs: [tx, ...s.txs], installments: s.installments.map((p) => p.id === id ? { ...p, payments: [...p.payments, { index, txId: tx.id, date, amount }] } : p) }));
        return { ok: true };
      },
      markInstallmentNotified(id, index) { set((s) => ({ installments: s.installments.map((p) => p.id === id ? { ...p, notified: [...new Set([...p.notified, index])] } : p) })); },
      saveReminder(r) {
        set((s) => {
          const base: Reminder = r.id ? { ...s.reminders.find((x) => x.id === r.id)!, ...r } as Reminder : {
            id: uid(), title: "", date: localDateStr(), time: "09:00", repeat: "once", intervalValue: 1, intervalUnit: "hours",
            goalId: null, enabled: true, sound: "default", snoozeMin: 10, vibrate: true, nextAt: null, ...r,
          } as Reminder;
          base.nextAt = base.enabled ? computeNext(base) : null;
          return { reminders: r.id ? s.reminders.map((x) => (x.id === r.id ? base : x)) : [...s.reminders, base] };
        });
      },
      deleteReminder(id) { set((s) => ({ reminders: s.reminders.filter((r) => r.id !== id) })); },
      toggleReminder(id) {
        set((s) => ({ reminders: s.reminders.map((r) => r.id !== id ? r : { ...r, enabled: !r.enabled, nextAt: !r.enabled ? computeNext(r) : null }) }));
      },
      markFired(id) {
        set((s) => ({ reminders: s.reminders.map((r) => {
          if (r.id !== id) return r;
          const nextAt = computeNext(r, Date.now() + 1000);
          return { ...r, lastFired: Date.now(), nextAt, enabled: nextAt !== null && r.enabled };
        }) }));
      },
      snooze(id) {
        set((s) => ({ reminders: s.reminders.map((r) => (r.id === id ? { ...r, enabled: true, nextAt: Date.now() + r.snoozeMin * 60_000 } : r)) }));
      },
      setSettings(p) { set((s) => ({ settings: { ...s.settings, ...p } })); },
      importData(json) {
        try {
          const raw = JSON.parse(json);
          const d = snapshotSchema.parse({ ...raw, goals: raw.goals ?? [], reminders: raw.reminders ?? [], settings: { ...get().settings, ...raw.settings } });
          set(d);
          return true;
        } catch { return false; }
      },
      reset() { set({ ...initial(), settings: { ...initial().settings, lang: get().settings.lang } }); },
    }),
    {
      name: "zad-v4", storage: createJSONStorage(() => localStorage), skipHydration: true, version: 2,
      migrate: migrateFinancialState,
    },
  ),
);

function mergeAllocations(rows: { vaultId: string; amount: number }[]) {
  const totals = new Map<string, number>();
  for (const row of rows) totals.set(row.vaultId, r2((totals.get(row.vaultId) ?? 0) + row.amount));
  return Array.from(totals, ([vaultId, amount]) => ({ vaultId, amount }));
}
function deductAllocations(vaults: Vault[], allocations: { vaultId: string; amount: number }[]) {
  return vaults.map((v) => ({ ...v, balance: r2(v.balance - (allocations.find((a) => a.vaultId === v.id)?.amount ?? 0)) }));
}
function fundingAllocations(vaults: Vault[], vaultId: string, amount: number): { ok: true; allocations: { vaultId: string; amount: number }[] } | { ok: false; error: "insufficient" | "insufficientAll" } {
  const allocations = vaultId === "all" ? allocateAmount(amount, vaults) : [{ vaultId, amount }];
  if (!allocations.length || allocations.some((a) => (vaults.find((v) => v.id === a.vaultId)?.balance ?? 0) < a.amount)) return { ok: false, error: vaultId === "all" ? "insufficientAll" : "insufficient" };
  return { ok: true, allocations };
}

function applyTx(vaults: Vault[], tx: Tx, sign: 1 | -1): Vault[] {
  if (tx.type === "goal") return vaults; // goal deposits are reversed via goal deletion
  const dir = tx.type === "income" ? sign : -sign;
  if (tx.allocations) return vaults.map((v) => ({ ...v, balance: r2(v.balance + dir * (tx.allocations?.find((a) => a.vaultId === v.id)?.amount ?? 0)) }));
  if (tx.vaultId) return vaults.map((v) => (v.id === tx.vaultId ? { ...v, balance: r2(v.balance + dir * tx.amount) } : v));
  const total = vaults.reduce((a, v) => a + v.pct, 0) || 1;
  return vaults.map((v) => ({ ...v, balance: r2(v.balance + (dir * tx.amount * v.pct) / total) }));
}

const AR_SYM: Record<string, string> = { IQD: "د.ع", SAR: "ر.س", AED: "د.إ", KWD: "د.ك", QAR: "ر.ق", BHD: "د.ب", OMR: "ر.ع", JOD: "د.أ", EGP: "ج.م", LYD: "د.ل", TND: "د.ت", DZD: "د.ج", MAD: "د.م", SYP: "ل.س", LBP: "ل.ل", YER: "ر.ي", SDG: "ج.س" };
const FALLBACK = ["IQD","USD","EUR","SAR","AED","GBP","JPY","CNY","TRY","EGP","KWD","QAR","BHD","OMR","JOD","INR","PKR","IRR","RUB","CAD","AUD","CHF"];
export const CURRENCIES: string[] = (() => {
  try { const f = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf; if (f) return f("currency"); } catch { /* ignore */ }
  return FALLBACK;
})();
export function currencyName(code: string, lang: string) {
  try { return new Intl.DisplayNames([lang], { type: "currency" }).of(code) ?? code; } catch { return code; }
}
function curInfo(code: string, lang: string) {
  let dec = 2, sym = code;
  try {
    const nf = new Intl.NumberFormat(lang, { style: "currency", currency: code, currencyDisplay: "narrowSymbol" });
    dec = nf.resolvedOptions().maximumFractionDigits ?? 2;
    sym = nf.formatToParts(0).find((p) => p.type === "currency")?.value ?? code;
  } catch { /* ignore */ }
  if (code === "IQD") dec = 0;
  if (lang === "ar" && AR_SYM[code]) sym = AR_SYM[code];
  return { sym, dec };
}

export function useMoney() {
  const { currency, lang } = useZad((s) => s.settings);
  const c = curInfo(currency, lang);
  const loc = lang === "ar" ? "ar-IQ" : lang;
  return (n: number) => { let s: string; try { s = new Intl.NumberFormat(loc, { maximumFractionDigits: c.dec, minimumFractionDigits: 0 }).format(n); } catch { s = String(n); } return `${s} ${c.sym}`; };
}

/** Scale all vault percentages proportionally so they sum to exactly 100. */
export function distributeTo100(vaults: Vault[]): Vault[] {
  if (vaults.length === 0) return vaults;
  const total = vaults.reduce((a, v) => a + Math.max(0, v.pct), 0);
  const raw = vaults.map((v) => (total > 0 ? (Math.max(0, v.pct) / total) * 100 : 100 / vaults.length));
  const out = raw.map(Math.floor);
  let diff = 100 - out.reduce((a, n) => a + n, 0);
  const order = raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0]);
  for (let k = 0; diff > 0; k = (k + 1) % order.length, diff--) out[order[k]![1]]! += 1;
  return vaults.map((v, i) => ({ ...v, pct: out[i]! }));
}

/** Set one vault's percentage and spread the remainder proportionally across the others. */
export function rebalancePcts(vaults: Vault[], fixedId: string, pct: number): Vault[] {
  const p = Math.min(100, Math.max(0, Math.round(pct || 0)));
  const others = vaults.filter((v) => v.id !== fixedId);
  if (others.length === 0) return vaults.map((v) => ({ ...v, pct: 100 }));
  const scaled = distributeTo100(others).map((v) => ({ ...v, pct: (v.pct * (100 - p)) / 100 }));
  const ints = scaled.map((v) => Math.floor(v.pct));
  let diff = 100 - p - ints.reduce((a, n) => a + n, 0);
  const order = scaled.map((v, i) => [v.pct - Math.floor(v.pct), i] as const).sort((a, b) => b[0] - a[0]);
  for (let k = 0; diff > 0; k = (k + 1) % order.length, diff--) ints[order[k]![1]]! += 1;
  const map = new Map(others.map((v, i) => [v.id, ints[i]!]));
  return vaults.map((v) => ({ ...v, pct: v.id === fixedId ? p : map.get(v.id)! }));
}
