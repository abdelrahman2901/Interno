export type LandingStat = {
  id: string;
  label: string;
  /** Numeric value used for count-up */
  value: number;
  suffix?: string;
  decimals?: number;
};

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Placeholder live-looking metrics for the landing page.
 * Replace the body with real API calls when ready, keep the return shape.
 */
export function getStats(): LandingStat[] {
  return [
    {
      id: "requests",
      label: "Orders fulfilled",
      value: rand(8420, 18480),
      suffix: "+",
    },
    {
      id: "latency",
      label: "Avg. checkout time",
      value: Number((Math.random() * 1.4 + 0.8).toFixed(1)),
      suffix: "s",
      decimals: 1,
    },
    {
      id: "satisfaction",
      label: "Satisfaction rate",
      value: Number((Math.random() * 4 + 94).toFixed(1)),
      suffix: "%",
      decimals: 1,
    },
    {
      id: "sessions",
      label: "Active shoppers",
      value: rand(210, 980),
    },
  ];
}

export function getTrustedUserCount() {
  return rand(11240, 14880);
}
