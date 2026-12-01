
# 🚀 JobPilot

**AI-Powered Job Application Tracker using MCP & LangGraph**

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![MCP](https://img.shields.io/badge/Model_Context_Protocol-MCP-6B7280?style=flat)
![LangGraph](https://img.shields.io/badge/LangGraph-1C3C3C?style=flat&logo=langchain&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)

JobPilot is a job application tracker built around the Model Context Protocol (MCP). It provides tools for LLM clients like Claude Desktop to manage applications and interviews, alongside a LangGraph agent that lets you interact with your data using natural language.

It also includes a scheduled background job that checks application activity, sends Discord notifications, and creates Google Calendar events for interviews.

## 🏗️ Architecture

![Architecture Diagram](./assets/architecture.png)

> **Architecture diagram:** Create an `assets` folder in the project root and place your Excalidraw architecture screenshot inside it as `architecture.png`.

## 🛠️ Tech Stack

- **Language & Runtime:** TypeScript, Node.js
- **MCP Server:** `@prefecthq/fastmcp-ts`
- **AI & Agents:** LangGraph, `@langchain/mcp-adapters`, Groq API (Llama 3.3 70B)
- **Database:** PostgreSQL, Drizzle ORM
- **Notifications:** Discord Webhooks
- **Calendar Integration:** Google Calendar API
- **Containerization:** Docker, Docker Compose

## ✨ Core Features

### 1. MCP Server

A custom MCP server exposes 8 tools that allow compatible LLM clients to interact with the job tracking database.

**Applications (5 tools)**

| Tool | Description |
|---|---|
| `create-application` | Create a new job application. |
| `get-applications` | Retrieve all job applications. |
| `get-application` | Fetch an application by its ID. |
| `update-application` | Update application details or status. |
| `delete-application` | Delete an application record. |

**Interviews (3 tools)**

| Tool | Description |
|---|---|
| `schedule-interview` | Schedule an interview round for an application. |
| `get-interviews` | Retrieve interviews associated with an application. |
| `add-interview-feedback` | Add or update interview feedback. |

### 2. LangGraph AI Agent

- Connects to the MCP server through `@langchain/mcp-adapters`.
- Uses Groq API for LLM-powered interactions.
- Uses LangGraph's `MemorySaver` to maintain conversational context.
- Supports natural language requests for managing applications and interviews.

### 3. Claude Desktop Integration

- Compatible with Claude Desktop through the MCP stdio transport.
- Makes all registered MCP tools available directly inside Claude Desktop.
- Allows job application management through natural language prompts.

### 4. Automated Background Tasks

A scheduled cron job handles routine application checks and notifications.

- Runs a daily check at 9:00 AM.
- Identifies applications that have been in the `applied` status for 7 or more days.
- Sends application follow-up reminders through Discord Webhooks.
- Detects applications with an active interview status.
- Creates Google Calendar events for detected interviews.

## 📋 Getting Started

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) (LTS recommended)
- [Docker](https://www.docker.com/) and Docker Compose
- A [Groq API Key](https://console.groq.com/)
- PostgreSQL (if running without Docker)
- Claude Desktop (optional, for MCP integration)

## 🔐 Environment Variables

Create a `.env` file in the project root:

```env
DATABASE_URL=postgresql://mcp:mcp@localhost:5434/mcp
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile

DISCORD_WEBHOOK_URL=your_discord_webhook_url
```

For Google Calendar integration, also provide:

- `credentials.json` – Google OAuth client credentials.
- `token.json` – Generated automatically after completing the initial OAuth authorization.

> Keep your `.env`, `credentials.json`, and `token.json` private. Do not commit them to GitHub.

## ⚙️ Setup & Installation

**1. Clone the repository**

```bash
git clone https://github.com/your-username/JobPilot.git
cd JobPilot
```

**2. Install dependencies**

```bash
npm install
```

**3. Configure environment variables**

Create the `.env` file in the project root and add the required credentials.

**4. Start PostgreSQL using Docker**

```bash
docker compose up -d
```

**5. Run database migrations**

```bash
npx drizzle-kit migrate
```

**6. Start the MCP server**

```bash
npx tsx src/mcp-server.ts
```

**7. Run the LangGraph AI agent**

Open another terminal:

```bash
npx tsx src/agent.ts
```

You can now interact with JobPilot through the terminal.

**8. Start the automated cron job**

Open another terminal:

```bash
npx tsx src/cron/cron.ts
```

The cron script performs an initial check and then runs daily at 9:00 AM.

## 🖥️ Connecting to Claude Desktop

JobPilot can also be connected directly to Claude Desktop using its MCP stdio transport.

Open your Claude Desktop configuration file:

**Windows**
```text
%APPDATA%\Claude\claude_desktop_config.json
```

Add the following configuration:

```json
{
  "mcpServers": {
    "job-pilot": {
      "command": "npx",
      "args": [
        "tsx",
        "C:\\path\\to\\JobPilot\\src\\mcp-server.ts"
      ]
    }
  }
}
```

Replace `C:\\path\\to\\JobPilot` with the absolute path to your local project directory.

Restart Claude Desktop after saving the configuration.

Once connected, you can try prompts like:

- "Add a new application for Google as a Backend Developer."
- "Show me all my job applications."
- "Update my application status to interview."
- "Schedule an HR interview for this application."
- "Show me the feedback from my previous interview."

## 📁 Project Structure

```text
JobPilot/
├── drizzle/
│   ├── meta/
│   │   ├── _journal.json
│   │   └── 0000_snapshot.json
│   └── 0000_brief_katie_power.sql
│
├── src/
│   ├── cron/
│   │   ├── cron.ts
│   │   └── google.ts
│   │
│   ├── db/
│   │   ├── dbClient.ts
│   │   └── schema.ts
│   │
│   ├── services/
│   │   ├── applications.ts
│   │   └── interview.ts
│   │
│   ├── agent.ts
│   ├── client.ts
│   ├── main.ts
│   └── mcp-server.ts
│
├── assets/
│   └── architecture.png
│
├── docker-compose.yml
├── drizzle.config.ts
├── package.json
├── package-lock.json
└── .env
```

---

**JobPilot** — One place to keep track of applications, interviews, and follow-ups.