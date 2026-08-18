import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { latitude, longitude, locationName } = await req.json();

  if (latitude == null || longitude == null) {
    return NextResponse.json(
      { error: "Latitude and longitude required" },
      { status: 400 }
    );
  }

  await db
    .update(users)
    .set({ latitude, longitude, locationName: locationName || null })
    .where(eq(users.id, session.userId));

  return NextResponse.json({ ok: true });
}
