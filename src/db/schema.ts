import {
  pgTable,
  text,
  timestamp,
  doublePrecision,
  integer,
  boolean,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  username: varchar("username", { length: 50 }).notNull().unique(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  displayName: varchar("display_name", { length: 100 }).notNull(),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  locationName: text("location_name"),
  avatarColor: varchar("avatar_color", { length: 7 }).default("#8B6914"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  lastSeen: timestamp("last_seen").defaultNow().notNull(),
});

export const messages = pgTable("messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  senderId: uuid("sender_id")
    .notNull()
    .references(() => users.id),
  receiverId: uuid("receiver_id")
    .notNull()
    .references(() => users.id),
  content: text("content").notNull(),
  charCount: integer("char_count").notNull(),
  paperCount: integer("paper_count").notNull(),
  paperWeightGrams: doublePrecision("paper_weight_grams").notNull(),
  distanceKm: doublePrecision("distance_km").notNull(),
  pigeonSpeedKmh: doublePrecision("pigeon_speed_kmh").notNull(),
  deliveryTimeMinutes: doublePrecision("delivery_time_minutes").notNull(),
  sentAt: timestamp("sent_at").defaultNow().notNull(),
  deliveredAt: timestamp("delivered_at").notNull(),
  isDelivered: boolean("is_delivered").default(false).notNull(),
  isRead: boolean("is_read").default(false).notNull(),
  senderLat: doublePrecision("sender_lat").notNull(),
  senderLng: doublePrecision("sender_lng").notNull(),
  receiverLat: doublePrecision("receiver_lat").notNull(),
  receiverLng: doublePrecision("receiver_lng").notNull(),
});

export const conversations = pgTable("conversations", {
  id: uuid("id").defaultRandom().primaryKey(),
  user1Id: uuid("user1_id")
    .notNull()
    .references(() => users.id),
  user2Id: uuid("user2_id")
    .notNull()
    .references(() => users.id),
  lastMessageAt: timestamp("last_message_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
