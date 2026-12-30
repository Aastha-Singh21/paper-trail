import { PrismaClient } from "@prisma/client";
import orders from "../data/orders.json";

const db = new PrismaClient();

async function main() {
  // Only load into an empty database, so restarts do not erase changes.
  if ((await db.order.count()) > 0) return;

  for (const { heldFrom, stage, email, ...rest } of orders) {
    const onHold = stage === "ON_HOLD";
    await db.order.create({
      data: {
        ...rest,
        email: email.trim().toLowerCase(),
        stage: onHold ? heldFrom! : stage,
        onHold,
        holdReason: onHold ? rest.holdReason ?? "Reason not recorded" : null,
        events: { create: { change: "Imported from spreadsheet", who: "System" } },
      },
    });
  }
}

main().finally(() => db.$disconnect());
