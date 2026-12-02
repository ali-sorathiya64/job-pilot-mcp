import "dotenv/config";
import cron from "node-cron";
import path from "node:path";
import { MCPAdapter } from "@langchain/mcp-adapters";
import { getCalendarClient } from "./google";

const DISCORD_WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL;

const sendDiscordMessage = async (message: string) => {
  if (!DISCORD_WEBHOOK_URL) return console.log("Discord Webhook url missing.");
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
        args: ["tsx", path.resolve("src/mcp-server.ts")],
      },
    },
  });

  try {
    const tools = await adapter.listTools();
    const getAppsTool = tools.find((t: any) => t.name === "job-pilot_get-applications");

    if (!getAppsTool) return console.log("Tool not found");

    // LangChain Tool invoke
    const response = await getAppsTool.invoke({});
    const apps = JSON.parse(response as string).applications;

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
        
        try {
          const calendar = await getCalendarClient();
          const eventStart = new Date();
          eventStart.setDate(eventStart.getDate() + 1); 
          eventStart.setHours(10, 0, 0, 0);

          await calendar.events.insert({
            calendarId: "primary",
            requestBody: {
              summary: `Interview: ${app.company} (${app.role})`,
              description: `Scheduled via JobPilot AI Agent. Applied on: ${app.appliedAt}`,
              start: { dateTime: eventStart.toISOString(), timeZone: "Asia/Kolkata" },
              end: { dateTime: new Date(eventStart.getTime() + 3600000).toISOString(), timeZone: "Asia/Kolkata" },
            },
          });
          alertMessage += `  -> Added to Google Calendar for tomorrow at 10 AM.\n`;
        } catch (calError) {
          console.error("Google Calendar Error:", calError);
        }
      }
    }

    if (!hasAlerts) {
      await sendDiscordMessage("All caught up! No pending follow-ups today.");
    } else {
      await sendDiscordMessage(alertMessage);
    }
    console.log("Daily check complete.");

  } catch (error) {
    console.error("Error in daily check:", error);
  } finally {
    await adapter.close().catch(() => {});
  }
};

cron.schedule("0 9 * * *", () => {
  runDailyCheck();
});


runDailyCheck();

console.log("Cron job initialized. Waiting for 9:00 AM...");