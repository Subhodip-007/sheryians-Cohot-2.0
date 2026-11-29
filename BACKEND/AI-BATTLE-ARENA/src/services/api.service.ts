import { ChatCohere } from "@langchain/cohere";
import { ChatMistralAI } from "@langchain/mistralai";
import { ChatGoogle } from "@langchain/google/node";

// MODEL 1
const CohereModel = new ChatCohere({
  model: "command-r7b-12-2024", // Smallest & fastest Cohere chat model (7B parameters)
  temperature: 0,
  maxRetries: 2,
});

// MODEL 2
const MistralModel = new ChatMistralAI({
  model: "ministral-3b-latest",
  temperature: 0,
});


// JUDGE
const GeminiModel = new ChatGoogle({
  model: "gemini-3.5-flash-lite",
  apiKey: "your-api-key",
});

// API IS TO BE TAKEN FROM WEB 