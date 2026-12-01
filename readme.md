
# JobPilot

**AI-Powered Job Application Tracker using MCP & LangGraph**

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![MCP](https://img.shields.io/badge/MCP-Model_Context_Protocol-635BFF?style=flat-square)](https://modelcontextprotocol.io/)
[![LangGraph](https://img.shields.io/badge/LangGraph-1C3C3C?style=flat-square&logo=langchain&logoColor=white)](https://www.langchain.com/langgraph)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

JobPilot brings job applications, interview tracking, and follow-ups into one place. It uses a custom MCP server to expose database operations as tools for LLM clients, alongside a LangGraph agent that manages everything through natural language.

It also includes a scheduled background process for application reminders, Discord notifications, and Google Calendar events.

## Architecture

```mermaid
flowchart TB
    subgraph Clients["Clients"]
        Claude["Claude Desktop"]
        Cursor["Cursor"]
        Terminal["Terminal / CLI"]
    end

    subgraph JobPilot["JobPilot"]
        MCP["MCP Server<br/>FastMCP · 8 Tools"]

        subgraph Tools["MCP Tool Groups"]
            AppTools["Applications<br/>Create · Read · Update · Delete"]
            InterviewTools["Interviews<br/>Schedule · Retrieve · Feedback"]
        end

        Agent["LangGraph Agent<br/>Groq LLM · MemorySaver"]
        Adapter["MCP Adapter"]
        Cron["Cron Scheduler<br/>Daily at 9:00 AM"]
        Services["Service Layer<br/>Applications & Interviews"]
    end

    subgraph Database["Data Layer"]
        Drizzle["Drizzle ORM"]
        DB[("PostgreSQL")]
    end

    subgraph Integrations["External Integrations"]
        Discord["Discord Webhooks"]
        Google["Google Calendar API"]
    end

    Claude <-->|"MCP · stdio"| MCP
    Cursor <-->|"MCP · stdio"| MCP

    Terminal --> Agent
    Agent <--> Adapter
    Adapter <-->|"MCP · stdio"| MCP

    MCP --> AppTools
    MCP --> InterviewTools
    AppTools --> Services
    InterviewTools --> Services

    Services --> Drizzle
    Drizzle <--> DB

    Cron --> Adapter
    Cron -->|"Application alerts"| Discord
    Cron -->|"Interview events"| Google

    style JobPilot fill:#eaf2ff,stroke:#3979d8,stroke-width:1px
    style Database fill:#e9f7ef,stroke:#27965b,stroke-width:1px
    style Integrations fill:#fff7e8,stroke:#d69b35,stroke-width:1px
```

## Tech Stack

| Category | Technologies |
|---|---|
| Runtime & Language | Node.js, TypeScript |
| MCP Server | `@prefecthq/fastmcp-ts` |
| AI Agent | LangGraph, Groq API |
| MCP Integration | `@langchain/mcp-adapters` |
| LLM | Llama 3.3 70B (Groq) |
| Database | PostgreSQL |
| ORM | Drizzle ORM |
| Notifications | Discord Webhooks |
| Calendar | Google Calendar API |
| Containerization | Docker, Docker Compose |

## Features

### 1. MCP Server

A custom MCP server built with FastMCP exposes 8 tools for managing job applications and interviews.

**Application Management — 5 Tools**

| Tool | Description |
|---|---|
| `create-application` | Add a new job application. |
| `get-applications` | Retrieve all applications. |
| `get-application` | Retrieve an application by ID. |
| `update-application` | Update application details or status. |
| `delete-application` | Delete an application. |

**Interview Management — 3 Tools**

| Tool | Description |
|---|---|
| `schedule-interview` | Schedule an interview round. |
| `get-interviews` | Retrieve interviews for an application. |
| `add-interview-feedback` | Add or update interview feedback. |

### 2. LangGraph AI Agent

Interact with your job application database without writing SQL or manually calling tools.

- Connects to the MCP server using `@langchain/mcp-adapters`.
- Uses Groq API for LLM inference.
- Uses LangGraph's `MemorySaver` for conversational context.
- Automatically selects the appropriate MCP tools based on user requests.

Example prompts:

- "Add my latest application at Google for Backend Developer."
- "Show all applications where the status is interview."
- "Update my application at Amazon to rejected."
- "What interviews do I have scheduled?"
- "Add feedback to my last technical interview."

### 3. Claude Desktop Integration

JobPilot works as an MCP server that can be connected directly to Claude Desktop.

- Uses stdio transport.
- Exposes all 8 registered tools.
- Allows Claude to interact with application and interview records through natural language.

### 4. Automated Cron Jobs

A background scheduler handles routine application checks and notifications.

- Runs daily at 9:00 AM.
- Identifies applications that have remained in `applied` status for 7 or more days.
- Sends follow-up reminders through Discord Webhooks.
- Detects applications currently in the interview stage.
- Creates corresponding Google Calendar events.

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js (LTS)
- npm
- Docker and Docker Compose
- Groq API key
- Claude Desktop (optional)

You'll also need:

- A Discord Webhook URL for notifications.
- Google Calendar OAuth credentials for calendar integration.

### Environment Variables

Create a `.env` file in the project root:

```env
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5434/DATABASE
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile
DISCORD_WEBHOOK_URL=your_discord_webhook_url
```

**Google Calendar credentials**

Place the following files in the project root:

```text
credentials.json
token.json
```

- `credentials.json` contains your Google OAuth client credentials.
- `token.json` is generated after completing the initial OAuth authorization.

The calendar integration uses the Google Calendar API with OAuth 2.0.

> Keep your API keys, OAuth credentials, and token files out of version control.

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/ali-sorathiya64/JobPilot.git

cd JobPilot
```

**2. Install dependencies**

```bash
npm install
```

**3. Configure environment variables**

Create the `.env` file and add your PostgreSQL connection string and Groq API key.

**4. Start PostgreSQL**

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

**7. Start the AI agent**

Open another terminal:

```bash
npx tsx src/agent.ts
```

**8. Start the automated scheduler**

Open another terminal:

```bash
npx tsx src/cron/cron.ts
```

The cron script performs an initial check when started and schedules subsequent checks for 9:00 AM daily.

## Claude Desktop Setup

JobPilot can be connected directly to Claude Desktop through its MCP configuration.

Open the Claude Desktop configuration file:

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
        "C:\\absolute\\path\\to\\JobPilot\\src\\mcp-server.ts"
      ]
    }
  }
}
```

Replace the project path with your actual absolute directory path.

Restart Claude Desktop after saving the configuration.

Once connected, you can ask Claude to:

- Create and update job applications.
- Retrieve application details.
- Track interview rounds.
- Add interview feedback.
- Manage your application status.

## Database Schema

JobPilot currently uses two main tables.

**Applications**

| Column | Description |
|---|---|
| `id` | Unique application ID (UUID) |
| `company` | Company name |
| `role` | Job title |
| `status` | Current application status |
| `applied_at` | Application date |
| `salary` | Expected or listed salary |
| `location` | Job location |
| `job_url` | Job posting URL |
| `notes` | Additional information |

**Interviews**

| Column | Description |
|---|---|
| `id` | Unique interview ID (UUID) |
| `application_id` | Associated application ID |
| `round` | Interview round |
| `scheduled_at` | Interview date and time |
| `feedback` | Interview feedback |

Interview records are associated with applications through a foreign key relationship.

## Project Structure

```text
JobPilot/
├── drizzle/
│   ├── meta/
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
├── docker-compose.yml
├── drizzle.config.ts
├── package.json
└── package-lock.json
```

## Future Improvements

- Add application search and filtering.
- Support multiple user sessions and persistent agent memory.
- Add interview reminders based on actual scheduled interview times.
- Improve application analytics and reporting.
- Add more integrations with job platforms.

---

**JobPilot** — Track applications, manage interviews, and stay on top of your job search.
