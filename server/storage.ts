import { db } from "./db";
import { eq } from "drizzle-orm";
import {
  players, titles, events, logs,
  type Player, type InsertPlayer,
  type Title, type InsertTitle,
  type Event, type InsertEvent,
  type Log, type InsertLog
} from "@shared/schema";

export interface IStorage {
  // Players
  getPlayers(): Promise<Player[]>;
  getPlayer(id: number): Promise<Player | undefined>;
  createPlayer(player: InsertPlayer): Promise<Player>;
  updatePlayer(id: number, updates: Partial<InsertPlayer>): Promise<Player>;
  deletePlayer(id: number): Promise<void>;

  // Titles
  getTitles(): Promise<Title[]>;
  createTitle(title: InsertTitle): Promise<Title>;
  updateTitle(id: number, updates: Partial<InsertTitle>): Promise<Title>;

  // Events
  getEvents(): Promise<Event[]>;
  createEvent(event: InsertEvent): Promise<Event>;

  // Logs
  getLogs(): Promise<Log[]>;
  createLog(log: InsertLog): Promise<Log>;
}

export class DatabaseStorage implements IStorage {
  // Players
  async getPlayers(): Promise<Player[]> {
    return await db.select().from(players).orderBy(players.name);
  }

  async getPlayer(id: number): Promise<Player | undefined> {
    const [player] = await db.select().from(players).where(eq(players.id, id));
    return player;
  }

  async createPlayer(insertPlayer: InsertPlayer): Promise<Player> {
    const [player] = await db.insert(players).values(insertPlayer).returning();
    return player;
  }

  async updatePlayer(id: number, updates: Partial<InsertPlayer>): Promise<Player> {
    const [updated] = await db
      .update(players)
      .set(updates)
      .where(eq(players.id, id))
      .returning();
    return updated;
  }

  async deletePlayer(id: number): Promise<void> {
    await db.delete(players).where(eq(players.id, id));
  }

  // Titles
  async getTitles(): Promise<Title[]> {
    return await db.select().from(titles).orderBy(titles.prestige);
  }

  async createTitle(insertTitle: InsertTitle): Promise<Title> {
    const [title] = await db.insert(titles).values(insertTitle).returning();
    return title;
  }

  async updateTitle(id: number, updates: Partial<InsertTitle>): Promise<Title> {
    const [updated] = await db
      .update(titles)
      .set(updates)
      .where(eq(titles.id, id))
      .returning();
    return updated;
  }

  // Events
  async getEvents(): Promise<Event[]> {
    return await db.select().from(events).orderBy(events.date);
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const [event] = await db.insert(events).values(insertEvent).returning();
    return event;
  }

  // Logs
  async getLogs(): Promise<Log[]> {
    return await db.select().from(logs).orderBy(logs.createdAt); // Should be desc, but let frontend handle sort or fix here
  }

  async createLog(insertLog: InsertLog): Promise<Log> {
    const [log] = await db.insert(logs).values(insertLog).returning();
    return log;
  }
}

export const storage = new DatabaseStorage();
