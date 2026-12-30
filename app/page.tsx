import { db } from "@/lib/db";
import { STAGES, dueDate, flag, label } from "@/lib/rules";
import { TODAY } from "@/lib/config";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ stage?: string; flag?: string }> };

export default async function Orders({ searchParams }: Props) {
  const filter = await searchParams;
  const orders = (await db.order.findMany({ orderBy: { reference: "asc" } })).filter(
    (o) =>
      (!filter.stage || (filter.stage === "ON_HOLD" ? o.onHold : o.stage === filter.stage && !o.onHold)) &&
      (!filter.flag || flag(o) === filter.flag),
  );

  return (
    <main>
      <h1>Orders on {TODAY}</h1>
      <form>
        <select name="stage" defaultValue={filter.stage}>
          <option value="">All stages</option>
          {[...STAGES, "ON_HOLD"].map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
        <select name="flag" defaultValue={filter.flag}>
          <option value="">Any status</option>
          <option>Late</option>
          <option>At risk</option>
        </select>
        <button>Filter</button>
      </form>
      <div className="scroll">
        <table>
          <thead><tr><th>Order</th><th>Customer</th><th>Stage</th><th>Due</th><th>Needed by</th><th>Status</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.reference}>
                <td><a href={`/orders/${o.reference}`}>{o.reference}</a></td>
                <td>{o.customerName}</td>
                <td>{label(o.stage)}{o.onHold && " (on hold)"}</td>
                <td>{dueDate(o)}</td>
                <td>{o.neededBy ?? "-"}</td>
                <td className={flag(o).split(" ")[0]}>{flag(o)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {orders.length === 0 && <p>No orders match. Change the filters.</p>}
    </main>
  );
}
