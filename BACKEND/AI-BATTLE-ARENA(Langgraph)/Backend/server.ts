import { app } from "./src/app.js";
import { TestAI } from "./src/services/api.service.js";
import { runGraph } from "./src/services/graph.service.js";
// runGraph("what is SRS doc")
// TestAI("how r u")
app.listen(3000, () => {
    console.log("server is running....");


})
