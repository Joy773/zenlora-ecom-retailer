import BreadcrumbJsonLd from "@/components/common/BreadcrumbJsonLd";
import { serializeJsonLd, storeSchema } from "@/lib/schema";
import { publicPageMetadata } from "@/lib/social-metadata";
import ReturnExchange from "@/components/return-exchange";

export const metadata = publicPageMetadata({
  path: "/Refund-Exchange",
  title: "Return, Refund & Exchange Policy",
  description: "Zenlora return, refund, and exchange policy.",
});

export default function RefundExchangePage() {
  return (
    <>
      <BreadcrumbJsonLd name="Return, Refund &amp; Exchange Policy" path="/Refund-Exchange" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(storeSchema()) }}
      />
      <ReturnExchange />
    </>
  );
}
