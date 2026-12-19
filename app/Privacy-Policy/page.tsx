import BreadcrumbJsonLd from "@/components/common/BreadcrumbJsonLd";
import { publicPageMetadata } from "@/lib/social-metadata";
import PrivacyPolicy from "@/components/privacy-policy";

export const metadata = publicPageMetadata({
  path: "/Privacy-Policy",
  title: "Privacy policy",
  description: "Zenlora privacy policy.",
});

export default function PrivacyPolicyPage() {
  return (
    <>
      <BreadcrumbJsonLd name="Privacy Policy" path="/Privacy-Policy" />
      <PrivacyPolicy />
    </>
  );
}
