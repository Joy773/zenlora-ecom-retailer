import type { Metadata } from "next";
import AboutUs from "@/components/aboutUs";

export const metadata: Metadata = {
  title: "About us",
  description: "Learn more about Zenlora.",
};

export default function AboutPage() {
  return <AboutUs />;
}
