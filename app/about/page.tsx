import { publicPageMetadata } from "@/lib/social-metadata";
import AboutUs from "@/components/aboutUs";

export const metadata = publicPageMetadata({
  path: "/about",
  title: "About us",
  description: "Learn more about Zenlora.",
});

export default function AboutPage() {
  return <AboutUs />;
}
