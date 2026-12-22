import { describe, expect, it } from "vitest";
import { clockOffset } from "./server-clock";

describe("clockOffset", () => {
  const header = "Tue, 22 Dec 2026 12:00:00 GMT";
  const server = Date.parse(header);

  it("corrects a device clock that runs two minutes ahead", () => {
    const sentAt = server + 120_000;
    expect(clockOffset(header, sentAt, sentAt)).toBe(-119_500);
  });

  it("returns null without a usable Date header", () => {
    expect(clockOffset(null, 0, 0)).toBeNull();
    expect(clockOffset("not a date", 0, 0)).toBeNull();
  });
});
