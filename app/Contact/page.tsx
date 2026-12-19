import BreadcrumbJsonLd from "@/components/common/BreadcrumbJsonLd";
import { publicPageMetadata } from "@/lib/social-metadata";
import ContactUs from "@/components/contactUs";

export const metadata = publicPageMetadata({
  path: "/Contact",
  title: "Contact us",
  description: "Contact the Zenlora support team.",
});

export default function ContactPage() {
  return (
    <>
      <BreadcrumbJsonLd name="Contact Us" path="/Contact" />
      <ContactUs />
    </>
  );
}
