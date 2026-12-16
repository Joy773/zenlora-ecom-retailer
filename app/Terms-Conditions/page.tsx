import { publicPageMetadata } from "@/lib/social-metadata";
import TermsConditions from "@/components/terms-conditions";

export const metadata = publicPageMetadata({
  path: "/Terms-Conditions",
  title: "Terms & Conditions",
  description: "Zenlora terms and conditions.",
});

export default function TermsConditionsPage() {
  return <TermsConditions />;
}
