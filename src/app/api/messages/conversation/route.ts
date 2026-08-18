import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/db";
import { messages, users } from "@/db/schema";
import { eq, and, or, desc, lte } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const otherUserId = req.nextUrl.searchParams.get("userId");
  if (!otherUserId) {
    return NextResponse.json(
      { error: "userId param required" },
      { status: 400 }
    );
  }

  const now = new Date();

  // Update delivered status for messages that have arrived
  await db
    .update(messages)
    .set({ isDelivered: true })
    .where(
      and(
        eq(messages.isDelivered, false),
        lte(messages.deliveredAt, now)
      )
    );

  // Get all messages between the two users
  const allMessages = await db
    .select({
      id: messages.id,
      senderId: messages.senderId,
      receiverId: messages.receiverId,
      content: messages.content,
      charCount: messages.charCount,
      paperCount: messages.paperCount,
      paperWeightGrams: messages.paperWeightGrams,
      distanceKm: messages.distanceKm,
      pigeonSpeedKmh: messages.pigeonSpeedKmh,
      deliveryTimeMinutes: messages.deliveryTimeMinutes,
      sentAt: messages.sentAt,
      deliveredAt: messages.deliveredAt,
      isDelivered: messages.isDelivered,
      isRead: messages.isRead,
      senderLat: messages.senderLat,
      senderLng: messages.senderLng,
      receiverLat: messages.receiverLat,
      receiverLng: messages.receiverLng,
    })
    .from(messages)
    .where(
      or(
        and(
          eq(messages.senderId, session.userId),
          eq(messages.receiverId, otherUserId)
        ),
        and(
          eq(messages.senderId, otherUserId),
          eq(messages.receiverId, session.userId)
        )
      )
    )
    .orderBy(messages.sentAt);

  // Mark messages as read
  await db
    .update(messages)
    .set({ isRead: true })
    .where(
      and(
        eq(messages.receiverId, session.userId),
        eq(messages.senderId, otherUserId),
        eq(messages.isDelivered, true),
        eq(messages.isRead, false)
      )
    );

  // Get the other user's info
  const [otherUser] = await db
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
    .where(eq(users.id, otherUserId))
    .limit(1);

  return NextResponse.json({ messages: allMessages, otherUser });
}
