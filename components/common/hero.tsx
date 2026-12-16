import Image from "next/image";

const desktopHero = {
  src: "/hero/skincare-desktop.jpg",
  alt: "Zenlora Skincare with the message Achieving healthy, beautiful skin over skincare bottles behind a rain-speckled window.",
};

export default function Hero() {
  return (
    <section
      aria-label="Zenlora skincare feature"
      className="relative aspect-[2416/3430] w-full max-h-[calc(100svh-var(--site-header-height,4.5625rem))] bg-[#9A7256] md:aspect-video"
    >
      <Image
        src={desktopHero.src}
        alt={desktopHero.alt}
        fill
        className="hidden object-cover object-[center_20%] md:block"
        preload
        sizes="100vw"
      />

      <video
        className="absolute inset-0 h-full w-full object-contain md:hidden"
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        aria-label="Zenlora skincare collection"
      >
        <source src="/hero/skincare-mobile.mp4" type="video/mp4" />
      </video>
    </section>
  );
}
