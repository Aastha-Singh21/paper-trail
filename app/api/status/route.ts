import { db } from "@/lib/db";
import { dueDate, flag } from "@/lib/rules";

const WORDS: Record<string, string> = {
  RECEIVED: "We have received your order",
  DOCS_CHECKED: "We have checked your documents",
  SUBMITTED: "Your application has been submitted",
  ISSUED: "Your document has been issued and is waiting for delivery",
  DELIVERED: "Your document has been delivered",
};

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const reference = String(body?.reference ?? "").trim().toUpperCase();
  const email = String(body?.email ?? "").trim().toLowerCase();
  const order = await db.order.findUnique({ where: { reference } });

  // Same message either way, so nobody can test which references exist.
  if (!order || order.email !== email)
    return Response.json({ error: "No order matches that reference and email" }, { status: 404 });

  const message = order.onHold ? "Your order is paused. Our team may contact you" : WORDS[order.stage];
  const date =
    order.stage === "DELIVERED" || order.onHold ? ""
    : flag(order) === "Late" ? "It is taking longer than expected."
    : `Expected by ${dueDate(order)}.`;
  return Response.json({ message, date });
}
