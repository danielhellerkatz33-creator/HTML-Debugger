import { pgTable, text, serial, integer, boolean, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// ============================================
// SIMULATION STATE - The game clock
// ============================================
export const gameState = pgTable("game_state", {
  id: serial("id").primaryKey(),
  currentDate: date("current_date").notNull(),
  weekNumber: integer("week_number").default(1),
  season: integer("season").default(2011),
});

export const insertGameStateSchema = createInsertSchema(gameState).omit({ id: true });
export type GameState = typeof gameState.$inferSelect;
export type InsertGameState = z.infer<typeof insertGameStateSchema>;

// ============================================
// PLAYERS - Full roster with 20+ attributes
// ============================================
export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nickname: text("nickname"),
  nationality: text("nationality").default("England"),
  birthYear: integer("birth_year"),
  hand: text("hand").default("R"),
  walkOn: text("walk_on"),
  status: text("status").notNull().default("Active"),
  avatar: text("avatar"),
  
  overall: integer("overall").notNull().default(50),
  ranking: integer("ranking").default(999),
  prizeMoney: integer("prize_money").default(0),
  
  scoringPower: integer("scoring_power").default(50),
  triplePrecision: integer("triple_precision").default(50),
  throwConsistency: integer("throw_consistency").default(50),
  firstDart: integer("first_dart").default(50),
  tempoStability: integer("tempo_stability").default(50),
  
  doubleRate: integer("double_rate").default(50),
  keyDoubles: integer("key_doubles").default(50),
  checkoutIQ: integer("checkout_iq").default(50),
  highFinish: integer("high_finish").default(50),
  matchDart: integer("match_dart").default(50),
  
  nerves: integer("nerves").default(50),
  focus: integer("focus").default(50),
  resilience: integer("resilience").default(50),
  confidence: integer("confidence").default(50),
  clutch: integer("clutch").default(50),
  
  stamina: integer("stamina").default(50),
  experience: integer("experience").default(50),
  form: integer("form").default(50),
  momentum: integer("momentum").default(50),
  
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPlayerSchema = createInsertSchema(players).omit({ id: true, createdAt: true }).extend({
  nickname: z.string().optional().nullable(),
  nationality: z.string().optional().default("England"),
  birthYear: z.number().optional().nullable(),
  hand: z.string().optional().default("R"),
  walkOn: z.string().optional().nullable(),
  avatar: z.string().optional().nullable(),
  ranking: z.number().optional().default(999),
  prizeMoney: z.number().optional().default(0),
  scoringPower: z.number().optional().default(50),
  triplePrecision: z.number().optional().default(50),
  throwConsistency: z.number().optional().default(50),
  firstDart: z.number().optional().default(50),
  tempoStability: z.number().optional().default(50),
  doubleRate: z.number().optional().default(50),
  keyDoubles: z.number().optional().default(50),
  checkoutIQ: z.number().optional().default(50),
  highFinish: z.number().optional().default(50),
  matchDart: z.number().optional().default(50),
  nerves: z.number().optional().default(50),
  focus: z.number().optional().default(50),
  resilience: z.number().optional().default(50),
  confidence: z.number().optional().default(50),
  clutch: z.number().optional().default(50),
  stamina: z.number().optional().default(50),
  experience: z.number().optional().default(50),
  form: z.number().optional().default(50),
  momentum: z.number().optional().default(50),
});
export type Player = typeof players.$inferSelect;
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;

// ============================================
// EVENTS - Tournaments & Shows
// ============================================
export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull().default("Major"),
  venue: text("venue"),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  prizeMoney: integer("prize_money").default(0),
  status: text("status").default("Upcoming"),
  description: text("description"),
});

export const insertEventSchema = createInsertSchema(events).omit({ id: true });
export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;

// ============================================
// MATCHES - Individual match results
// ============================================
export const matches = pgTable("matches", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id"),
  round: text("round"),
  player1Id: integer("player1_id"),
  player2Id: integer("player2_id"),
  player1Score: integer("player1_score"),
  player2Score: integer("player2_score"),
  winnerId: integer("winner_id"),
  matchDate: date("match_date"),
  status: text("status").default("Scheduled"),
});

export const insertMatchSchema = createInsertSchema(matches).omit({ id: true });
export type Match = typeof matches.$inferSelect;
export type InsertMatch = z.infer<typeof insertMatchSchema>;

// ============================================
// ACTIVITY LOG - Game history
// ============================================
export const logs = pgTable("logs", {
  id: serial("id").primaryKey(),
  message: text("message").notNull(),
  type: text("type").default("info"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertLogSchema = createInsertSchema(logs).omit({ id: true, createdAt: true });
export type Log = typeof logs.$inferSelect;
export type InsertLog = z.infer<typeof insertLogSchema>;
