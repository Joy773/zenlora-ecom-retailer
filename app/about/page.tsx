import BreadcrumbJsonLd from "@/components/common/BreadcrumbJsonLd";
import { publicPageMetadata } from "@/lib/social-metadata";
import AboutUs from "@/components/aboutUs";
import { aboutPageSchema, serializeJsonLd } from "@/lib/schema";

const description =
  "Meet Zenlora, an online skincare and beauty store in Mirpur, Dhaka. Learn how we source products and offer cash on delivery across Bangladesh.";

export const metadata = publicPageMetadata({
  path: "/about",
  title: "About Us – Online Skincare & Beauty Store in Bangladesh",
  description,
});

export default function AboutPage() {
  return (
    <>
      <BreadcrumbJsonLd name="About Zenlora" path="/about" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(aboutPageSchema(description)) }}
      />
      <AboutUs />
    </>
  );
}
