import { players, titles, events, logs, type Player, type InsertPlayer, type Title, type InsertTitle, type Event, type InsertEvent, type Log, type InsertLog } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getPlayers(): Promise<Player[]>;
  getPlayer(id: number): Promise<Player | undefined>;
  createPlayer(player: InsertPlayer): Promise<Player>;
  updatePlayer(id: number, updates: Partial<InsertPlayer>): Promise<Player>;
  deletePlayer(id: number): Promise<void>;

  getTitles(): Promise<Title[]>;
  createTitle(title: InsertTitle): Promise<Title>;
  updateTitle(id: number, updates: Partial<InsertTitle>): Promise<Title>;

  getEvents(): Promise<Event[]>;
  createEvent(event: InsertEvent): Promise<Event>;

  getLogs(): Promise<Log[]>;
  createLog(log: InsertLog): Promise<Log>;
}

export class DatabaseStorage implements IStorage {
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

  async getTitles(): Promise<Title[]> {
    return await db.select().from(titles);
  }
  async createTitle(title: InsertTitle): Promise<Title> {
    const [newTitle] = await db.insert(titles).values(title).returning();
    return newTitle;
  }
  async updateTitle(id: number, updates: Partial<InsertTitle>): Promise<Title> {
    const [updated] = await db.update(titles).set(updates).where(eq(titles.id, id)).returning();
    return updated;
  }

  async getEvents(): Promise<Event[]> {
    return await db.select().from(events);
  }
  async createEvent(event: InsertEvent): Promise<Event> {
    const [newEvent] = await db.insert(events).values(event).returning();
    return newEvent;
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
