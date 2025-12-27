import { players, events, logs, matches, gameState, titles, titleHistory, type Player, type InsertPlayer, type Event, type InsertEvent, type Log, type InsertLog, type Match, type InsertMatch, type GameState, type InsertGameState, type Title, type InsertTitle, type TitleHistory, type InsertTitleHistory } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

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

  getTitles(): Promise<Title[]>;
  getTitle(id: number): Promise<Title | undefined>;
  createTitle(title: InsertTitle): Promise<Title>;
  updateTitle(id: number, updates: Partial<InsertTitle>): Promise<Title>;
  deleteTitle(id: number): Promise<void>;

  getTitleHistory(titleId: number): Promise<TitleHistory[]>;
  createTitleHistory(entry: InsertTitleHistory): Promise<TitleHistory>;
  updateTitleHistory(id: number, updates: Partial<InsertTitleHistory>): Promise<TitleHistory>;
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

  async getTitles(): Promise<Title[]> {
    return await db.select().from(titles);
  }
  async getTitle(id: number): Promise<Title | undefined> {
    const [title] = await db.select().from(titles).where(eq(titles.id, id));
    return title;
  }
  async createTitle(title: InsertTitle): Promise<Title> {
    const [newTitle] = await db.insert(titles).values(title).returning();
    return newTitle;
  }
  async updateTitle(id: number, updates: Partial<InsertTitle>): Promise<Title> {
    const [updated] = await db.update(titles).set(updates).where(eq(titles.id, id)).returning();
    return updated;
  }
  async deleteTitle(id: number): Promise<void> {
    await db.delete(titles).where(eq(titles.id, id));
  }

  async getTitleHistory(titleId: number): Promise<TitleHistory[]> {
    return await db.select().from(titleHistory).where(eq(titleHistory.titleId, titleId)).orderBy(desc(titleHistory.wonDate));
  }
  async createTitleHistory(entry: InsertTitleHistory): Promise<TitleHistory> {
    const [newEntry] = await db.insert(titleHistory).values(entry).returning();
    return newEntry;
  }
  async updateTitleHistory(id: number, updates: Partial<InsertTitleHistory>): Promise<TitleHistory> {
    const [updated] = await db.update(titleHistory).set(updates).where(eq(titleHistory.id, id)).returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
