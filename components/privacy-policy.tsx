const sections = [
  {
    id: "information-we-collect",
    title: "1. Information We Collect",
    intro: "When you interact with Zenlora or place an order, we may collect the following information:",
    items: [
      "Full name",
      "Phone number",
      "Delivery address",
      "Email address, if provided",
      "Order details and purchase history",
      "Information related to your website browsing activity",
    ],
  },
  {
    id: "how-we-use-your-information",
    title: "2. How We Use Your Information",
    intro: "We use your personal information to:",
    items: [
      "Process and confirm your orders",
      "Arrange delivery of your products",
      "Contact you regarding your orders",
      "Provide customer support",
      "Improve our website and shopping experience",
      "Inform you about promotions and special offers, where permitted",
    ],
  },
];

const navigation = [
  ["information-we-collect", "Information We Collect"],
  ["how-we-use-your-information", "How We Use Your Information"],
  ["sharing-your-information", "Sharing Your Information"],
  ["cookies-and-website-data", "Cookies and Website Data"],
  ["data-security", "Data Security"],
  ["your-privacy-rights", "Your Privacy Rights"],
  ["third-party-services", "Third-Party Services"],
  ["childrens-privacy", "Children's Privacy"],
  ["changes-to-this-privacy-policy", "Changes to This Privacy Policy"],
  ["contact-us", "Contact Us"],
] as const;

export default function PrivacyPolicy() {
  return (
    <article className="mx-auto w-full max-w-7xl px-5 py-16 md:px-12 md:py-24 lg:px-16">
      <div className="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
        <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-4">
          <p className="mb-3 text-xs font-medium tracking-[0.16em] text-accent uppercase">
            On this page
          </p>
          <nav
            aria-label="Privacy policy sections"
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
            Privacy Policy
          </h1>
          <p className="mt-4 text-sm text-foreground/60">
            Last Updated: November 30, 2026
          </p>

          <div className="mt-10 space-y-9 text-sm leading-relaxed text-foreground/70 sm:text-base">
        <p>
          At Zenlora, we respect your privacy and are committed to protecting your personal information. This Privacy Policy explains how we collect, use, and protect your information when you visit our website or place an order with us.
        </p>

        {sections.map((section) => (
          <section id={section.id} key={section.title} className="scroll-mt-24">
            <h2 className="font-serif text-2xl text-foreground">{section.title}</h2>
            <p className="mt-3">{section.intro}</p>
            <ul className="mt-3 list-disc space-y-1 pl-5 marker:text-accent">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}

        <section id="sharing-your-information" className="scroll-mt-24">
          <h2 className="font-serif text-2xl text-foreground">3. Sharing Your Information</h2>
          <p className="mt-3">Zenlora does not sell your personal information to third parties.</p>
          <p className="mt-3">We may share necessary information with trusted service providers, such as delivery companies and order fulfilment partners, to process and deliver your orders.</p>
          <p className="mt-3">These parties receive only the information required to perform their services.</p>
        </section>

        <section id="cookies-and-website-data" className="scroll-mt-24">
          <h2 className="font-serif text-2xl text-foreground">4. Cookies and Website Data</h2>
          <p className="mt-3">Our website may use cookies or similar technologies to improve your browsing experience, remember preferences, and understand website usage.</p>
          <p className="mt-3">You can manage or disable cookies through your browser settings. However, some website features may not function properly if cookies are disabled.</p>
        </section>

        <section id="data-security" className="scroll-mt-24">
          <h2 className="font-serif text-2xl text-foreground">5. Data Security</h2>
          <p className="mt-3">We take reasonable measures to protect your personal information from unauthorized access, misuse, or disclosure.</p>
          <p className="mt-3">However, no method of online transmission or electronic storage is completely secure, and we cannot guarantee absolute security.</p>
        </section>

        <section id="your-privacy-rights" className="scroll-mt-24">
          <h2 className="font-serif text-2xl text-foreground">6. Your Privacy Rights</h2>
          <p className="mt-3">You may contact us to:</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 marker:text-accent">
            <li>Request access to your personal information</li>
            <li>Correct inaccurate information</li>
            <li>Request deletion of your personal information, where applicable</li>
            <li>Withdraw consent for promotional communications</li>
          </ul>
          <p className="mt-3">We may retain certain information when necessary for order records, legal obligations, or legitimate business purposes.</p>
        </section>

        <section id="third-party-services" className="scroll-mt-24">
          <h2 className="font-serif text-2xl text-foreground">7. Third-Party Services</h2>
          <p className="mt-3">Our website may use third-party services for payment processing, delivery, analytics, or other business operations.</p>
          <p className="mt-3">These services may have their own privacy policies. We encourage you to review their policies when using their services.</p>
        </section>

        <section id="childrens-privacy" className="scroll-mt-24">
          <h2 className="font-serif text-2xl text-foreground">8. Children&apos;s Privacy</h2>
          <p className="mt-3">Our website is not intended to knowingly collect personal information from children without appropriate consent.</p>
          <p className="mt-3">If you believe a child has provided personal information to us without appropriate permission, please contact us.</p>
        </section>

        <section id="changes-to-this-privacy-policy" className="scroll-mt-24">
          <h2 className="font-serif text-2xl text-foreground">9. Changes to This Privacy Policy</h2>
          <p className="mt-3">Zenlora may update this Privacy Policy from time to time to reflect changes in our business practices or website operations.</p>
          <p className="mt-3">Any updates will be published on this page with a revised date.</p>
        </section>

        <section id="contact-us" className="scroll-mt-24">
          <h2 className="font-serif text-2xl text-foreground">10. Contact Us</h2>
          <p className="mt-3">If you have any questions about this Privacy Policy or how your personal information is handled, please contact us.</p>
          <p className="mt-3">
            Email: <a className="text-accent underline underline-offset-4" href="mailto:zenlorabd@gmail.com">zenlorabd@gmail.com</a>
          </p>
          <p className="mt-3">Brand: Zenlora – Premium Skincare &amp; Beauty</p>
        </section>
          </div>
        </div>
      </div>
    </article>
  );
}
