import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Players/Roster
export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nickname: text("nickname"),
  overall: integer("overall").notNull().default(50),
  status: text("status").notNull().default("Active"), // Active, Injured, Inactive
  role: text("role").default("Face"), // Face, Heel, Tweener
  avatar: text("avatar"),
  // Attributes
  inRing: integer("in_ring").default(50),
  charisma: integer("charisma").default(50),
  technique: integer("technique").default(50),
  psychology: integer("psychology").default(50),
  brawl: integer("brawl").default(50),
  aerial: integer("aerial").default(50),
  stamina: integer("stamina").default(50),
  power: integer("power").default(50),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPlayerSchema = createInsertSchema(players).omit({ id: true, createdAt: true });
export type Player = typeof players.$inferSelect;
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;

// Titles/Championships
export const titles = pgTable("titles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  prestige: integer("prestige").default(0),
  holderId: integer("holder_id"), // Can be null if vacant
  imageUrl: text("image_url"),
});

export const insertTitleSchema = createInsertSchema(titles).omit({ id: true });
export type Title = typeof titles.$inferSelect;
export type InsertTitle = z.infer<typeof insertTitleSchema>;

// Events (Calendar)
export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  date: timestamp("date").notNull(),
  type: text("type").notNull(), // Show, PPV, etc.
  description: text("description"),
});

export const insertEventSchema = createInsertSchema(events).omit({ id: true });
export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;

// Logs/History
export const logs = pgTable("logs", {
  id: serial("id").primaryKey(),
  message: text("message").notNull(),
  type: text("type").default("info"), // info, success, warning, error
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertLogSchema = createInsertSchema(logs).omit({ id: true, createdAt: true });
export type Log = typeof logs.$inferSelect;
export type InsertLog = z.infer<typeof insertLogSchema>;
