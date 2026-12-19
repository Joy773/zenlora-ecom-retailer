import { deliverySummary } from "@/lib/delivery";

const navigation = [
  ["cash-on-delivery", "Cash on Delivery"],
  ["return-and-exchange", "Return & Exchange"],
  ["damaged-defective-or-incorrect-products", "Damaged or Incorrect Products"],
  ["refund-policy", "Refund Policy"],
  ["order-cancellation", "Order Cancellation"],
  ["contact-us", "Contact Us"],
] as const;

export default function ReturnExchange() {
  return (
    <article className="mx-auto w-full max-w-7xl px-5 py-16 md:px-12 md:py-24 lg:px-16">
      <div className="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
        <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-4">
          <p className="mb-3 text-xs font-medium tracking-[0.16em] text-accent uppercase">
            On this page
          </p>
          <nav
            aria-label="Return and exchange policy sections"
            className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-x-visible lg:pb-0"
          >
            {navigation.map(([id, label], index) => (
              <a
                key={id}
                href={`#${id}`}
                className="shrink-0 rounded-full border border-foreground/10 px-3 py-2 text-xs text-foreground/70 transition-colors hover:border-accent hover:text-accent lg:rounded-lg lg:border-0 lg:px-0 lg:py-1.5 lg:text-sm"
              >
                {index + 1}. {label}
              </a>
            ))}
          </nav>
        </aside>

        <div>
          <p className="text-xs font-medium tracking-[0.16em] text-accent uppercase">
            Zenlora
          </p>
          <h1 className="mt-3 font-serif text-4xl font-normal italic text-foreground md:text-5xl">
            Return, Refund &amp; Exchange Policy
          </h1>

          <div className="mt-10 space-y-9 text-sm leading-relaxed text-foreground/70 sm:text-base">
            <p>
              At ZENLORA, we are committed to providing our customers with 100% genuine skincare, haircare, and beauty products.
            </p>
            <p>
              Please read our return and refund policy carefully before placing an order.
            </p>

            <section id="cash-on-delivery" className="scroll-mt-24">
              <h2 className="font-serif text-2xl text-foreground">
                1. Cash on Delivery (COD)
              </h2>
              <p className="mt-3">
                We offer Cash on Delivery across Bangladesh. {deliverySummary} Customers are requested to check their order details carefully before confirming their purchase.
              </p>
              <p className="mt-3">
                Once an order has been confirmed and dispatched, cancellation may not be possible.
              </p>
            </section>

            <section id="return-and-exchange" className="scroll-mt-24">
              <h2 className="font-serif text-2xl text-foreground">
                2. Return &amp; Exchange
              </h2>
              <p className="mt-3">
                Due to the nature of skincare and personal care products, we do not accept returns or exchanges for the following reasons:
              </p>
              <ul className="mt-3 list-disc space-y-1 pl-5 marker:text-accent">
                <li>Change of mind after receiving the product.</li>
                <li>Incorrect product selection by the customer.</li>
                <li>Product not suitable for the customer&apos;s skin type.</li>
                <li>Customer dissatisfaction with product results.</li>
              </ul>
              <p className="mt-3">
                For hygiene and safety reasons, opened, used, or unsealed products cannot be returned or exchanged.
              </p>
            </section>

            <section id="damaged-defective-or-incorrect-products" className="scroll-mt-24">
              <h2 className="font-serif text-2xl text-foreground">
                3. Damaged, Defective or Incorrect Products
              </h2>
              <p className="mt-3">
                If you receive a damaged, defective, or incorrect product, please contact us within 24 hours of receiving your order.
              </p>
              <p className="mt-3">To request a return or exchange:</p>
              <ul className="mt-3 list-disc space-y-1 pl-5 marker:text-accent">
                <li>Provide your order number.</li>
                <li>Send clear photos or an unboxing video showing the issue.</li>
                <li>Keep the product and its original packaging.</li>
              </ul>
              <p className="mt-3">
                After reviewing your request, we will arrange an appropriate solution, which may include a replacement or refund.
              </p>
            </section>

            <section id="refund-policy" className="scroll-mt-24">
              <h2 className="font-serif text-2xl text-foreground">4. Refund Policy</h2>
              <p className="mt-3">
                If your return or refund request is approved, the refund will be processed according to the circumstances of the order.
              </p>
              <p className="mt-3">
                For Cash on Delivery orders, refunds will be arranged through an agreed payment method.
              </p>
              <p className="mt-3">
                Refund processing may take 3–7 business days after approval.
              </p>
            </section>

            <section id="order-cancellation" className="scroll-mt-24">
              <h2 className="font-serif text-2xl text-foreground">5. Order Cancellation</h2>
              <p className="mt-3">
                Customers may request order cancellation before the order is dispatched.
              </p>
              <p className="mt-3">
                Once the order has been dispatched, cancellation may not be accepted.
              </p>
              <p className="mt-3">
                Repeated refusal of COD orders without a valid reason may result in restrictions on future orders.
              </p>
            </section>

            <section id="contact-us" className="scroll-mt-24">
              <h2 className="font-serif text-2xl text-foreground">6. Contact Us</h2>
              <p className="mt-3">
                For return, exchange, or refund-related queries, please contact us through our official Facebook page or WhatsApp Business.
              </p>
              <p className="mt-3">ZENLORA – Premium Skincare &amp; Beauty</p>
              <p className="mt-3">We appreciate your understanding and support.</p>
            </section>
          </div>
        </div>
      </div>
    </article>
  );
}
