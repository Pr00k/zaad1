import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("native shell safety", () => {
  it("loads only the published HTTPS app without permitting mixed content", () => {
    const config = JSON.parse(readFileSync("mobile/capacitor.config.json", "utf8"));
    expect(config.server.url).toBe("https://zaad1.lovable.app");
    expect(config.server.cleartext).toBe(false);
    expect(config.android.allowMixedContent).toBe(false);
  });
});