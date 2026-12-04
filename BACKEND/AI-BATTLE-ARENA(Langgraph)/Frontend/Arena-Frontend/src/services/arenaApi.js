/**
 * LAYER 1: SERVICES (API Communication)
 * -------------------------------------
 * All HTTP requests to the Express + LangGraph backend live here.
 */

export async function checkServerHealth() {
  try {
    const response = await fetch("/api/health");
    return response.ok;
  } catch {
    return false;
  }
}

export async function askAiArena(problem) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ problem }),
  });

  if (!response.ok) {
    throw new Error(`Server error: ${response.status}`);
  }

  const data = await response.json();

  return {
    problem: data.problem || problem,
    solution_1: data.solution_1 || "",
    solution_2: data.solution_2 || "",
    judge: data.judge || {
      solution_1_score: 0,
      solution_2_score: 0,
      solution_1_reasoning: "",
      solution_2_reasoning: "",
    },
  };
}
