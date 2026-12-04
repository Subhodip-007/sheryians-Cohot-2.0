/**
 * LAYER 1: SERVICES (Initial Data & Offline Demo)
 * ----------------------------------------------
 * Holds the starter SRS conversation and a simple demo generator
 * so the app works immediately even when the backend server is stopped.
 */

export const INITIAL_CHATS = [
  {
    id: "chat-srs-example",
    title: "What is an SRS document?",
    messages: [
      {
        id: "turn-srs-1",
        problem: "What is an SRS document?",
        solution_1: `An *SRS document* stands for a *Software Requirements Specification* document. 

It is a comprehensive description of the behavior of a software system to be developed. It acts as a *blueprint or contract* between the client (who wants the software) and the development team (who will build it).

Think of it like an architectural blueprint for a house: before builders start pouring concrete, the blueprint tells them where the walls, doors, and plumbing will go. An SRS does the same for code.

---

### What is the Purpose of an SRS?
1. *Clarity:* It ensures that the client and the developers are on the same page regarding what the software will do.
2. *Time and Cost Estimation:* It helps project managers figure out how long the project will take and how much it will cost.
3. *Reduces Rework:* Catching misunderstandings in the requirements phase is 100x cheaper than fixing them after the code is written.   
4. *Testing Baseline:* Quality assurance (QA) testers use the SRS to write test cases and verify if the software works correctly.       

---

### What is Inside an SRS Document?
While templates vary, a standard SRS usually includes:

1. *Introduction:*
   * *Purpose:* What is this software?      
   * *Scope:* What will the software do (and not do)?
   * *Definitions/Acronyms:* Explanation of technical terms used.

2. *Overall Description:*
   * *Product Perspective:* How the system fits into the bigger picture (e.g., is it a standalone app or part of a larger system?).     
   * *User Classes and Characteristics:* Who will use the system? (e.g., Admin, Regular Customer, Guest).
   * *Operating Environment:* What platforms, browsers, or operating systems will it run on?

3. *Specific Requirements (The Core):*      
   * *Functional Requirements:* Specific behaviors and features. (Example: "The system must allow users to reset their password via email.")
   * *Non-Functional Requirements (NFRs):* Quality attributes like performance, security, reliability, and usability. (Example: "The page must load in under 2 seconds.")
   * *Database Requirements:* What kind of data needs to be stored and how it relates.    

---

### Who Writes It?
* Usually written by a *Business Analyst (BA), **Product Manager, or **System Analyst* after gathering requirements from stakeholders and clients.

### Who Uses It?
* *Developers:* To write the code.
* *Testers:* To create test plans.
* *Project Managers:* To track progress and timelines.
* *Clients/Stakeholders:* To approve the features before development starts.`,
        solution_2: `SRS stands for "Software Requirements Specification." It is a document that outlines the functional and non-functional requirements of a software system. The SRS document is a crucial part of the software development process as it serves as a detailed description of what the software should do and how it should behave.

Here are some key aspects of an SRS document: 

1. *Functional Requirements*: These are the features and functionalities that the software must possess. It includes detailed descriptions of user interactions, system behavior, and the expected outcomes.

2. *Non-Functional Requirements*: These requirements define the qualities and constraints of the software, such as performance, security, usability, maintainability, and scalability.

3. *User Interface Requirements*: If applicable, the SRS may include details about the user interface design, including screen layouts, input methods, and user interactions.

4. *System Architecture*: A high-level overview of the system architecture, including the components, modules, and their interactions, can be provided.

5. *Constraints and Assumptions*: Any constraints or assumptions made during the development process should be documented here.

6. *Acceptance Criteria*: Criteria that define when the software is considered complete and acceptable to the stakeholders are specified.

7. *References*: Relevant documents, standards, or other sources that the SRS refers to should be listed.

The SRS document is typically created during the early stages of software development and is used to ensure that all stakeholders have a clear understanding of the project's goals and requirements. It helps in managing expectations, facilitating communication, and guiding the development team's work.`,
        judge: {
          solution_1_score: 10,
          solution_2_score: 9,
          solution_1_reasoning:
            "Solution 1 is exceptionally well-structured, clear, and comprehensive. It defines what an SRS is, explains its purpose with great analogies (blueprint for a house), outlines the standard contents of an SRS, and clearly identifies who writes it and who uses it.",
          solution_2_reasoning:
            "Solution 2 is also very accurate and provides a good breakdown of the key aspects of an SRS document. It covers the core requirements and additional components well, though it is slightly less engaging and lacks the distinct categorization of 'Who Writes It' and 'Who Uses It' found in Solution 1.",
        },
      },
    ],
  },
];

export function createDemoReply(problem, id) {
  const cleanPrompt = problem.trim();
  const isGreeting = /^(hi|hello|hey|how are you|how r u)/i.test(cleanPrompt);

  if (isGreeting) {
    return {
      id,
      problem: cleanPrompt,
      solution_1: `I'm doing well, thank you! How are you doing today?\n\nAsk any question and I will provide a clear, structured answer.`,
      solution_2: `Hello! I'm doing great and ready to help.\n\nSend any topic or coding question to compare both solutions.`,
      judge: {
        solution_1_score: 9,
        solution_2_score: 9,
        solution_1_reasoning:
          "Warm, polite greeting that invites the user to ask their next question.",
        solution_2_reasoning:
          "Friendly and concise greeting with clear readiness to assist.",
      },
    };
  }

  return {
    id,
    problem: cleanPrompt,
    solution_1: `### Overview: ${cleanPrompt}\n\n1. *Core Idea:* Start by defining the goal and boundaries clearly.\n2. *Structure:* Break the problem into small, testable parts.\n3. *Next Step:* Validate with a minimal working example before scaling.`,
    solution_2: `Regarding *${cleanPrompt}*, here is a concise summary:\n\n1. *Objective:* Clarify expected inputs and outputs.\n2. *Design:* Keep components modular and easy to maintain.\n3. *Verification:* Test edge cases early.\n\n*(Demo response — start the Backend server on port 3000 for live LangGraph results.)*`,
    judge: {
      solution_1_score: 9,
      solution_2_score: 8,
      solution_1_reasoning:
        "Solution 1 offers clearer step-by-step flow and practical guidance.",
      solution_2_reasoning:
        "Solution 2 gives a concise checklist, though with slightly less detail.",
    },
  };
}
