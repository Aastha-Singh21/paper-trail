import { TODAY } from "./config";

export const STAGES = ["RECEIVED", "DOCS_CHECKED", "SUBMITTED", "ISSUED", "DELIVERED"];
export const TARGET: Record<string, number> = { POLICE_CERT: 10, APOSTILLE: 7, FINGERPRINT: 3 };

export type Order = {
  reference: string; service: string; receivedOn: string; stage: string;
  onHold: boolean; neededBy: string | null;
};
export type Action = "next" | "hold" | "resume";

export function addWorkingDays(start: string, days: number) {
  const date = new Date(start + "T00:00:00Z");
  while (days > 0) {
    date.setUTCDate(date.getUTCDate() + 1);
    const day = date.getUTCDay();
    if (day !== 0 && day !== 6) days--;
  }
  return date.toISOString().slice(0, 10);
}

export const dueDate = (o: Order) => addWorkingDays(o.receivedOn, TARGET[o.service]);

export function flag(o: Order, today = TODAY) {
  if (o.stage === "DELIVERED") return "";
  const due = dueDate(o);
  if (due < today) return "Late";
  return due <= addWorkingDays(today, 2) ? "At risk" : "";
}

export function applyAction(o: Order, action: Action, reason = "") {
  if (o.stage === "DELIVERED") throw new Error("Delivered orders cannot change");
  if (action === "next") {
    if (o.onHold) throw new Error("Take the order off hold first");
    const stage = STAGES[STAGES.indexOf(o.stage) + 1];
    return { stage, onHold: false, holdReason: null };
  }
  if (action === "hold") {
    if (o.onHold) throw new Error("Order is already on hold");
    if (!reason.trim()) throw new Error("A reason is required");
    return { stage: o.stage, onHold: true, holdReason: reason.trim() };
  }
  if (action === "resume") {
    if (!o.onHold) throw new Error("Order is not on hold");
    return { stage: o.stage, onHold: false, holdReason: null };
  }
  throw new Error("Unknown action");
}

// Part 2: orders we can still save, then late ones, then the rest.
export function pickTen<T extends Order>(orders: T[], today = TODAY) {
  return orders
    .filter((o) => o.stage !== "DELIVERED")
    .map((order) => {
      const due = dueDate(order);
      const date = order.neededBy && order.neededBy < due ? order.neededBy : due;
      const status = flag(order, today);
      let group = 3;
      let why = `Next date is ${date}`;
      if (status === "Late") {
        group = 2;
        why = order.stage === "ISSUED" ? "Late, only delivery left" : `Late since ${due}`;
      } else if (status === "At risk" || date < due) {
        group = 1;
        why = date < due ? `Customer needs it ${date}, before our due date` : `Due ${due}`;
      }
      // Within the late group, issued orders go first.
      const first = group === 2 && order.stage === "ISSUED" ? 0 : 1;
      return { order, why, key: `${group}|${first}|${date}|${order.reference}` };
    })
    .sort((a, b) => a.key.localeCompare(b.key))
    .slice(0, 10);
}

export const label = (s: string) => (s[0] + s.slice(1).toLowerCase()).replace(/_/g, " ");
