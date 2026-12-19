import { deliverySummary } from "@/lib/delivery";
import Link from "next/link";
import { HiOutlinePlus } from "react-icons/hi2";
import { faqSchema, serializeJsonLd } from "@/lib/schema";

const topics = [
  {
    title: "Delivery & payment",
    questions: [
      {
        question: "How much does delivery cost in Bangladesh?",
        answer: `${deliverySummary} Enter your city in the cart to see the delivery fee and order total before you confirm.`,
      },
      {
        question: "Does Zenlora offer cash on delivery?",
        answer: "Yes. Cash on delivery is available across Bangladesh. Pay the courier when your order arrives, including the delivery fee shown at checkout.",
      },
    ],
  },
  {
    title: "Orders & accounts",
    questions: [
      {
        question: "How do I order skincare, haircare or makeup from Zenlora?",
        answer: "Choose a product and size, add it to your cart, then enter your delivery details. Select Checkout and sign in if prompted. Review your items, contact number, address and total before selecting Yes, confirm.",
      },
      {
        question: "Can I place an order without verifying my email?",
        answer: "You need a verified email to place an order. You can sign in and shop before verifying. If you see the verification prompt at checkout, enter the six-digit code from your email, then confirm the order again. Choosing Verify Later keeps your items in the cart without placing the order.",
      },
      {
        question: "What if my verification code hasn’t arrived or has expired?",
        answer: "Check the email address shown in the verification window and look in your spam or junk folder. Codes expire after 10 minutes. Once 60 seconds have passed, select Resend code and use the newest code you receive.",
      },
      {
        question: "Can I cancel a confirmed order?",
        answer: "Contact Zenlora with your order number as soon as possible. You can request cancellation before dispatch. Once the parcel has been dispatched, cancellation may no longer be possible.",
      },
    ],
  },
  {
    title: "Returns & refunds",
    questions: [
      {
        question: "What should I do if my order is damaged, defective or incorrect?",
        answer: "Contact Zenlora through Facebook or WhatsApp within 24 hours of delivery. Send your order number and clear photos or an unboxing video showing the issue. Keep the product and its original packaging while we review your request.",
      },
      {
        question: "Can I exchange a product if it doesn’t suit my skin?",
        answer: "No. Zenlora does not accept returns or exchanges for skin suitability, dissatisfaction with results, a change of mind or choosing the wrong product. For hygiene reasons, opened, used or unsealed products cannot be returned or exchanged.",
      },
      {
        question: "How long does a refund take?",
        answer: "Refunds may take 3–7 business days to process after approval. For cash on delivery orders, our team will agree on a refund method with you.",
      },
    ],
  },
];

export default function FaqSection() {
  const schema = faqSchema(topics.flatMap((topic) => topic.questions));

  return (
    <article className="mx-auto w-full max-w-5xl px-6 py-14 sm:px-10 lg:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
      <header className="mb-12 text-center">
        <p className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
          Zenlora customer care
        </p>
        <h1 className="mt-4 font-serif text-4xl font-normal text-balance italic sm:text-6xl">
          Frequently asked questions
        </h1>
      </header>

      {topics.map(({ title, questions }, index) => (
        <section
          key={title}
          className="grid gap-3 border-t border-primary py-7 md:grid-cols-[14rem_1fr] md:gap-10"
        >
          <h2 className="font-serif text-2xl md:pt-3">{title}</h2>
          <div className="divide-y divide-primary/70">
            {questions.map(({ question, answer }, position) => (
              <details key={question} open={index === 0 && position === 0} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-4 text-sm font-semibold hover:text-accent focus-visible:outline-accent sm:text-base [&::-webkit-details-marker]:hidden">
                  {question}
                  <HiOutlinePlus
                    aria-hidden="true"
                    className="size-5 shrink-0 text-accent transition-transform group-open:rotate-45"
                  />
                </summary>
                <p className="pb-5 pr-6 text-sm leading-7 text-foreground/75">{answer}</p>
              </details>
            ))}
          </div>
        </section>
      ))}

      <div className="rounded-xl bg-primary/30 px-6 py-8 text-center">
        <h2 className="font-serif text-2xl">Still have a question?</h2>
        <p className="mt-3 text-sm leading-7">
          <Link href="/Contact" className="font-semibold underline underline-offset-4">
            Contact Zenlora
          </Link>{" "}
          or read our{" "}
          <Link href="/Refund-Exchange" className="font-semibold underline underline-offset-4">
            return and refund policy
          </Link>.
        </p>
      </div>
    </article>
  );
}
