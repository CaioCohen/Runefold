import { parseHealth } from "./health";

describe("parseHealth", () => {
  it("parses health and arithmetic on the current value", () => {
    expect(parseHealth("20-5/40")).toEqual({ current: 15, max: 40 });
    expect(parseHealth(" 10 + 5 - 2 / 40 ")).toEqual({ current: 13, max: 40 });
    expect(parseHealth("0/0")).toEqual({ current: 0, max: 0 });
  });

  it("rejects invalid and negative values without evaluating code", () => {
    for (const input of ["-1/40", "5-6/40", "1/-2", "1/2+3", "1/0/2", "alert(1)/2", "1e999/1", "/4"]) {
      expect(parseHealth(input)).toBeNull();
    }
  });
});
