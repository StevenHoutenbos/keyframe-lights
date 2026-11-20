import { describe, expect, it } from "vitest";

import { parseHoldMinutes } from "../src/util";

describe("parseHoldMinutes (Manual Hold release, #62)", () => {
  it("accepts 0 (never) and every whole number of minutes up to 1440", () => {
    expect(parseHoldMinutes("0")).toBe(0);
    expect(parseHoldMinutes("1")).toBe(1);
    expect(parseHoldMinutes("12")).toBe(12);
    expect(parseHoldMinutes("1440")).toBe(1440);
  });

  it("ignores surrounding spaces", () => {
    expect(parseHoldMinutes(" 15 ")).toBe(15);
  });

  it.each(["1441", "99999", "-1", "1.5", "1e3", "abc", "", "5 min"])("refuses %j", (raw) => {
    expect(parseHoldMinutes(raw)).toBeNull();
  });
});
