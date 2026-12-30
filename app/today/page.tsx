import { db } from "@/lib/db";
import { pickTen } from "@/lib/rules";

export const dynamic = "force-dynamic";

export default async function Today() {
  const picks = pickTen(await db.order.findMany());
  return (
    <main>
      <h1>Today’s 10</h1>
      <ol>
        {picks.map(({ order, why }) => (
          <li key={order.reference}>
            <a href={`/orders/${order.reference}`}>{order.reference}</a> {order.customerName}: {why}
            {order.onHold && ` (on hold: ${order.holdReason})`}
          </li>
        ))}
      </ol>
    </main>
  );
}
