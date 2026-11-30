import type { Metadata } from "next";
import PrivacyPolicy from "@/components/privacy-policy";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "Zenlora privacy policy.",
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicy />;
}
