import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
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

  app.get(api.titles.list.path, async (req, res) => {
    const titles = await storage.getTitles();
    res.json(titles);
  });

  app.post(api.titles.create.path, async (req, res) => {
    const input = api.titles.create.input.parse(req.body);
    const title = await storage.createTitle(input);
    res.status(201).json(title);
  });

  app.get(api.events.list.path, async (req, res) => {
    const events = await storage.getEvents();
    res.json(events);
  });

  app.post(api.events.create.path, async (req, res) => {
    const input = api.events.create.input.parse(req.body);
    const event = await storage.createEvent(input);
    res.status(201).json(event);
  });

  app.get(api.logs.list.path, async (req, res) => {
    const logs = await storage.getLogs();
    res.json(logs);
  });

  app.post(api.logs.create.path, async (req, res) => {
    const input = api.logs.create.input.parse(req.body);
    const log = await storage.createLog(input);
    res.status(201).json(log);
  });

  // Initial seeding with actual data from HTML
  async function seedDatabase() {
    const existingPlayers = await storage.getPlayers();
    if (existingPlayers.length === 0) {
      const demoPlayers = [
        { name: "Gerwyn Price", nickname: "The Iceman", overall: 93, nationality: "Wales", age: 39, hand: "R", momentum: 50, scoringPower: 93, triplePrecision: 92, throwConsistency: 90, firstDart: 91, nerves: 85, focus: 88, doubleRate: 85 },
        { name: "Michael van Gerwen", nickname: "Mighty Mike", overall: 94, nationality: "Netherlands", age: 36, hand: "R", momentum: 50, scoringPower: 95, triplePrecision: 94, throwConsistency: 92, firstDart: 93, nerves: 90, focus: 92, doubleRate: 88 },
        { name: "Peter Wright", nickname: "Snakebite", overall: 91, nationality: "Scotland", age: 54, hand: "R", momentum: 50, scoringPower: 90, triplePrecision: 88, throwConsistency: 85, firstDart: 89, nerves: 92, focus: 85, doubleRate: 84 },
        { name: "Luke Humphries", nickname: "Cool Hand Luke", overall: 92, nationality: "England", age: 30, hand: "R", momentum: 50, scoringPower: 92, triplePrecision: 91, throwConsistency: 90, firstDart: 90, nerves: 88, focus: 90, doubleRate: 86 },
        { name: "Jonny Clayton", nickname: "The Ferret", overall: 90, nationality: "Wales", age: 50, hand: "R", momentum: 50, scoringPower: 88, triplePrecision: 87, throwConsistency: 88, firstDart: 88, nerves: 90, focus: 88, doubleRate: 82 }
      ];
      for (const p of demoPlayers) {
        await storage.createPlayer(p as any);
      }

      await storage.createLog({ message: "Database seeded with original PDC players.", type: "success" });
    }
  }

  seedDatabase();

  return httpServer;
}
