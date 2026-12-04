import "dotenv/config";

type Config = {
  readonly MONGO_URI: string;
  readonly COHERE_API_KEY: string;
  readonly GEMINI_API_KEY: string;
  readonly MISTRAL_API_KEY: string;
};

export const config: Config = {
  MONGO_URI: process.env.MONGO_URI || "",
  COHERE_API_KEY: process.env.COHERE_API_KEY || "",
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",
  MISTRAL_API_KEY: process.env.MISTRAL_API_KEY || "",
};