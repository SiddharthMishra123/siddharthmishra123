import type { Config } from "@netlify/functions";
import { db } from "../../db/index.js";
import { highScores } from "../../db/schema.js";
import { desc } from "drizzle-orm";

export default async (req: Request) => {
  if (req.method === "GET") {
    const rows = await db
      .select()
      .from(highScores)
      .orderBy(desc(highScores.score))
      .limit(1);
    const best = rows[0]?.score ?? 0;
    return Response.json({ high_score: best });
  }

  if (req.method === "POST") {
    const { score } = await req.json();
    if (typeof score !== "number" || score < 0) {
      return new Response("Invalid score", { status: 400 });
    }
    const [row] = await db
      .insert(highScores)
      .values({ score })
      .returning();
    return Response.json({ high_score: row.score }, { status: 201 });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = {
  path: "/api/high-score",
};
