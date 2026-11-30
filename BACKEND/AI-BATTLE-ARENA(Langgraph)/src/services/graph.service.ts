import { StateSchema, MessagesValue, type GraphNode, StateGraph, START, END } from "@langchain/langgraph";
import { promise, z } from "zod";
import { CohereModel, GeminiModel, MistralModel } from "./api.service.js";
import { createAgent,providerStrategy,toolStrategy,HumanMessage } from "langchain";
// stateSchema =>{ in langraph we have many nodes now to to send data btw NODE to NODE we use a proper format stateSchema defines the format}

const state = new StateSchema({
    problem:z.string().default(""),
    solution_1:z.string().default(""),
    solution_2:z.string().default(""),
    judge:z.object({
        solution_1_score:z.number().default(0),
        solution_2_score:z.number().default(0),
        solution_1_reasoning:z.string().default(""),
        solution_2_reasoning:z.string().default("")
    })

})
// user is suppose to pass its problem to node the node will provide solution
// but here it takes state

// initialy your state looks like 
/**
 * 
 *  problem:"user will pass its problem",
    solution_1:,
    solution_2:,
    judge:z.object({
        solution_1_score:,
        solution_2_score:,
        solution_1_reasoning:,
        solution_2_reasoning:,
    }
 */

    // this state is passed to solution node


const solutionNode:GraphNode<typeof state> = async(state) =>{
    const [MistralRes , CohererRes] = await Promise.all([
        MistralModel.invoke(state.problem),
        CohereModel.invoke(state.problem)

    ])
    return {
        solution_1:MistralRes.text,
        solution_2:CohererRes.text
    }
}
// bcz now we need score in 1- 10  but the ai can give a whole string
// when we want a data from ai in proper format we need agent 
const judge = createAgent({
  model: GeminiModel,
  responseFormat: providerStrategy(
    z.object({
      solution_1_score: z.number().default(0),
      solution_2_score: z.number().default(0),
      solution_1_reasoning: z.string().default(""),
      solution_2_reasoning: z.string().default(""),
    })
  ),
  systemPrompt: `You are an expert, impartial evaluator. Your task is to assess and score two proposed solutions to a given problem.

Evaluate both Solution 1 and Solution 2 based on:
1. Accuracy and correctness
2. Completeness and adherence to the problem requirements
3. Clarity, structure, and practicality

Scoring Guidelines:
- Assign each solution an objective score from 1 to 10 (where 1 is completely incorrect/unhelpful and 10 is optimal).
- Evaluate each solution independently on its own merits—do not let presentation style or length bias your score.
- Provide clear, concise reasoning justifying the score assigned to each solution.`,
});

const judgeNode: GraphNode<typeof state> = async (state) => {
  const { problem, solution_1, solution_2 } = state;

  const judgeResponse = await judge.invoke({
    messages: [
      new HumanMessage(
        `Problem:\n${problem}\n\nSolution 1:\n${solution_1}\n\nSolution 2:\n${solution_2}`
      ),
    ],
  });

  return {
    judge: judgeResponse.structuredResponse,
  };
};


// graph BY DEFAULT HAVE TO NODES START AND END 
// start is generally use to get input 
// end is use to give output


export const graph = new StateGraph(state)
.addNode("solution",solutionNode)
.addNode("judgeNode",judgeNode)
// now only node is initiated in graph 
// add edge for connection
.addEdge(START,"solution")
.addEdge("solution","judgeNode")
.addEdge("judgeNode",END)
.compile()

export async function runGraph(problem:string) {
    const result  = await graph.invoke({
        problem:problem
    })
    console.log("Solution 1 (Mistral):", result.solution_1);
  console.log("Solution 2 (Cohere):", result.solution_2);
  console.log("Judge Evaluation:", result.judge);

  return result;
}