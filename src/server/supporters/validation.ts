import { z } from "zod";
import { isNepaliMobile, normalizePhone } from "@/server/auth/phone";

export const playerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  pos: z.enum(["GK", "DEF", "MID", "FWD"]),
  no: z.number().int().min(1).max(99),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  phone: z.string().trim().optional().refine((v) => !v || isNepaliMobile(v), "phone").transform((v) => (v ? normalizePhone(v) : undefined)),
});

export const squadSchema = z
  .object({
    tournamentSlug: z.string().min(1),
    club: z.union([z.object({ slug: z.string().min(1) }), z.object({ newName: z.string().trim().min(3).max(80) })]),
    players: z.array(playerSchema).min(5).max(12),
    gateway: z.enum(["khalti", "esewa"]),
    locale: z.enum(["en", "ne"]),
  })
  .superRefine((v, ctx) => {
    if (!v.players.some((p) => p.pos === "GK")) ctx.addIssue({ code: "custom", message: "gk", path: ["players"] });
    const nos = v.players.map((p) => p.no);
    if (new Set(nos).size !== nos.length) ctx.addIssue({ code: "custom", message: "jersey", path: ["players"] });
  });

export const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
export const shortCode = (s: string) => (s.match(/\b[A-Za-z]/g) ?? ["C", "L", "B"]).join("").toUpperCase().slice(0, 3).padEnd(3, "X");
