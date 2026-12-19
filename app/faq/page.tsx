import BreadcrumbJsonLd from "@/components/common/BreadcrumbJsonLd";
import FaqSection from "@/components/faqSection";
import { publicPageMetadata } from "@/lib/social-metadata";

export const metadata = publicPageMetadata({
  path: "/faq",
  title: "Frequently Asked Questions About Orders, Delivery & Returns",
  description:
    "Find Zenlora delivery fees for Dhaka and across Bangladesh, cash on delivery options, email verification steps, and how to request a return or refund.",
});

export default function FaqPage() {
  return (
    <>
      <BreadcrumbJsonLd name="FAQ" path="/faq" />
      <FaqSection />
    </>
  );
}
