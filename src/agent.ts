import "dotenv/config";
import { MCPAdapter } from "@langchain/mcp-adapters";
import { ChatGroq } from "@langchain/groq";
import { createAgent } from "langchain";
import { MemorySaver } from "@langchain/langgraph";
import { marked } from "marked";
import { markedTerminal } from "marked-terminal";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

marked.use(markedTerminal() as any);

const PROMPT = "\nWrite and ask: ";

const show = (content: unknown) => {
  const text = typeof content === "string" ? content : JSON.stringify(content);
  console.log("\nAgent:\n" + (marked.parse(text.replace(/\u2011/g, "-")) as string).trim());
};

const run = async () => {
  const adapter = new MCPAdapter({
    servers: {
      "job-pilot": {
        transport: "stdio",
        command: "npx",
        args: ["tsx", "src/mcp-server.ts"],
      },
    },
  });

  const tools = await adapter.listTools();
//   console.log(`Loaded ${tools.length} tools`);

  console.log("\n=== Job Pilot Assistant ===");
  console.log("Track applications, schedule interviews, add feedback. Type 'q' to quit.");

  const llm = new ChatGroq({
    apiKey: process.env.GROQ_API_KEY,
    model: process.env.GROQ_MODEL ?? "openai/gpt-oss-120b",
    temperature: 0,
  });

  const agent = createAgent({
    model: llm,
    tools,
    systemPrompt:
      "You are a job application assistant. Help the user track applications and interviews. Keep replies short. Use plain hyphens in dates like 2025-11-15.",
    checkpointer: new MemorySaver(),
  });

  const config = { configurable: { thread_id: "user-session-1" } };
  const rl = readline.createInterface({ input, output });

  let question = (await rl.question(PROMPT)).trim();

  while (question !== "q") {
    if (question) {
      const res = await agent.invoke(
        { messages: [{ role: "user", content: question }] },
        config
      );
      show(res.messages[res.messages.length - 1].content);
    }
    question = (await rl.question(PROMPT)).trim();
  }

  rl.close();
  await adapter.close().catch(() => {});
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});