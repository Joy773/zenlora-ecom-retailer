export const deliveryFees = { dhaka: 70, outsideDhaka: 130 } as const;

export const deliverySummary =
  `Delivery costs ৳${deliveryFees.dhaka} in Dhaka and ৳${deliveryFees.outsideDhaka} outside Dhaka.`;

export function getDeliveryFee(city: string): number | null {
  const normalizedCity = city.trim().toLowerCase();
  if (!normalizedCity) return null;

  return normalizedCity === "dhaka" || normalizedCity === "ঢাকা"
    ? deliveryFees.dhaka
    : deliveryFees.outsideDhaka;
}
