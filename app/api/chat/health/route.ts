import { checkRedis } from "@/lib/chat/budget";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/chat/health: is the chat's daily-count database reachable?
// Also the target of the daily cron in vercel.json, which keeps the free
// Upstash database active. It writes one small key and never calls Claude.
export async function GET() {
  const database = await checkRedis();
  return Response.json(
    { database, checkedAt: new Date().toISOString() },
    {
      status: database === "connected" ? 200 : 503,
      headers: { "Cache-Control": "no-store" },
    }
  );
}
