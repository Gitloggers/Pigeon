import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/db";
import { users, messages, conversations } from "@/db/schema";
import { eq, and, or } from "drizzle-orm";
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

  if (content.length > 30000) {
    return NextResponse.json(
      { error: "Message too long (max 30,000 characters)" },
      { status: 400 }
    );
  }

  // Get sender info
  const [sender] = await db
    .select()
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1);

  if (!sender || sender.latitude == null || sender.longitude == null) {
    return NextResponse.json(
      { error: "Please set your location first" },
      { status: 400 }
    );
  }

  // Get receiver info
  const [receiver] = await db
    .select()
    .from(users)
    .where(eq(users.id, receiverId))
    .limit(1);

  if (!receiver) {
    return NextResponse.json(
      { error: "Recipient not found" },
      { status: 404 }
    );
  }

  if (receiver.latitude == null || receiver.longitude == null) {
    return NextResponse.json(
      { error: "Recipient hasn't set their location yet" },
      { status: 400 }
    );
  }

  // Calculate pigeon delivery
  const delivery = calculateDelivery(
    content,
    sender.latitude,
    sender.longitude,
    receiver.latitude,
    receiver.longitude
  );

  if (!delivery.canDeliver) {
    return NextResponse.json(
      { error: delivery.rejectionReason },
      { status: 400 }
    );
  }

  const now = new Date();

  // Create message
  const [message] = await db
    .insert(messages)
    .values({
      senderId: session.userId,
      receiverId,
      content,
      charCount: delivery.charCount,
      paperCount: delivery.paperCount,
      paperWeightGrams: delivery.totalWeightGrams,
      distanceKm: delivery.distanceKm,
      pigeonSpeedKmh: delivery.pigeonSpeedKmh,
      deliveryTimeMinutes: delivery.deliveryTimeMinutes,
      sentAt: now,
      deliveredAt: delivery.deliveredAt,
      isDelivered: false,
      isRead: false,
      senderLat: sender.latitude,
      senderLng: sender.longitude,
      receiverLat: receiver.latitude,
      receiverLng: receiver.longitude,
    })
    .returning();

  // Upsert conversation
  const existingConvo = await db
    .select()
    .from(conversations)
    .where(
      or(
        and(
          eq(conversations.user1Id, session.userId),
          eq(conversations.user2Id, receiverId)
        ),
        and(
          eq(conversations.user1Id, receiverId),
          eq(conversations.user2Id, session.userId)
        )
      )
    )
    .limit(1);

  if (existingConvo.length === 0) {
    await db.insert(conversations).values({
      user1Id: session.userId,
      user2Id: receiverId,
      lastMessageAt: now,
    });
  } else {
    await db
      .update(conversations)
      .set({ lastMessageAt: now })
      .where(eq(conversations.id, existingConvo[0].id));
  }

  return NextResponse.json({
    message: {
      id: message.id,
      ...delivery,
    },
  });
}
