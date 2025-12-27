import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Players
  app.get(api.players.list.path, async (req, res) => {
    const players = await storage.getPlayers();
    res.json(players);
  });

  app.get(api.players.get.path, async (req, res) => {
    const player = await storage.getPlayer(Number(req.params.id));
    if (!player) {
      return res.status(404).json({ message: "Player not found" });
    }
    res.json(player);
  });

  app.post(api.players.create.path, async (req, res) => {
    try {
      const input = api.players.create.input.parse(req.body);
      const player = await storage.createPlayer(input);
      res.status(201).json(player);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.players.update.path, async (req, res) => {
    try {
      const input = api.players.update.input.parse(req.body);
      const player = await storage.updatePlayer(Number(req.params.id), input);
      if (!player) {
        return res.status(404).json({ message: "Player not found" });
      }
      res.json(player);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.players.delete.path, async (req, res) => {
    await storage.deletePlayer(Number(req.params.id));
    res.status(204).send();
  });

  // Titles
  app.get(api.titles.list.path, async (req, res) => {
    const titles = await storage.getTitles();
    res.json(titles);
  });

  app.post(api.titles.create.path, async (req, res) => {
    try {
      const input = api.titles.create.input.parse(req.body);
      const title = await storage.createTitle(input);
      res.status(201).json(title);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.titles.update.path, async (req, res) => {
    try {
      const input = api.titles.update.input.parse(req.body);
      const title = await storage.updateTitle(Number(req.params.id), input);
      if (!title) {
        return res.status(404).json({ message: "Title not found" });
      }
      res.json(title);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Events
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
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Logs
  app.get(api.logs.list.path, async (req, res) => {
    const logs = await storage.getLogs();
    res.json(logs);
  });

  app.post(api.logs.create.path, async (req, res) => {
    const input = api.logs.create.input.parse(req.body);
    const log = await storage.createLog(input);
    res.status(201).json(log);
  });

  // Seed Data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingPlayers = await storage.getPlayers();
  if (existingPlayers.length === 0) {
    // Seed Players
    const p1 = await storage.createPlayer({
      name: "Michael Smith",
      nickname: "Bully Boy",
      overall: 94,
      status: "Active",
      role: "Face",
      inRing: 95,
      charisma: 85,
      technique: 92,
      brawl: 60,
      aerial: 50,
      stamina: 88,
      psychology: 80,
      power: 85
    });

    const p2 = await storage.createPlayer({
      name: "Gerwyn Price",
      nickname: "The Iceman",
      overall: 93,
      status: "Active",
      role: "Heel",
      inRing: 93,
      charisma: 95,
      technique: 90,
      brawl: 70,
      aerial: 40,
      stamina: 90,
      psychology: 85,
      power: 90
    });

    const p3 = await storage.createPlayer({
      name: "Peter Wright",
      nickname: "Snakebite",
      overall: 91,
      status: "Active",
      role: "Face",
      inRing: 90,
      charisma: 95,
      technique: 88,
      brawl: 50,
      aerial: 50,
      stamina: 85,
      psychology: 90,
      power: 80
    });

    // Seed Titles
    await storage.createTitle({
      name: "World Championship",
      prestige: 100,
      holderId: p1.id
    });

    await storage.createTitle({
      name: "Premier League",
      prestige: 90,
      holderId: p2.id
    });

    // Seed Events
    await storage.createEvent({
      title: "World Championship Final",
      date: new Date("2025-01-03T19:00:00Z"),
      type: "PPV",
      description: "The biggest night in darts."
    });

    await storage.createEvent({
      title: "Premier League Night 1",
      date: new Date("2025-02-01T19:00:00Z"),
      type: "Show",
      description: "Season opener."
    });

    // Seed Logs
    await storage.createLog({
      message: "New season started.",
      type: "info"
    });
    await storage.createLog({
      message: "Michael Smith won the World Championship!",
      type: "success"
    });
  }
}
