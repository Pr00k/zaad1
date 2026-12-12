import { localDateStr } from "./reminders";

interface HistoryTransaction { date: string; type: string; amount: number }

/** Reconstruct available vault balances from today's actual balance, in hundredths. */
export function balanceHistory(txs: HistoryTransaction[], balance: number, now = new Date()) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
    day.setDate(day.getDate() - (6 - i));
    return day;
  });
  const changes = new Map<string, number>();
  for (const tx of txs) {
    const cents = Math.round(tx.amount * 100);
    const net = tx.type === "income" ? cents : tx.type === "expense" || tx.type === "goal" ? -cents : 0;
    changes.set(tx.date, (changes.get(tx.date) ?? 0) + net);
  }
  let closing = Math.round(balance * 100);
  return days.reverse().map(day => {
    const date = localDateStr(day);
    const point = { date, day, v: closing / 100 };
    closing -= changes.get(date) ?? 0;
    return point;
  }).reverse();
}