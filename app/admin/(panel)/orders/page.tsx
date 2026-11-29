import AdminOrdersList from "@/components/admin-orders-list";
import Pagination from "@/components/common/pagination";
import { getAdminOrders, type AdminOrderStatus } from "@/lib/store-orders";
import { connection } from "next/server";
import { Suspense } from "react";

type OrdersPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function valueOf(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

const statuses: { value: "all" | AdminOrderStatus; label: string }[] = [
  { value: "all", label: "All orders" },
  { value: "pending", label: "Pending" },
  { value: "completed", label: "Completed" },
];

export default function AdminOrdersPage({ searchParams }: OrdersPageProps) {
  return (
    <Suspense fallback={<p className="px-5 py-8 text-sm text-foreground/60 md:px-12 lg:px-16">Loading orders...</p>}>
      <OrdersContent searchParams={searchParams} />
    </Suspense>
  );
}

async function OrdersContent({ searchParams }: OrdersPageProps) {
  await connection();
  const params = await searchParams;
  const requestedStatus = valueOf(params.status);
  const status = statuses.some((item) => item.value === requestedStatus) && requestedStatus !== "all"
    ? requestedStatus as AdminOrderStatus
    : undefined;
  const page = valueOf(params.page);
  const result = await getAdminOrders({ page, status });
  const hrefForPage = (nextPage: number) => {
    const next = new URLSearchParams();
    if (status) next.set("status", status);
    if (nextPage > 1) next.set("page", String(nextPage));
    const query = next.toString();
    return query ? `/admin/orders?${query}` : "/admin/orders";
  };

  return (
    <section className="px-5 py-8 md:px-12 md:py-10 lg:px-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-normal italic text-foreground md:text-5xl">
            Orders
          </h1>
          <p className="mt-4 text-[13px] leading-relaxed text-foreground/60">
            Review recent customer orders and delivery details.
          </p>
        </div>
        <p className="text-sm text-foreground/55">
          Showing {result.orders.length} of the matching orders
        </p>
      </div>
      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Order status filter">
        {statuses.map((item) => {
          const active = (status ?? "all") === item.value;
          const href = item.value === "all"
            ? "/admin/orders"
            : `/admin/orders?status=${item.value}`;
          return (
            <a
              key={item.value}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`rounded-full border px-4 py-2 text-sm transition ${active ? "border-accent bg-accent text-white" : "border-primary text-foreground hover:border-accent"}`}
            >
              {item.label}
            </a>
          );
        })}
      </nav>
      <AdminOrdersList orders={result.orders} />
      <Pagination
        currentPage={result.currentPage}
        totalPages={result.totalPages}
        hrefForPage={hrefForPage}
        ariaLabel="Order pagination"
      />
    </section>
  );
}
