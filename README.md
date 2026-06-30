Markdown
# ⚒️ AI NPC with "Emotional Memory" in Node.js

An interactive backend system for a fantasy RPG Non-Player Character (NPC) named **Grog the Blacksmith**. Instead of relying on rigid, pre-written dialogue trees, this project demonstrates how to build an AI agent that maintains a local, persistent emotional state database (`friendship`, `anger`, and `fear`) using **Gemini 2.5 Flash** and strict JSON schemas.

---

## 📖 How It Works

Traditional NPCs break game immersion by repeating the same lines over and over. This engine implements a cognitive loop where every player interaction alters the NPC's psychological state vectors:

1. **State Retrieval**: The app reads Grog's current emotional profile from `memory.json`.
2. **Contextual Processing**: The historical emotional values are injected alongside the player's message into Gemini 2.5 Flash.
3. **Structured Reflection**: Using native `responseSchema` constraints, the AI model evaluates the text and forces a structured JSON output updating both the verbal response and the emotional scores.
4. **State Mutation**: The engine overwrites `memory.json` with the updated state, persisting Grog's mood for future conversations.

---

## 🛠️ Tech Stack & Prerequisites

* **Runtime**: Node.js (v18+ recommended)
* **AI Model SDK**: `@google/genai` (Gemini 2.5 Flash)
* **Environment Management**: `dotenv`

---

## ⚙️ Setup Instructions

### 1. Clone & Install Dependencies
Clone this repository to your local machine and install the required Node packages:
```bash
git clone [https://github.com/YOUR_USERNAME/ai-npc-emotional-memory.git](https://github.com/YOUR_USERNAME/ai-npc-emotional-memory.git)
cd ai-npc-emotional-memory
npm install
2. Configure Environment Variables
Create a .env file in the root directory of your project and insert your Google Gemini API key:

Code snippet
GEMINI_API_KEY=your_actual_api_key_here
3. Initialize Memory
Ensure you have a baseline memory.json file in your root folder. If it doesn't exist, create it with the following baseline:

JSON
{
  "npc_name": "Grog",
  "emotions": {
    "friendship": 0.3,
    "anger": 0.0,
    "fear": 0.1
  },
  "interaction_count": 0
}
🎮 How to Play
Launch the terminal interaction loop by running:

Bash
npm start
Example Interaction
Plaintext
========================================================
⚒️  WELCOME TO GROG'S FORGE - AN AGENTIC MEMORY RPG ⚒️
========================================================

Grog looks up from the anvil, wiping soot from his brow.

You: Hey Grog! Your craftsmanship is legendary. I brought you some rare embers from the volcano.

🔄 [Grog is processing your words...]

🤖 Grog: "By the Ancestors... those are true fire-gems! You've got an eye for quality, traveler. Let me throw these into the forge, and I'll give ye a fine discount on your next blade."

----------------------------
📊 CURRENT NPC EMOTION STATE:
- Friendship : 🔥🔥🔥🔥🔥🔥🔥░░░ (0.75)
- Anger      : ░░░░░░░░░░ (0.00)
- Fear       : ░░░░░░░░░░ (0.05)
----------------------------
Try testing his limits! If you insult his craft, watch his Anger meter flare up and his dialogue shift to outright hostility. If you threaten him, watch his Fear status alter how he speaks to you.

📁 Repository Structure
grog.js - The core engine loop containing the structured response schemas, Gemini API integration, and the command-line chat application.

memory.json - Grog's persistent local database state.

package.json - Configuration and project dependencies setup.

.gitignore - Prevents committing secret environment files (.env) and local modules to production.

📜 License
This project is licensed under the MIT License.