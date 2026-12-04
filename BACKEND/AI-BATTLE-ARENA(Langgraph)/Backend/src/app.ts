import express from "express";
import { runGraph } from "./services/graph.service.js";

export const app = express();

app.use(express.json());

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  res.header("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

app.get("/health", (req, res) => {
  res.status(200).json({
    message: "server is running",
    success: true,
  });
});

app.post(["/chat", "/api/chat"], async (req, res) => {
  try {
    const problem = typeof req.body?.problem === "string" ? req.body.problem.trim() : "";
    if (!problem) {
      return res.status(400).json({
        success: false,
        message: "Field 'problem' is required.",
      });
    }

    const result = await runGraph(problem);
    return res.status(200).json({
      success: true,
      problem: result.problem,
      solution_1: result.solution_1,
      solution_2: result.solution_2,
      judge: result.judge,
    });
  } catch (error) {
    console.error("Error running AI Battle Arena graph:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to evaluate solutions.",
    });
  }
});
