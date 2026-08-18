import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/db";
import { conversations, users, messages } from "@/db/schema";
import { eq, or, and, desc, ne, lte } from "drizzle-orm";
import { sql } from "drizzle-orm";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();

  // Update delivered status
  await db
    .update(messages)
    .set({ isDelivered: true })
    .where(
      and(
        eq(messages.isDelivered, false),
        lte(messages.deliveredAt, now)
      )
    );

  // Get conversations
  const convos = await db
    .select()
    .from(conversations)
    .where(
      or(
        eq(conversations.user1Id, session.userId),
        eq(conversations.user2Id, session.userId)
      )
    )
    .orderBy(desc(conversations.lastMessageAt));

  // Enrich with user info and last message
  const enriched = await Promise.all(
    convos.map(async (convo) => {
      const otherUserId =
        convo.user1Id === session.userId ? convo.user2Id : convo.user1Id;

      const [otherUser] = await db
        .select({
          id: users.id,
          username: users.username,
          displayName: users.displayName,
          avatarColor: users.avatarColor,
          locationName: users.locationName,
        })
        .from(users)
        .where(eq(users.id, otherUserId))
        .limit(1);

      // Get last delivered message
      const [lastMsg] = await db
        .select()
        .from(messages)
        .where(
          and(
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
        )
        .orderBy(desc(messages.sentAt))
        .limit(1);

      // Count unread messages
      const [unreadResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(messages)
        .where(
          and(
            eq(messages.senderId, otherUserId),
            eq(messages.receiverId, session.userId),
            eq(messages.isDelivered, true),
            eq(messages.isRead, false)
          )
        );

      // Count in-flight messages (sent to me, not yet delivered)
      const [inFlightResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(messages)
        .where(
          and(
            eq(messages.senderId, otherUserId),
            eq(messages.receiverId, session.userId),
            eq(messages.isDelivered, false)
          )
        );

      return {
        id: convo.id,
        otherUser,
        lastMessage: lastMsg || null,
        unreadCount: unreadResult?.count || 0,
        inFlightCount: inFlightResult?.count || 0,
        lastMessageAt: convo.lastMessageAt,
      };
    })
  );

  return NextResponse.json({ conversations: enriched });
}
