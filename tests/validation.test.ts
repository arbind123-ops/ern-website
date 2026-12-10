import { describe, expect, it } from "vitest";
import { isNepaliMobile, normalizePhone } from "@/server/auth/phone";
import { shortCode, slugify, squadSchema } from "@/server/supporters/validation";

describe("phone", () => {
  it("accepts 97/98 numbers with or without +977", () => {
    expect(isNepaliMobile("9841234567")).toBe(true);
    expect(isNepaliMobile("+977 984-123-4567")).toBe(true);
    expect(normalizePhone("+9779741234567")).toBe("9741234567");
  });
  it("rejects others", () => {
    expect(isNepaliMobile("12345")).toBe(false);
    expect(isNepaliMobile("9641234567")).toBe(false);
  });
});

const player = (no: number, pos: "GK" | "DEF" | "MID" | "FWD" = "MID") => ({ name: `Player ${no}`, pos, no, dob: "1999-01-01" });
const base = { tournamentSlug: "season-2", club: { slug: "barca-nepal" }, gateway: "khalti" as const, locale: "en" as const };

describe("squad rules", () => {
  it("accepts 5-12 players with a GK and unique numbers", () => {
    expect(squadSchema.safeParse({ ...base, players: [player(1, "GK"), player(2), player(3), player(4), player(5)] }).success).toBe(true);
  });
  it("requires a goalkeeper", () => {
    const r = squadSchema.safeParse({ ...base, players: [1, 2, 3, 4, 5].map((n) => player(n)) });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).toBe("gk");
  });
  it("rejects duplicate shirt numbers", () => {
    const r = squadSchema.safeParse({ ...base, players: [player(1, "GK"), player(2), player(2), player(4), player(5)] });
    expect(r.error?.issues[0].message).toBe("jersey");
  });
  it("rejects too few or too many players", () => {
    expect(squadSchema.safeParse({ ...base, players: [player(1, "GK")] }).success).toBe(false);
    expect(squadSchema.safeParse({ ...base, players: Array.from({ length: 13 }, (_, i) => player(i + 1, i ? "MID" : "GK")) }).success).toBe(false);
  });
  it("makes slugs and short codes for new clubs", () => {
    expect(slugify("Spurs Fans Nepal!")).toBe("spurs-fans-nepal");
    expect(shortCode("Everton Fans Nepal")).toBe("EFN");
  });
});
