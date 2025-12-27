import { players, events, logs, matches, gameState, type Player, type InsertPlayer, type Event, type InsertEvent, type Log, type InsertLog, type Match, type InsertMatch, type GameState, type InsertGameState } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getGameState(): Promise<GameState | undefined>;
  initGameState(state: InsertGameState): Promise<GameState>;
  updateGameState(id: number, updates: Partial<InsertGameState>): Promise<GameState>;

  getPlayers(): Promise<Player[]>;
  getPlayer(id: number): Promise<Player | undefined>;
  createPlayer(player: InsertPlayer): Promise<Player>;
  updatePlayer(id: number, updates: Partial<InsertPlayer>): Promise<Player>;
  deletePlayer(id: number): Promise<void>;

  getEvents(): Promise<Event[]>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: number, updates: Partial<InsertEvent>): Promise<Event>;
  deleteEvent(id: number): Promise<void>;

  getMatches(): Promise<Match[]>;
  createMatch(match: InsertMatch): Promise<Match>;
  updateMatch(id: number, updates: Partial<InsertMatch>): Promise<Match>;

  getLogs(): Promise<Log[]>;
  createLog(log: InsertLog): Promise<Log>;
}

export class DatabaseStorage implements IStorage {
  async getGameState(): Promise<GameState | undefined> {
    const [state] = await db.select().from(gameState).limit(1);
    return state;
  }
  async initGameState(state: InsertGameState): Promise<GameState> {
    const [newState] = await db.insert(gameState).values(state).returning();
    return newState;
  }
  async updateGameState(id: number, updates: Partial<InsertGameState>): Promise<GameState> {
    const [updated] = await db.update(gameState).set(updates).where(eq(gameState.id, id)).returning();
    return updated;
  }

  async getPlayers(): Promise<Player[]> {
    return await db.select().from(players);
  }
  async getPlayer(id: number): Promise<Player | undefined> {
    const [player] = await db.select().from(players).where(eq(players.id, id));
    return player;
  }
  async createPlayer(player: InsertPlayer): Promise<Player> {
    const [newPlayer] = await db.insert(players).values(player).returning();
    return newPlayer;
  }
  async updatePlayer(id: number, updates: Partial<InsertPlayer>): Promise<Player> {
    const [updated] = await db.update(players).set(updates).where(eq(players.id, id)).returning();
    return updated;
  }
  async deletePlayer(id: number): Promise<void> {
    await db.delete(players).where(eq(players.id, id));
  }

  async getEvents(): Promise<Event[]> {
    return await db.select().from(events);
  }
  async createEvent(event: InsertEvent): Promise<Event> {
    const [newEvent] = await db.insert(events).values(event).returning();
    return newEvent;
  }
  async updateEvent(id: number, updates: Partial<InsertEvent>): Promise<Event> {
    const [updated] = await db.update(events).set(updates).where(eq(events.id, id)).returning();
    return updated;
  }
  async deleteEvent(id: number): Promise<void> {
    await db.delete(events).where(eq(events.id, id));
  }

  async getMatches(): Promise<Match[]> {
    return await db.select().from(matches);
  }
  async createMatch(match: InsertMatch): Promise<Match> {
    const [newMatch] = await db.insert(matches).values(match).returning();
    return newMatch;
  }
  async updateMatch(id: number, updates: Partial<InsertMatch>): Promise<Match> {
    const [updated] = await db.update(matches).set(updates).where(eq(matches.id, id)).returning();
    return updated;
  }

  async getLogs(): Promise<Log[]> {
    return await db.select().from(logs);
  }
  async createLog(log: InsertLog): Promise<Log> {
    const [newLog] = await db.insert(logs).values(log).returning();
    return newLog;
  }
}

export const storage = new DatabaseStorage();
