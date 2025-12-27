import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { registerObjectStorageRoutes, ObjectStorageService } from "./replit_integrations/object_storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ============================================
  // GAME STATE & SIM DAY
  // ============================================
  app.get(api.gameState.get.path, async (req, res) => {
    const state = await storage.getGameState();
    if (!state) {
      const newState = await storage.initGameState({ 
        currentDate: "2011-12-01",
        weekNumber: 1,
        season: 2011
      });
      return res.json(newState);
    }
    res.json(state);
  });

  app.post(api.gameState.simDay.path, async (req, res) => {
    let state = await storage.getGameState();
    if (!state) {
      state = await storage.initGameState({ 
        currentDate: "2011-12-01",
        weekNumber: 1,
        season: 2011
      });
    }

    const currentDate = new Date(state.currentDate);
    const oldDayOfWeek = currentDate.getDay();
    currentDate.setDate(currentDate.getDate() + 1);
    const newDayOfWeek = currentDate.getDay();
    
    const newDateStr = currentDate.toISOString().split('T')[0];
    const newYear = currentDate.getFullYear();
    
    let newWeekNumber = state.weekNumber || 1;
    if (newDayOfWeek < oldDayOfWeek || oldDayOfWeek === 0) {
      newWeekNumber++;
    }
    
    const updatedState = await storage.updateGameState(state.id, {
      currentDate: newDateStr,
      weekNumber: newWeekNumber,
      season: newYear
    });

    await storage.createLog({ 
      message: `Simulated to ${newDateStr}`, 
      type: "info" 
    });

    res.json(updatedState);
  });

  // ============================================
  // PLAYERS
  // ============================================
  app.get(api.players.list.path, async (req, res) => {
    const players = await storage.getPlayers();
    res.json(players);
  });

  app.get(api.players.get.path, async (req, res) => {
    const player = await storage.getPlayer(Number(req.params.id));
    if (!player) return res.status(404).json({ message: "Player not found" });
    res.json(player);
  });

  app.post(api.players.create.path, async (req, res) => {
    try {
      const input = api.players.create.input.parse(req.body);
      const player = await storage.createPlayer(input);
      res.status(201).json(player);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put(api.players.update.path, async (req, res) => {
    try {
      const input = api.players.update.input.parse(req.body);
      const player = await storage.updatePlayer(Number(req.params.id), input);
      res.json(player);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(404).json({ message: "Player not found" });
    }
  });

  app.delete(api.players.delete.path, async (req, res) => {
    await storage.deletePlayer(Number(req.params.id));
    res.status(204).send();
  });

  // ============================================
  // EVENTS
  // ============================================
  app.get(api.events.list.path, async (req, res) => {
    const events = await storage.getEvents();
    res.json(events);
  });

  app.post(api.events.create.path, async (req, res) => {
    try {
      const input = api.events.create.input.parse(req.body);
      const event = await storage.createEvent(input);
      res.status(201).json(event);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put(api.events.update.path, async (req, res) => {
    try {
      const input = api.events.update.input.parse(req.body);
      const event = await storage.updateEvent(Number(req.params.id), input);
      res.json(event);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(404).json({ message: "Event not found" });
    }
  });

  app.delete(api.events.delete.path, async (req, res) => {
    await storage.deleteEvent(Number(req.params.id));
    res.status(204).send();
  });

  // ============================================
  // MATCHES
  // ============================================
  app.get(api.matches.list.path, async (req, res) => {
    const matches = await storage.getMatches();
    res.json(matches);
  });

  app.post(api.matches.create.path, async (req, res) => {
    try {
      const input = api.matches.create.input.parse(req.body);
      const match = await storage.createMatch(input);
      res.status(201).json(match);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // ============================================
  // LOGS
  // ============================================
  app.get(api.logs.list.path, async (req, res) => {
    const logs = await storage.getLogs();
    res.json(logs);
  });

  app.post(api.logs.create.path, async (req, res) => {
    const input = api.logs.create.input.parse(req.body);
    const log = await storage.createLog(input);
    res.status(201).json(log);
  });

  // ============================================
  // TITLES
  // ============================================
  app.get(api.titles.list.path, async (req, res) => {
    const titles = await storage.getTitles();
    res.json(titles);
  });

  app.get(api.titles.get.path, async (req, res) => {
    const title = await storage.getTitle(Number(req.params.id));
    if (!title) return res.status(404).json({ message: "Title not found" });
    res.json(title);
  });

  app.post(api.titles.create.path, async (req, res) => {
    try {
      const input = api.titles.create.input.parse(req.body);
      const title = await storage.createTitle(input);
      res.status(201).json(title);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put(api.titles.update.path, async (req, res) => {
    try {
      const input = api.titles.update.input.parse(req.body);
      const title = await storage.updateTitle(Number(req.params.id), input);
      res.json(title);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(404).json({ message: "Title not found" });
    }
  });

  app.delete(api.titles.delete.path, async (req, res) => {
    const title = await storage.getTitle(Number(req.params.id));
    if (!title) {
      return res.status(404).json({ message: "Title not found" });
    }
    await storage.deleteTitle(Number(req.params.id));
    res.status(204).send();
  });

  // ============================================
  // TITLE HISTORY
  // ============================================
  app.get(api.titleHistory.list.path, async (req, res) => {
    const history = await storage.getTitleHistory(Number(req.params.titleId));
    res.json(history);
  });

  app.post(api.titleHistory.create.path, async (req, res) => {
    try {
      const titleId = Number(req.params.titleId);
      const title = await storage.getTitle(titleId);
      if (!title) {
        return res.status(404).json({ message: "Title not found" });
      }
      const input = api.titleHistory.create.input.parse(req.body);
      const entry = await storage.createTitleHistory({
        ...input,
        titleId
      });
      res.status(201).json(entry);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put(api.titleHistory.update.path, async (req, res) => {
    try {
      const input = api.titleHistory.update.input.parse(req.body);
      const entry = await storage.updateTitleHistory(Number(req.params.id), input);
      res.json(entry);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(404).json({ message: "Title history entry not found" });
    }
  });

  // ============================================
  // OBJECT STORAGE ROUTES
  // ============================================
  registerObjectStorageRoutes(app);

  // Bulk update player avatars
  app.post("/api/players/bulk-avatar", async (req, res) => {
    try {
      const { assignments } = req.body;
      if (!assignments || !Array.isArray(assignments)) {
        return res.status(400).json({ message: "assignments array required" });
      }
      
      const results = [];
      for (const { playerId, avatarPath } of assignments) {
        const updated = await storage.updatePlayer(playerId, { avatar: avatarPath });
        results.push({ playerId, success: !!updated });
      }
      
      res.json({ results });
    } catch (err) {
      res.status(500).json({ message: "Failed to update avatars" });
    }
  });

  // ============================================
  // INITIAL SEED
  // ============================================
  async function seedDatabase() {
    const state = await storage.getGameState();
    if (!state) {
      await storage.initGameState({ 
        currentDate: "2011-12-01",
        weekNumber: 1,
        season: 2011
      });
      await storage.createLog({ 
        message: "Darts Manager initialized. Start date: December 1, 2011", 
        type: "success" 
      });
    }
  }

  seedDatabase();

  return httpServer;
}
