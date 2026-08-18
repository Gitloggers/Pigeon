import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { calculateDelivery } from "@/lib/pigeon-physics";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { receiverId, content } = await req.json();

  if (!receiverId || !content) {
    return NextResponse.json(
      { error: "Receiver and content required" },
      { status: 400 }
    );
  }

  const [sender] = await db
    .select()
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1);

  if (!sender || sender.latitude == null || sender.longitude == null) {
    return NextResponse.json(
      { error: "Set your location first" },
      { status: 400 }
    );
  }

  const [receiver] = await db
    .select()
    .from(users)
    .where(eq(users.id, receiverId))
    .limit(1);

  if (!receiver || receiver.latitude == null || receiver.longitude == null) {
    return NextResponse.json(
      { error: "Recipient hasn't set location" },
      { status: 400 }
    );
  }

  const delivery = calculateDelivery(
    content,
    sender.latitude,
    sender.longitude,
    receiver.latitude,
    receiver.longitude
  );

  return NextResponse.json({ delivery });
}
