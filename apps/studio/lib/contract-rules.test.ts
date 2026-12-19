import { test } from "node:test";
import assert from "node:assert/strict";
import { daysLeft, addMonths, reminderDue, phaseOf, thDate } from "./contract-rules.ts";

test("daysLeft counts calendar days", () => {
  assert.equal(daysLeft("2027-01-31", "2027-01-01"), 30);
  assert.equal(daysLeft("2027-01-01", "2027-01-03"), -2);
});
test("addMonths clamps month end and keeps anchor", () => {
  assert.equal(addMonths("2026-12-19", 12), "2027-12-19");
  assert.equal(addMonths("2027-01-31", 1), "2027-02-28");
  assert.equal(addMonths("2028-02-29", 12), "2029-02-28");
});
test("reminderDue fires once per threshold, catches up after gaps", () => {
  assert.equal(reminderDue(45, null), null);
  assert.equal(reminderDue(30, null), 30);
  assert.equal(reminderDue(29, 30), null);
  assert.equal(reminderDue(14, 30), 14);
  assert.equal(reminderDue(5, 30), 7);        // พลาดรอบ 14 ไป ส่งรอบล่าสุดรอบเดียว
  assert.equal(reminderDue(5, 7), null);
  assert.equal(reminderDue(0, 7), 1);
  assert.equal(reminderDue(-1, 1), null);
});
test("phaseOf walks invoice → due → grace → suspend", () => {
  const c = (endDate: string, hasOpenInvoice = false, autoRenew = true) => ({ endDate, hasOpenInvoice, autoRenew });
  assert.equal(phaseOf(c("2027-03-01"), "2027-01-01", 7), "ok");
  assert.equal(phaseOf(c("2027-01-20"), "2027-01-01", 7), "invoice");
  assert.equal(phaseOf(c("2027-01-20", true), "2027-01-01", 7), "due");
  assert.equal(phaseOf(c("2027-01-01", true), "2027-01-05", 7), "grace");
  assert.equal(phaseOf(c("2027-01-01", true), "2027-01-08", 7), "grace");
  assert.equal(phaseOf(c("2027-01-01", true), "2027-01-09", 7), "suspend");
  assert.equal(phaseOf(c("2027-01-01", false, false), "2026-12-25", 7), "ok");
  assert.equal(phaseOf(c("2027-01-01", false, false), "2027-01-02", 7), "end");
});
test("thDate uses Buddhist era", () => assert.equal(thDate("2027-01-05"), "5 ม.ค. 2570"));
