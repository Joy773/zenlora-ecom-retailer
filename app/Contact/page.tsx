import type { Metadata } from "next";
import ContactUs from "@/components/contactUs";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Contact the Zenlora support team.",
};

export default function ContactPage() {
  return <ContactUs />;
}
