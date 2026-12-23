type MetaPixelParams = Record<string, string | number | string[]>;

type MetaPixelEvent =
  | "ViewContent"
  | "AddToCart"
  | "InitiateCheckout"
  | "Purchase";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export function parseMetaPrice(price: string) {
  const value = Number(price.replace(/[^0-9.]/g, ""));
  return Number.isFinite(value) ? value : 0;
}

export function trackMetaEvent(event: MetaPixelEvent, params: MetaPixelParams) {
  if (typeof window === "undefined") return;
  window.fbq?.("track", event, params);
}
