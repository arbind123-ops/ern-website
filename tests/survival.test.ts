import { describe, expect, it } from "vitest";
import { pickEliminated } from "@/server/jobs/survival";

const s = (entryId: string, points: number, transferCost = 0, transfers = 0) => ({ entryId, points, transferCost, transfers });

describe("survival elimination", () => {
  it("eliminates the lowest net score", () => {
    expect(pickEliminated([s("a", 60), s("b", 45), s("c", 70)])).toEqual(["b"]);
  });
  it("counts hits against the score", () => {
    expect(pickEliminated([s("a", 60, 8, 3), s("b", 55)])).toEqual(["a"]);
  });
  it("on a tie, more transfers goes out", () => {
    expect(pickEliminated([s("a", 40, 0, 2), s("b", 40, 0, 1), s("c", 70)])).toEqual(["a"]);
  });
  it("on a full tie, all tied go out", () => {
    expect(pickEliminated([s("a", 40, 0, 1), s("b", 40, 0, 1), s("c", 70)]).sort()).toEqual(["a", "b"]);
  });
  it("never eliminates everyone or the last survivor", () => {
    expect(pickEliminated([s("a", 40), s("b", 40)])).toEqual([]);
    expect(pickEliminated([s("a", 10)])).toEqual([]);
  });
});
