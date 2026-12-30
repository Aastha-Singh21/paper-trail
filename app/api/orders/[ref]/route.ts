import { db } from "@/lib/db";
import { applyAction, label } from "@/lib/rules";

const fail = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(req: Request, { params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const body = await req.json().catch(() => null);
  const who = String(body?.who ?? "").trim();
  if (!who) return fail("Enter your name");

  const order = await db.order.findUnique({ where: { reference: ref } });
  if (!order) return fail("Order not found", 404);
  // Stops a double click or an old tab from moving the order twice.
  if (body.stage !== order.stage || body.onHold !== order.onHold)
    return fail("This order changed. Refresh and try again", 409);

  let update;
  try {
    update = applyAction(order, body.action, String(body.reason ?? ""));
  } catch (e) {
    return fail((e as Error).message);
  }

  const change =
    body.action === "next" ? `Moved from ${label(order.stage)} to ${label(update.stage)}`
    : body.action === "hold" ? `Put on hold: ${update.holdReason}`
    : "Taken off hold";

  const saved = await db.$transaction(async (tx) => {
    const { count } = await tx.order.updateMany({
      where: { reference: ref, stage: order.stage, onHold: order.onHold },
      data: { ...update, stageSince: new Date().toISOString().slice(0, 10) },
    });
    if (count) await tx.orderEvent.create({ data: { reference: ref, change, who } });
    return count;
  });
  return saved ? Response.json({ ok: true }) : fail("This order changed. Refresh and try again", 409);
}
