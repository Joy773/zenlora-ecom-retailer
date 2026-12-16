import { publicPageMetadata } from "@/lib/social-metadata";
import ReturnExchange from "@/components/return-exchange";

export const metadata = publicPageMetadata({
  path: "/Refund-Exchange",
  title: "Return, Refund & Exchange Policy",
  description: "Zenlora return, refund, and exchange policy.",
});

export default function RefundExchangePage() {
  return <ReturnExchange />;
}
