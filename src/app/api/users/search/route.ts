import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import { ilike, ne, and } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const query = req.nextUrl.searchParams.get("q") || "";

  if (query.length < 2) {
    return NextResponse.json({ users: [] });
  }

  const results = await db
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      latitude: users.latitude,
      longitude: users.longitude,
      locationName: users.locationName,
      avatarColor: users.avatarColor,
    })
    .from(users)
    .where(
      and(
        ne(users.id, session.userId),
        ilike(users.username, `%${query}%`)
      )
    )
    .limit(10);

  return NextResponse.json({ users: results });
}
