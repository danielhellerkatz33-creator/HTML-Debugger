import fs from "fs";
import path from "path";
import { storage } from "../server/storage";
import { JSDOM } from "jsdom";

async function seed() {
  console.log("Starting player seeding...");
  const htmlPath = path.join(process.cwd(), "attached_assets/PDC_Organizer_Manager_Momentum_FINAL_SAFE_WITH_DEBUG_1766847186959.html");
  const html = fs.readFileSync(htmlPath, "utf-8");
  const dom = new JSDOM(html);
  const document = dom.window.document;

  const rows = document.querySelectorAll("#rosterDbBody tr");
  console.log(`Found ${rows.length} rows in HTML.`);

  const SKILL_MAP: Record<string, string> = {
    "ScoringPower": "scoringPower",
    "TriplePrecision": "triplePrecision",
    "ThrowConsistency": "throwConsistency",
    "FirstDart": "firstDart",
    "TempoStability": "tempoStability",
    "DoubleRate": "doubleRate",
    "KeyDoubles": "keyDoubles",
    "CheckoutIQ": "checkoutIQ",
    "HighFinish": "highFinish",
    "Matchdart": "matchdart",
    "Nerves": "nerves",
    "Focus": "focus",
    "Momentum": "momentum",
    "Resilience": "resilience",
    "Confidence": "confidence",
    "Preparation": "preparation",
    "Stamina": "stamina",
    "Adaptability": "adaptability",
    "RhythmRead": "rhythmRead",
    "Stage": "stage"
  };

  const CAREER_MAP: Record<string, string> = {
    "TrainingDiscipline": "trainingDiscipline",
    "InjuryResistance": "injuryResistance",
    "FormStability": "formStability",
    "Experience": "experience",
    "Professionalism": "professionalism"
  };

  let count = 0;
  for (const tr of Array.from(rows)) {
    const tds = tr.querySelectorAll("td");
    if (tds.length === 0) continue;

    const player: any = {
      status: "Active",
      role: "Face",
      overall: 50
    };

    tds.forEach(td => {
      const col = (td.getAttribute("data-col") || "").trim();
      const val = (td.textContent || "").trim();
      if (!col || val === "") return;

      if (col === "Name" || col === "Name*") { player.name = val; }
      else if (col === "Nationality" || col === "Nationality*") { player.nationality = val; }
      else if (col === "Birthplace") { player.birthplace = val; }
      else if (col === "Hand (R/L)") { player.hand = val; }
      else if (col === "Notes") { player.notes = val; }
      else if (SKILL_MAP[col]) {
        const iv = parseInt(val, 10);
        if (!isNaN(iv)) player[SKILL_MAP[col]] = iv;
      }
      else if (CAREER_MAP[col]) {
        const iv = parseInt(val, 10);
        if (!isNaN(iv)) player[CAREER_MAP[col]] = iv;
      }
    });

    if (player.name) {
      // Calculate a rough overall if not present
      if (player.scoringPower && player.doubleRate) {
        player.overall = Math.round((player.scoringPower + player.triplePrecision + player.doubleRate + player.nerves) / 4);
      }
      
      await storage.createPlayer(player);
      count++;
    }
  }

  console.log(`Successfully seeded ${count} players.`);
  process.exit(0);
}

seed().catch(err => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
