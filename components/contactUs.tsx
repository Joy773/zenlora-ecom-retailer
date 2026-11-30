import Image from "next/image";
import {
  HiOutlineClock,
  HiOutlineEnvelope,
  HiOutlineMapPin,
  HiOutlinePhone,
} from "react-icons/hi2";

const contactDetails = [
  {
    title: "Phone number",
    details: ["+880 1355 333 681"],
    icon: HiOutlinePhone,
  },
  {
    title: "Email",
    details: ["zenlorabd@gmail.com"],
    icon: HiOutlineEnvelope,
  },
  {
    title: "Location",
    details: ["Mirpur - 2, Dhaka - 1216"],
    icon: HiOutlineMapPin,
  },
  {
    title: "Working hours",
    details: ["Open 24 hours, 7 days a week"],
    icon: HiOutlineClock,
  },
];

export default function ContactUs() {
  return (
    <section className="grid min-h-[calc(100vh-8rem)] md:grid-cols-2">
      <div className="flex bg-primary px-7 py-14 sm:px-12 md:px-16 lg:px-24">
        <div className="flex w-full max-w-2xl flex-col justify-center">
          <p className="text-xs font-medium tracking-[0.16em] text-foreground/70 uppercase">
            Zenlora support
          </p>
          <h1 className="mt-4 font-serif text-5xl leading-[0.95] font-normal text-foreground sm:text-6xl lg:text-7xl">
            Get in touch with us
          </h1>
          <p className="mt-7 max-w-sm text-sm leading-relaxed text-foreground/70 sm:text-base">
            Have a question about an order, product, or your account? We are here to help.
          </p>

          <div className="mt-10 grid overflow-hidden rounded-2xl border border-foreground/10 bg-background shadow-sm sm:grid-cols-2">
            {contactDetails.map(({ title, details, icon: Icon }, index) => (
              <article
                key={title}
                className={`min-h-40 px-6 py-7 text-center sm:min-h-48 sm:px-8 sm:py-9 ${
                  index > 1 ? "border-t border-foreground/10" : ""
                } ${index % 2 === 1 ? "sm:border-l sm:border-foreground/10" : ""}`}
              >
                <Icon className="mx-auto h-6 w-6 text-accent" aria-hidden />
                <h2 className="mt-3 text-base font-semibold text-foreground sm:text-lg">
                  {title}
                </h2>
                <div className="mt-2 space-y-1 text-sm leading-relaxed text-foreground/65 sm:text-[15px]">
                  {details.map((detail) => (
                    <p key={detail}>{detail}</p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      <div className="relative min-h-80 md:min-h-full">
        <Image
          src="https://images.unsplash.com/photo-1775642545477-44baad8a5a29?auto=format&fit=crop&fm=jpg&q=85&w=1600"
          alt="Woman applying face cream in front of a mirror"
          fill
          priority
          sizes="(max-width: 767px) 100vw, 50vw"
          className="object-cover object-center"
        />
      </div>
    </section>
  );
}
