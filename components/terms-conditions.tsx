type TermsSection = {
  id: string;
  title: string;
  paragraphs: string[];
  items?: string[];
  afterItems?: string[];
};

const sections: TermsSection[] = [
  {
    id: "general-information",
    title: "1. General Information",
    paragraphs: [
      "ZENLORA offers skincare, haircare, body care, and beauty products from various international brands.",
      "We reserve the right to update or modify these Terms & Conditions at any time without prior notice. Any changes will be effective once published on our website.",
    ],
  },
  {
    id: "product-information",
    title: "2. Product Information",
    paragraphs: [
      "We make every effort to provide accurate product descriptions, images, prices, and details.",
      "However:",
    ],
    items: [
      "Product packaging may vary slightly from the images shown.",
      "Product availability may change without prior notice.",
      "Customers should check product ingredients and suitability before purchasing.",
    ],
  },
  {
    id: "order-confirmation",
    title: "3. Order Confirmation",
    paragraphs: [
      "All orders are subject to confirmation and product availability.",
      "We may contact customers by phone or message to confirm order details before dispatch.",
      "ZENLORA reserves the right to cancel an order if the product is unavailable, incorrectly priced, or if the order cannot be fulfilled.",
      "If an order cannot be fulfilled after confirmation, the customer will be informed and any applicable payment will be refunded according to our Refund Policy.",
    ],
  },
  {
    id: "payment-method",
    title: "4. Payment Method",
    paragraphs: [
      "We currently offer Cash on Delivery (COD).",
      "Customers are required to pay the confirmed order amount, including applicable delivery charges, upon receiving the order.",
      "No additional charges will be applied beyond the amount communicated to the customer at the time of order confirmation.",
    ],
  },
  {
    id: "delivery-policy",
    title: "5. Delivery Policy",
    paragraphs: [
      "We deliver products across Bangladesh through our delivery partners.",
      "Delivery times may vary depending on the customer’s location and courier availability.",
      "ZENLORA is not responsible for delays caused by circumstances beyond our reasonable control, such as weather conditions, transport disruptions, or courier-related issues.",
    ],
  },
  {
    id: "product-authenticity",
    title: "6. Product Authenticity",
    paragraphs: [
      "ZENLORA aims to provide 100% genuine products sourced through our suppliers and wholesale partners.",
      "We do not knowingly sell counterfeit products.",
    ],
  },
  {
    id: "return-refund-and-exchange",
    title: "7. Return, Refund & Exchange",
    paragraphs: [
      "All return, refund, and exchange requests are subject to our Return & Refund Policy.",
      "Customers are encouraged to review the policy before placing an order.",
    ],
  },
  {
    id: "order-cancellation",
    title: "8. Order Cancellation",
    paragraphs: [
      "Customers may request cancellation before their order is dispatched.",
      "Once an order has been dispatched, cancellation may not be possible.",
      "Repeated refusal of COD orders without a valid reason may result in restrictions on future orders.",
    ],
  },
  {
    id: "customer-responsibilities",
    title: "9. Customer Responsibilities",
    paragraphs: [
      "Customers are responsible for providing accurate information, including:",
    ],
    items: [
      "Full name",
      "Complete delivery address",
      "Active phone number",
      "Correct product and quantity",
    ],
    afterItems: [
      "ZENLORA will not be responsible for delivery issues caused by incorrect or incomplete information provided by the customer.",
    ],
  },
  {
    id: "privacy-policy",
    title: "10. Privacy Policy",
    paragraphs: [
      "We respect our customers’ privacy.",
      "Personal information collected during the ordering process is used for order processing, delivery, customer communication, and related business purposes.",
      "Please review our Privacy Policy for more information.",
    ],
  },
  {
    id: "limitation-of-liability",
    title: "11. Limitation of Liability",
    paragraphs: [
      "ZENLORA shall not be held responsible for individual product reactions, personal skincare results, or product suitability.",
      "Customers are advised to review product ingredients and consult a qualified professional when necessary.",
      "Nothing in these Terms & Conditions limits any rights that customers may have under applicable laws.",
    ],
  },
  {
    id: "governing-law",
    title: "12. Governing Law",
    paragraphs: [
      "These Terms & Conditions shall be governed by the applicable laws of Bangladesh.",
      "Any disputes shall be handled in accordance with the laws and regulations of Bangladesh.",
    ],
  },
  {
    id: "contact-information",
    title: "13. Contact Information",
    paragraphs: [
      "For questions regarding these Terms & Conditions, please contact us through our official Facebook page or WhatsApp Business.",
      "ZENLORA – Premium Skincare & Beauty",
    ],
  },
];

export default function TermsConditions() {
  return (
    <article className="mx-auto w-full max-w-7xl px-5 py-16 md:px-12 md:py-24 lg:px-16">
      <div className="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
        <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-4">
          <p className="mb-3 text-xs font-medium tracking-[0.16em] text-accent uppercase">
            On this page
          </p>
          <nav
            aria-label="Terms and conditions sections"
            className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-x-visible lg:pb-0"
          >
            {sections.map((section, index) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="shrink-0 rounded-full border border-foreground/10 px-3 py-2 text-xs text-foreground/70 transition-colors hover:border-accent hover:text-accent lg:rounded-lg lg:border-0 lg:px-0 lg:py-1.5 lg:text-sm"
              >
                {index + 1}. {section.title.replace(/^\d+\. /, "")}
              </a>
            ))}
          </nav>
        </aside>

        <div>
          <p className="text-xs font-medium tracking-[0.16em] text-accent uppercase">
            Zenlora
          </p>
          <h1 className="mt-3 font-serif text-4xl font-normal italic text-foreground md:text-5xl">
            Terms &amp; Conditions
          </h1>

          <div className="mt-10 space-y-9 text-sm leading-relaxed text-foreground/70 sm:text-base">
            <p>Welcome to ZENLORA – Premium Skincare &amp; Beauty.</p>
            <p>
              By accessing our website or placing an order, you agree to the following Terms &amp; Conditions. Please read them carefully before making a purchase.
            </p>

            {sections.map((section) => (
              <section id={section.id} key={section.id} className="scroll-mt-24">
                <h2 className="font-serif text-2xl text-foreground">{section.title}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="mt-3">
                    {paragraph}
                  </p>
                ))}
                {section.items ? (
                  <ul className="mt-3 list-disc space-y-1 pl-5 marker:text-accent">
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
                {section.afterItems?.map((paragraph) => (
                  <p key={paragraph} className="mt-3">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
