import { pgTable, text, serial, integer, boolean, timestamp, date, jsonb } from "drizzle-orm/pg-core";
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
// PLAYERS - Full roster with 40+ attributes
// ============================================
export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  
  // Basic Info
  name: text("name").notNull(),
  nationality: text("nationality").default("England"),
  birthplace: text("birthplace"),
  birthday: date("birthday"),
  debut: date("debut"),
  plannedRetirement: date("planned_retirement"),
  hand: text("hand").default("R"),
  notes: text("notes"),
  avatar: text("avatar"),
  status: text("status").notNull().default("Active"),
  
  // Career Stats
  overall: integer("overall").notNull().default(50),
  ranking: integer("ranking").default(999),
  prizeMoney: integer("prize_money").default(0),
  
  // SCORING ATTRIBUTES
  scoringPower: integer("scoring_power").default(50),
  triplePrecision: integer("triple_precision").default(50),
  throwConsistency: integer("throw_consistency").default(50),
  firstDart: integer("first_dart").default(50),
  tempoStability: integer("tempo_stability").default(50),
  
  // CHECKOUT ATTRIBUTES
  doubleRate: integer("double_rate").default(50),
  keyDoubles: integer("key_doubles").default(50),
  checkoutIQ: integer("checkout_iq").default(50),
  highFinish: integer("high_finish").default(50),
  matchDart: integer("match_dart").default(50),
  
  // MENTAL ATTRIBUTES
  nerves: integer("nerves").default(50),
  focus: integer("focus").default(50),
  momentum: integer("momentum").default(50),
  resilience: integer("resilience").default(50),
  confidence: integer("confidence").default(50),
  preparation: integer("preparation").default(50),
  
  // PHYSICAL ATTRIBUTES
  stamina: integer("stamina").default(50),
  adaptability: integer("adaptability").default(50),
  rhythmRead: integer("rhythm_read").default(50),
  stage: integer("stage").default(50),
  trainingDiscipline: integer("training_discipline").default(50),
  injuryResistance: integer("injury_resistance").default(50),
  formStability: integer("form_stability").default(50),
  experience: integer("experience").default(50),
  professionalism: integer("professionalism").default(50),
  
  // SPECIAL TRAITS (Boolean-like attributes)
  clutchPlayer: integer("clutch_player").default(50),
  fastStarter: integer("fast_starter").default(50),
  comebackMentality: integer("comeback_mentality").default(50),
  crowdPlayer: integer("crowd_player").default(50),
  rhythmBreaker: integer("rhythm_breaker").default(50),
  streaky: integer("streaky").default(50),
  tvPerformer: integer("tv_performer").default(50),
  bigStageChoker: integer("big_stage_choker").default(50),
  
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPlayerSchema = createInsertSchema(players).omit({ id: true, createdAt: true }).extend({
  nationality: z.string().optional().default("England"),
  birthplace: z.string().optional().nullable(),
  birthday: z.string().optional().nullable(),
  debut: z.string().optional().nullable(),
  plannedRetirement: z.string().optional().nullable(),
  hand: z.string().optional().default("R"),
  notes: z.string().optional().nullable(),
  avatar: z.string().optional().nullable(),
  ranking: z.number().optional().default(999),
  prizeMoney: z.number().optional().default(0),
  // Scoring
  scoringPower: z.number().optional().default(50),
  triplePrecision: z.number().optional().default(50),
  throwConsistency: z.number().optional().default(50),
  firstDart: z.number().optional().default(50),
  tempoStability: z.number().optional().default(50),
  // Checkout
  doubleRate: z.number().optional().default(50),
  keyDoubles: z.number().optional().default(50),
  checkoutIQ: z.number().optional().default(50),
  highFinish: z.number().optional().default(50),
  matchDart: z.number().optional().default(50),
  // Mental
  nerves: z.number().optional().default(50),
  focus: z.number().optional().default(50),
  momentum: z.number().optional().default(50),
  resilience: z.number().optional().default(50),
  confidence: z.number().optional().default(50),
  preparation: z.number().optional().default(50),
  // Physical
  stamina: z.number().optional().default(50),
  adaptability: z.number().optional().default(50),
  rhythmRead: z.number().optional().default(50),
  stage: z.number().optional().default(50),
  trainingDiscipline: z.number().optional().default(50),
  injuryResistance: z.number().optional().default(50),
  formStability: z.number().optional().default(50),
  experience: z.number().optional().default(50),
  professionalism: z.number().optional().default(50),
  // Special Traits
  clutchPlayer: z.number().optional().default(50),
  fastStarter: z.number().optional().default(50),
  comebackMentality: z.number().optional().default(50),
  crowdPlayer: z.number().optional().default(50),
  rhythmBreaker: z.number().optional().default(50),
  streaky: z.number().optional().default(50),
  tvPerformer: z.number().optional().default(50),
  bigStageChoker: z.number().optional().default(50),
});
export type Player = typeof players.$inferSelect;
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;

// ============================================
// EVENTS - Tournaments & Shows
// ============================================
// Round structure type for multi-day tournaments
// Example: [{ round: "Round 1", startDate: "2010-12-16", endDate: "2010-12-23", format: "Best of 5", matchesPerDay: 8 }]
export type RoundSchedule = {
  round: string;
  startDate: string;
  endDate: string;
  format: string;
  matchesPerDay?: number;
  participants?: number;      // Anzahl Spieler die in dieser Runde starten
  qualifySpots?: number;      // Anzahl Plaetze die in die naechste Runde qualifizieren (fuer Vorrunden)
  seededPlayers?: number;     // Anzahl gesetzte Spieler (Seeds)
  unseededPlayers?: number;   // Anzahl ungesetzte Spieler
};

export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull().default("Major"),
  venue: text("venue"),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  prizeMoney: integer("prize_money").default(0),
  prizeStructure: jsonb("prize_structure").$type<Record<string, number>>(),
  participants: integer("participants").default(64),
  roundStructure: jsonb("round_structure").$type<RoundSchedule[]>(),
  image: text("image"),
  status: text("status").default("Upcoming"),
  description: text("description"),
  titleId: integer("title_id"), // Link to the title this event awards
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

// ============================================
// TITLES - Championship titles (PDC World Champion, etc.)
// ============================================
export const titles = pgTable("titles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  shortName: text("short_name"),
  category: text("category").default("Major"), // Major, TV, Pro Tour, Minor
  prestige: integer("prestige").default(50), // 0-100 how prestigious is this title
  description: text("description"),
  image: text("image"), // Title logo/badge
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTitleSchema = createInsertSchema(titles).omit({ id: true, createdAt: true });
export type Title = typeof titles.$inferSelect;
export type InsertTitle = z.infer<typeof insertTitleSchema>;

// ============================================
// TITLE HISTORY - Track who held which title when
// ============================================
export const titleHistory = pgTable("title_history", {
  id: serial("id").primaryKey(),
  titleId: integer("title_id").notNull(),
  eventId: integer("event_id"), // Which event was this title won at
  playerId: integer("player_id").notNull(), // The winner
  wonDate: date("won_date").notNull(), // When they won it
  lostDate: date("lost_date"), // When they lost it (null = current holder)
  defenses: integer("defenses").default(0), // How many times they defended it
  notes: text("notes"),
});

export const insertTitleHistorySchema = createInsertSchema(titleHistory).omit({ id: true });
export type TitleHistory = typeof titleHistory.$inferSelect;
export type InsertTitleHistory = z.infer<typeof insertTitleHistorySchema>;
