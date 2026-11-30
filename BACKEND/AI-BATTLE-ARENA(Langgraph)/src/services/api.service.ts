import { ChatCohere } from "@langchain/cohere";
import { ChatMistralAI } from "@langchain/mistralai";
import { ChatGoogle } from "@langchain/google/node";
import { config } from "../config/config.js";


// MODEL 1
export const CohereModel = new ChatCohere({
  model: "command-r7b-12-2024", // Smallest & fastest Cohere chat model (7B parameters)
  temperature: 0,
  maxRetries: 2,
});

// MODEL 2
// export const MistralModel = new ChatMistralAI({
//   model: "mistral-small-latest",
//   temperature: 0,
// });
export const MistralModel = new ChatGoogle({
  model: "gemini-3.5-flash-lite",
  apiKey: config.GEMINI_API_KEY,
  temperature: 0,
});


// JUDGE
export const GeminiModel = new ChatGoogle({
  model: "gemini-3.5-flash-lite",
  apiKey: config.GEMINI_API_KEY,
});

// API IS TO BE TAKEN FROM WEB 


export const TestAI = async(msg:string)=>{
  try{
    const response = await GeminiModel.invoke(msg);
    console.log(response.text);
    
  }catch(err){
    return err
  }
} 
