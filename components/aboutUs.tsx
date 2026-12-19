import { deliverySummary } from "@/lib/delivery";
import Image from "next/image";
import Link from "next/link";

const linkStyle = "font-medium text-foreground underline decoration-accent underline-offset-4 hover:text-accent";

export default function AboutUs() {
  return (
    <article className="mx-auto w-full max-w-6xl px-6 py-12 sm:px-10 md:py-20">
      <header className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
          Mirpur, Dhaka · Bangladesh
        </p>
        <h1 className="mt-4 font-serif text-5xl font-normal italic sm:text-7xl">
          About Zenlora
        </h1>
        <p className="mt-6 text-base leading-7 text-pretty text-foreground/80 sm:text-lg sm:leading-8">
          Zenlora is an online skincare and beauty store based in Mirpur, Dhaka.
          We help shoppers across Bangladesh compare products, choose a size
          and see the full cost of an order before buying.
        </p>
      </header>

      <Image
        src="/hero/zenlora-skincare-routine.webp"
        alt="Three women sharing a jar of moisturizer and applying it to their cheeks"
        width={1920}
        height={1080}
        sizes="(min-width: 1152px) 1072px, 100vw"
        className="my-10 aspect-video w-full rounded-2xl object-cover md:my-14 md:aspect-[5/2] md:object-[center_25%]"
      />

      <div className="mx-auto max-w-4xl divide-y divide-primary text-[15px] leading-7 text-foreground/80">
        <section className="grid gap-4 pb-9 md:grid-cols-[1fr_2fr] md:gap-12">
          <h2 className="font-serif text-3xl text-foreground">What we carry</h2>
          <div className="space-y-4">
            <p>
              Our <Link className={linkStyle} href="/skincare">skincare collection</Link>{" "}
              covers everyday essentials, from cleansers and moisturizers to
              sunscreen. You can also explore{" "}
              <Link className={linkStyle} href="/haircare">haircare</Link>{" "}
              by product type or hair concern and browse our{" "}
              <Link className={linkStyle} href="/makeup">makeup collection</Link>.
            </p>
            <p>
              Comparing two sunscreens? Open each product page to check the size
              and price, then look for key ingredients and directions. If a
              detail you need is missing, ask us before you order.
            </p>
          </div>
        </section>

        <section className="grid gap-4 py-9 md:grid-cols-[1fr_2fr] md:gap-12">
          <h2 className="font-serif text-3xl text-foreground">How we source products</h2>
          <p>
            We work with suppliers and wholesale partners to source genuine
            skincare and beauty products. If you have a question about a specific
            item, send us the product link so we can check the details with you.
            Read our{" "}
            <Link className={linkStyle} href="/Terms-Conditions#product-authenticity">
              product authenticity policy
            </Link>.
          </p>
        </section>

        <section className="grid gap-4 py-9 md:grid-cols-[1fr_2fr] md:gap-12">
          <h2 className="font-serif text-3xl text-foreground">Delivery across Bangladesh</h2>
          <div className="space-y-4">
            <p>
              We offer cash on delivery across Bangladesh. {deliverySummary} Enter your city in the cart to
              see the fee included in your total.
            </p>
            <p>
              If your order arrives damaged, defective or incorrect, contact us
              within 24 hours. Keep the original packaging and share your order
              number with clear photos or an unboxing video. Our{" "}
              <Link className={linkStyle} href="/Refund-Exchange">return and refund policy</Link>{" "}
              explains how we review requests.
            </p>
          </div>
        </section>
      </div>

      <section className="rounded-2xl bg-primary/30 px-5 py-10 text-center">
        <h2 className="font-serif text-3xl italic sm:text-4xl">Talk to Zenlora</h2>
        <p className="mt-4 text-sm leading-7">
          Call <a className={linkStyle} href="tel:+8801355333681">+880 1355 333 681</a>{" "}
          or email <a className={linkStyle} href="mailto:zenlorabd@gmail.com">zenlorabd@gmail.com</a>.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-sm">
          <Link href="/Contact" className="rounded-full bg-accent px-6 py-3 font-semibold text-white hover:bg-accent/90">
            Contact us
          </Link>
          <Link className={linkStyle} href="/faq">Frequently asked questions</Link>
        </div>
      </section>
    </article>
  );
}
