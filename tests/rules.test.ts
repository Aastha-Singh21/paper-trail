import { expect, test } from "vitest";
import { addWorkingDays, applyAction, flag, pickTen, type Order } from "../lib/rules";

const order: Order = {
  reference: "T1", service: "FINGERPRINT", receivedOn: "2027-01-08",
  stage: "RECEIVED", onHold: false, neededBy: null,
};

test("weekends are skipped", () => {
  expect(addWorkingDays("2027-01-08", 1)).toBe("2027-01-11");
  expect(addWorkingDays("2027-01-02", 1)).toBe("2027-01-04");
});

test("late and at risk edges", () => {
  // due 2027-01-13
  expect(flag(order, "2027-01-11")).toBe("At risk");
  expect(flag(order, "2027-01-08")).toBe("");
  expect(flag(order, "2027-01-14")).toBe("Late");
  expect(flag({ ...order, stage: "DELIVERED" }, "2027-02-01")).toBe("");
});

test("illegal moves are rejected", () => {
  expect(() => applyAction(order, "hold", "  ")).toThrow();
  expect(() => applyAction({ ...order, onHold: true }, "next")).toThrow();
  expect(() => applyAction({ ...order, stage: "DELIVERED" }, "hold", "x")).toThrow();
  expect(applyAction(order, "next").stage).toBe("DOCS_CHECKED");
});

test("resume keeps the stage", () => {
  const held = { ...order, stage: "SUBMITTED", onHold: true };
  expect(applyAction(held, "resume").stage).toBe("SUBMITTED");
});

test("a savable order comes before a late one", () => {
  const late = { ...order, reference: "LATE", receivedOn: "2026-12-01" };
  expect(pickTen([late, order], "2027-01-11")[0].order.reference).toBe("T1");
});
