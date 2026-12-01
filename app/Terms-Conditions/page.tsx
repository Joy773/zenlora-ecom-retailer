import type { Metadata } from "next";
import TermsConditions from "@/components/terms-conditions";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Zenlora terms and conditions.",
};

export default function TermsConditionsPage() {
  return <TermsConditions />;
}
