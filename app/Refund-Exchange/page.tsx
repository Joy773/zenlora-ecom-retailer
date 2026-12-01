import type { Metadata } from "next";
import ReturnExchange from "@/components/return-exchange";

export const metadata: Metadata = {
  title: "Return, Refund & Exchange Policy",
  description: "Zenlora return, refund, and exchange policy.",
};

export default function RefundExchangePage() {
  return <ReturnExchange />;
}
