import { breadcrumbSchema, serializeJsonLd, type Breadcrumb } from "@/lib/schema";

export default function BreadcrumbJsonLd({
  name,
  path,
  parents,
}: Breadcrumb & { parents?: Breadcrumb[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: serializeJsonLd(breadcrumbSchema({ name, path }, parents)),
      }}
    />
  );
}
