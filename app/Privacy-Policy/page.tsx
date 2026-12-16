import { publicPageMetadata } from "@/lib/social-metadata";
import PrivacyPolicy from "@/components/privacy-policy";

export const metadata = publicPageMetadata({
  path: "/Privacy-Policy",
  title: "Privacy policy",
  description: "Zenlora privacy policy.",
});

export default function PrivacyPolicyPage() {
  return <PrivacyPolicy />;
}
