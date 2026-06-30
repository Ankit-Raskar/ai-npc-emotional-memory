import { GoogleGenAI, Type } from '@google/genai';
import fs from 'fs/promises';
import dotenv from 'dotenv';
import readline from 'readline';

// Load environment variables from .env file
dotenv.config();

// Verify API key presence
if (!process.env.GEMINI_API_KEY) {
  console.error("❌ Error: GEMINI_API_KEY is missing from your environment variables.");
  process.exit(1);
}

// Initialize the official Google Gen AI client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// System Instructions to cement Grog's personality constraints
const SYSTEM_INSTRUCTION = `
You are Grog, a grumpy, proud, and ancient dwarven blacksmith in a fantasy RPG game.
You speak gruffly, use heavy metallic and forge metaphors, and have absolute zero tolerance for fools or thieves.
You must analyze the player's message, evaluate how it impacts your opinion of them, and output your updated emotional state.
`;

// Define the absolute JSON schema required from Grog's brain
const npcResponseSchema = {
  type: Type.OBJECT,
  properties: {
    dialogue: {
      type: Type.STRING,
      description: "Grog's spoken verbal response back to the player, written completely in his character voice."
    },
    emotions: {
      type: Type.OBJECT,
      description: "The updated emotional values tracking how Grog feels about the player. Scale must be strictly 0.0 to 1.0.",
      properties: {
        friendship: { type: Type.NUMBER },
        anger: { type: Type.NUMBER },
        fear: { type: Type.NUMBER }
      },
      required: ["friendship", "anger", "fear"]
    }
  },
  required: ["dialogue", "emotions"]
};

/**
 * Handles the communication loop with Gemini, updating the local persistent memory.
 * @param {string} playerMessage 
 * @returns {Promise<object>} Response data containing the dialogue and new emotions
 */
async function talkToGrog(playerMessage) {
  try {
    // 1. Fetch current historical state from memory file
    const memoryData = await fs.readFile('./memory.json', 'utf-8');
    const currentState = JSON.parse(memoryData);

    // 2. Inject historical metrics alongside the player's message
    const contextPrompt = `
      [CURRENT EMOTIONAL STATE VECTORS]
      - Friendship: ${currentState.emotions.friendship} (0.0 = hated, 1.0 = blood brother)
      - Anger: ${currentState.emotions.anger} (0.0 = perfectly calm, 1.0 = murderous rage)
      - Fear: ${currentState.emotions.fear} (0.0 = entirely unbothered, 1.0 = terrified)

      Player says: "${playerMessage}"
    `;

    // 3. Fire the structured output request to Gemini 2.5 Flash
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contextPrompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: npcResponseSchema,
        temperature: 0.7
      }
    });

    // 4. Extract and parse structural JSON response text
    const evaluation = JSON.parse(response.text);

    // 5. Mutate local state configuration parameters
    currentState.emotions = evaluation.emotions;
    currentState.interaction_count += 1;

    // 6. Overwrite memory file back down onto local desk storage
    await fs.writeFile('./memory.json', JSON.stringify(currentState, null, 2));

    return {
      reply: evaluation.dialogue,
      updatedEmotions: evaluation.emotions
    };

  } catch (error) {
    console.error("❌ Critical execution error within Grog's cognitive loop:", error);
    // Fallback response structure so the game loop doesn't crash catastrophically
    return {
      reply: "*Grog grunts heavily, slamming down his hammer. He seems temporarily distracted.*",
      updatedEmotions: { friendship: 0.3, anger: 0.2, fear: 0.1 }
    };
  }
}

// Utility formatting helper to print glowing mood meters in the terminal
function renderMeter(value) {
  const bars = Math.round(value * 10);
  return "🔥".repeat(bars) + "░".repeat(10 - bars);
}

// Sets up the command-line chat framework
function startForgeCLI() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  console.log("\n========================================================");
  console.log("⚒️  WELCOME TO GROG'S FORGE - AN AGENTIC MEMORY RPG ⚒️");
  console.log("========================================================\n");
  console.log("Grog looks up from the anvil, wiping soot from his brow.\n");

  const promptUser = () => {
    rl.question('\nYou: ', async (input) => {
      if (input.toLowerCase() === 'exit' || input.toLowerCase() === 'quit') {
        console.log("\nGrog grunts and returns to swinging his heavy hammer. Goodbye!");
        rl.close();
        return;
      }

      if (!input.trim()) {
        promptUser();
        return;
      }

      console.log("\n🔄 [Grog is processing your words...]");
      const result = await talkToGrog(input);

      console.log(`\n🤖 Grog: "${result.reply}"`);
      
      console.log("\n----------------------------");
      console.log("📊 CURRENT NPC EMOTION STATE:");
      console.log(`- Friendship : ${renderMeter(result.updatedEmotions.friendship)} (${result.updatedEmotions.friendship.toFixed(2)})`);
      console.log(`- Anger      : ${renderMeter(result.updatedEmotions.anger)} (${result.updatedEmotions.anger.toFixed(2)})`);
      console.log(`- Fear       : ${renderMeter(result.updatedEmotions.fear)} (${result.updatedEmotions.fear.toFixed(2)})`);
      console.log("----------------------------");

      promptUser();
    });
  };

  promptUser();
}

// Spark up the engine loop
startForgeCLI();