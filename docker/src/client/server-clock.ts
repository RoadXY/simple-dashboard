import React from "react";

/**
 * Popup expiry times come from the server side, while a wall tablet's own clock can
 * be minutes off. Countdowns therefore use the server's time, taken from the HTTP
 * `Date` header (one second precision), and not the clock of the device.
 */
export function clockOffset(dateHeader: string | null, sentAt: number, receivedAt: number): number | null {
  const serverTime = dateHeader ? Date.parse(dateHeader) : Number.NaN;
  if (Number.isNaN(serverTime)) return null;
  // The header drops milliseconds (+500 on average) and was written about halfway through the request.
  return serverTime + 500 - (sentAt + receivedAt) / 2;
}

/** Current server time, updated every second. `null` until the server has answered. */
export function useServerNow(): number | null {
  const [offset, setOffset] = React.useState<number | null>(null);
  const [deviceNow, setDeviceNow] = React.useState(() => Date.now());

  React.useEffect(() => {
    const timer = window.setInterval(() => setDeviceNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    const sentAt = Date.now();
    void fetch("/api/health/live", { cache: "no-store" })
      .then((response) => {
        const measured = clockOffset(response.headers.get("date"), sentAt, Date.now());
        if (!cancelled) setOffset(measured);
      })
      // Without a measurement there is no countdown; the server still closes the popup at expiry.
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, []);

  return offset === null ? null : deviceNow + offset;
}
