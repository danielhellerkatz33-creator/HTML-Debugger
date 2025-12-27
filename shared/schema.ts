import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Players/Roster
export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nickname: text("nickname"),
  nationality: text("nationality"),
  billedFrom: text("billed_from"),
  birthplace: text("birthplace"),
  age: integer("age"),
  hand: text("hand").default("R"),
  overall: integer("overall").notNull().default(50),
  status: text("status").notNull().default("Active"),
  role: text("role").default("Face"),
  avatar: text("avatar"),
  momentum: integer("momentum").default(50),
  // Skills
  scoringPower: integer("scoring_power").default(50),
  triplePrecision: integer("triple_precision").default(50),
  throwConsistency: integer("throw_consistency").default(50),
  firstDart: integer("first_dart").default(50),
  tempoStability: integer("tempo_stability").default(50),
  doubleRate: integer("double_rate").default(50),
  keyDoubles: integer("key_doubles").default(50),
  checkoutIQ: integer("checkout_iq").default(50),
  highFinish: integer("high_finish").default(50),
  matchdart: integer("matchdart").default(50),
  nerves: integer("nerves").default(50),
  focus: integer("focus").default(50),
  resilience: integer("resilience").default(50),
  confidence: integer("confidence").default(50),
  preparation: integer("preparation").default(50),
  stamina: integer("stamina").default(50),
  adaptability: integer("adaptability").default(50),
  rhythmRead: integer("rhythm_read").default(50),
  stage: integer("stage").default(50),
  power: integer("power").default(50),
  experience: integer("experience").default(50),
  professionalism: integer("professionalism").default(50),
  trainingDiscipline: integer("training_discipline").default(50),
  injuryResistance: integer("injury_resistance").default(50),
  formStability: integer("form_stability").default(50),
  notes: text("notes"),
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
  holderId: integer("holder_id"),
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
  type: text("type").notNull(),
  description: text("description"),
});

export const insertEventSchema = createInsertSchema(events).omit({ id: true });
export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;

// Logs/History
export const logs = pgTable("logs", {
  id: serial("id").primaryKey(),
  message: text("message").notNull(),
  type: text("type").default("info"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertLogSchema = createInsertSchema(logs).omit({ id: true, createdAt: true });
export type Log = typeof logs.$inferSelect;
export type InsertLog = z.infer<typeof insertLogSchema>;
