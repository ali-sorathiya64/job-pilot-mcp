import "dotenv/config";
import cron from "node-cron";
import { MCPAdapter } from "@langchain/mcp-adapters";

const DISCORD_WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL;

const sendDiscordMessage = async (message: string) => {
  if (!DISCORD_WEBHOOK_URL) {
    console.log("Discord Webhook URL missing.");
    return;
  }
  await fetch(DISCORD_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: message }),
  });
};

const runDailyCheck = async () => {
  console.log("Running daily automated check...");
  
  const adapter = new MCPAdapter({
    servers: {
      "job-pilot": {
        transport: "stdio",
        command: "npx",
        args: ["tsx", "src/mcp-server.ts"],
      },
    },
  });

  try {
    const tools = await adapter.listTools();
    const getAppsTool = tools.find((t: any) => t.name === "job-pilot_get-applications");

    if (!getAppsTool) return console.log("Tool not found");

    const response = await (adapter as any).callTool("job-pilot_get-applications", {});
    const apps = JSON.parse(response.content[0].text).applications;

    const now = new Date();
    let alertMessage = "**JobPilot Daily Digest**\n\n";
    let hasAlerts = false;

    for (const app of apps) {
      const appliedDate = new Date(app.appliedAt);
      const diffDays = Math.floor((now.getTime() - appliedDate.getTime()) / (1000 * 3600 * 24));

      if (diffDays >= 7 && app.status === "applied") {
        hasAlerts = true;
        alertMessage += `- **${app.company}** (${app.role}): Applied ${diffDays} days ago. Time to follow up!\n`;
      }
      if (app.status === "interview") {
        hasAlerts = true;
        alertMessage += `- **${app.company}**: Active interview process.\n`;
      }
    }

    if (!hasAlerts) {
      await sendDiscordMessage("All caught up! No pending follow-ups today.");
    } else {
      await sendDiscordMessage(alertMessage);
    }
    console.log("Alert sent to Discord.");

  } catch (error) {
    console.error("Error in daily check:", error);
  } finally {
    await adapter.close().catch(() => {});
  }
};

cron.schedule("0 9 * * *", () => {
  runDailyCheck();
});

// Test karne ke liye isko uncomment karo:
// runDailyCheck();

console.log("Cron job initialized. Waiting for 9:00 AM...");