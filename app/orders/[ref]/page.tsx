import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { dueDate, flag, label } from "@/lib/rules";
import Actions from "./Actions";

export const dynamic = "force-dynamic";

export default async function Detail({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const order = await db.order.findUnique({
    where: { reference: ref },
    include: { events: { orderBy: { id: "desc" } } },
  });
  if (!order) notFound();

  return (
    <main>
      <h1>{order.reference}: {order.customerName}</h1>
      <p>{label(order.service)}, {label(order.stage)}, due {dueDate(order)} {flag(order)}</p>
      {order.onHold && <p>On hold: {order.holdReason}</p>}
      {order.stage !== "DELIVERED" && <Actions reference={ref} stage={order.stage} onHold={order.onHold} />}
      <h2>History</h2>
      <ul>
        {order.events.map((e) => (
          <li key={e.id}>{e.at.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}: {e.change}, by {e.who}</li>
        ))}
      </ul>
    </main>
  );
}
