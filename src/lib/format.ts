import type { Condition } from "@/lib/api";

const bdt = new Intl.NumberFormat("en-IN");

export function formatBDT(amount: number) {
  return `৳ ${bdt.format(amount)}`;
}

export const CONDITION_LABELS: Record<Condition, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};