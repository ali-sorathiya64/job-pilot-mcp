
<div align="center">

# JobPilot

### Your job search, connected.

**An AI-powered job application tracker built with Model Context Protocol and LangGraph.**

<br/>

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![MCP](https://img.shields.io/badge/MCP-Model_Context_Protocol-6859D9?style=flat-square)](https://modelcontextprotocol.io/)
[![LangGraph](https://img.shields.io/badge/LangGraph-1C3C3C?style=flat-square&logo=langchain&logoColor=white)](https://www.langchain.com/langgraph)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

<br/>

[Architecture](#architecture) · [Features](#what-it-does) · [Setup](#getting-started) · [Claude Desktop](#claude-desktop)

</div>

---

## Overview

JobPilot is a small job-tracking system with an AI interface.

Instead of manually managing application records, you can ask an LLM to create applications, update statuses, retrieve interview details, and manage feedback through MCP tools.

The project combines three pieces:

- **MCP Server** — exposes job application and interview operations as tools.
- **LangGraph Agent** — connects an LLM to those tools and supports conversational interaction.
- **Automation** — checks application activity, sends Discord notifications, and integrates with Google Calendar.

## Architecture

The system is divided into three parts: client interfaces, the JobPilot runtime, and external services.

```mermaid
flowchart TB
    %% CLIENT LAYER
    subgraph CLIENTS["01 / CLIENTS"]
        direction LR
        CLAUDE["Claude Desktop"]
        CURSOR["Cursor"]
        CLI["Terminal Agent"]
    end

    %% APPLICATION LAYER
    subgraph CORE["02 / JOBPILOT"]
        direction TB

        subgraph AI["AI RUNTIME"]
            direction LR
            AGENT["LangGraph Agent<br/>Groq LLM"]
            MEMORY[("MemorySaver<br/>Conversation State")]
            ADAPTER["MCP Adapter"]
            AGENT <--> MEMORY
            AGENT <--> ADAPTER
        end

        subgraph MCP["TOOL RUNTIME"]
            SERVER["FastMCP Server<br/>job-pilot"]

            subgraph GROUPS["EXPOSED TOOLS"]
                direction LR
                APPS["Application Tools<br/>Create · Read · Update<br/>Delete · List"]
                INTERVIEWS["Interview Tools<br/>Schedule · Retrieve<br/>Feedback"]
            end

            SERVER --> APPS
            SERVER --> INTERVIEWS
        end

        subgraph SERVICES["BUSINESS LOGIC"]
            direction LR
            APP_SERVICE["Application Service"]
            INTERVIEW_SERVICE["Interview Service"]
        end

        CRON["Daily Scheduler<br/>node-cron · 09:00"]
    end

    %% DATA LAYER
    subgraph DATA["03 / DATA"]
        direction LR
        ORM["Drizzle ORM"]
        DB[("PostgreSQL")]
        ORM <--> DB
    end

    %% EXTERNAL SERVICES
    subgraph EXTERNAL["04 / INTEGRATIONS"]
        direction LR
        GROQ["Groq API"]
        DISCORD["Discord Webhook"]
        GOOGLE["Google Calendar API"]
    end

    %% CLIENT CONNECTIONS
    CLAUDE <-->|"MCP / stdio"| SERVER
    CURSOR <-->|"MCP / stdio"| SERVER
    CLI --> AGENT

    %% AGENT CONNECTION
    AGENT <-->|"Tool discovery & execution"| ADAPTER
    ADAPTER <-->|"MCP / stdio"| SERVER
    AGENT <-->|"Inference"| GROQ

    %% TOOL EXECUTION
    APPS --> APP_SERVICE
    INTERVIEWS --> INTERVIEW_SERVICE

    APP_SERVICE --> ORM
    INTERVIEW_SERVICE --> ORM

    %% AUTOMATION
    CRON -->|"Read applications via MCP"| ADAPTER
    CRON -->|"Follow-up alerts"| DISCORD
    CRON -->|"Interview events"| GOOGLE

    %% STYLING
    classDef client fill:#172554,stroke:#3B82F6,color:#DBEAFE
    classDef agent fill:#312E81,stroke:#818CF8,color:#E0E7FF
    classDef server fill:#164E63,stroke:#22D3EE,color:#CFFAFE
    classDef service fill:#27272A,stroke:#71717A,color:#FAFAFA
    classDef database fill:#14532D,stroke:#4ADE80,color:#DCFCE7
    classDef external fill:#422006,stroke:#FBBF24,color:#FEF3C7
    classDef automation fill:#581C87,stroke:#C084FC,color:#F3E8FF

    class CLAUDE,CURSOR,CLI client
    class AGENT,MEMORY,ADAPTER agent
    class SERVER,APPS,INTERVIEWS server
    class APP_SERVICE,INTERVIEW_SERVICE service
    class ORM,DB database
    class GROQ,DISCORD,GOOGLE external
    class CRON automation

    style CLIENTS fill:#0F172A,stroke:#334155,color:#CBD5E1
    style CORE fill:#111827,stroke:#475569,color:#E2E8F0
    style AI fill:#1E1B4B,stroke:#6366F1,color:#E0E7FF
    style MCP fill:#083344,stroke:#0891B2,color:#CFFAFE
    style GROUPS fill:#164E63,stroke:#0891B2,color:#CFFAFE
    style SERVICES fill:#18181B,stroke:#71717A,color:#E4E4E7
    style DATA fill:#052E16,stroke:#16A34A,color:#DCFCE7
    style EXTERNAL fill:#422006,stroke:#D97706,color:#FEF3C7
```

### How it works

1. A client sends a request through MCP or the terminal-based AI agent.
2. The LangGraph agent interprets the request and selects an appropriate tool.
3. The MCP adapter discovers and invokes tools exposed by the FastMCP server.
4. The server delegates the operation to the corresponding service.
5. Drizzle ORM executes the database operation against PostgreSQL.
6. The result is returned to the client through the MCP connection.

The scheduled process also uses the MCP adapter to retrieve applications and handles notifications and calendar integrations separately.

## What it does

### Application management

Five MCP tools handle the application lifecycle.

| Tool | Operation |
|:--|:--|
| `create-application` | Create an application with company, role, salary and other details |
| `get-applications` | Retrieve all applications |
| `get-application` | Find an application using its ID |
| `update-application` | Modify application details or status |
| `delete-application` | Remove an application |

Supported application statuses:

`applied` · `screening` · `interview` · `offer` · `rejected` · `withdrawn`

### Interview tracking

Three additional tools handle interview records.

| Tool | Operation |
|:--|:--|
| `schedule-interview` | Create an interview round linked to an application |
| `get-interviews` | Retrieve interview rounds for an application |
| `add-interview-feedback` | Add or update interview feedback |

Each interview is associated with its parent application through a PostgreSQL foreign key.

### Conversational AI

The LangGraph agent provides a natural language interface over the MCP tools.

**Example interactions**

```text
You:
Add an application at Google for Backend Developer.
The salary is 12 LPA and the location is Bangalore.

Agent:
Application created successfully.
```

```text
You:
Show me all applications currently in the interview stage.

Agent:
Here are your applications with interview status...
```

```text
You:
Add feedback to my technical interview.

Agent:
Which interview would you like to update?
```

The agent uses `MemorySaver` with a session thread ID to maintain conversational context during its session.

### Background automation

The project includes a separate scheduled process built with `node-cron`.

| Task | Behaviour |
|:--|:--|
| Daily check | Runs at 9:00 AM |
| Follow-up detection | Finds applications pending for at least 7 days |
| Discord notifications | Sends a daily application digest |
| Calendar integration | Creates Google Calendar events for applications in interview status |

The scheduler also performs an initial check when started.

## Under the hood

### Database design

JobPilot uses two primary tables.

```mermaid
erDiagram
    APPLICATIONS ||--o{ INTERVIEWS : has

    APPLICATIONS {
        uuid id PK
        text company
        text role
        enum status
        date applied_at
        text salary
        text location
        text job_url
        text notes
        timestamp created_at
    }

    INTERVIEWS {
        uuid id PK
        uuid application_id FK
        text round
        timestamp scheduled_at
        text feedback
        timestamp created_at
    }
```

**Relationship:** One application can have multiple interview rounds. Deleting an application also deletes its associated interview records through the foreign key cascade.

### Technology choices

| Layer | Technology | Responsibility |
|:--|:--|:--|
| Runtime | Node.js + TypeScript | Application runtime |
| MCP | FastMCP | Tool registration and server |
| Agent | LangGraph | Agent execution and memory |
| LLM | Groq API | Model inference |
| Integration | MCP Adapter | Connecting agent to MCP tools |
| Persistence | PostgreSQL | Application and interview records |
| ORM | Drizzle | Database queries and migrations |
| Scheduler | node-cron | Scheduled application checks |
| Notifications | Discord Webhooks | Application alerts |
| Calendar | Google Calendar API | Calendar event creation |
| Infrastructure | Docker | Database containerization |

## Getting Started

### Requirements

- Node.js and npm
- Docker and Docker Compose
- Groq API key
- Google Cloud OAuth credentials (for Calendar integration)
- Discord Webhook URL (optional)

### 1. Clone the repository

```bash
git clone https://github.com/ali-sorathiya64/JobPilot.git

cd JobPilot
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

Create a `.env` file in the project root.

```env
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5434/DATABASE

GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile

DISCORD_WEBHOOK_URL=your_discord_webhook_url
```

`GROQ_MODEL` is configurable. The application also has a model fallback in its agent configuration.

### 4. Start PostgreSQL

```bash
docker compose up -d
```

Make sure the database port and credentials match your `DATABASE_URL`.

### 5. Apply database migrations

```bash
npx drizzle-kit migrate
```

### 6. Start JobPilot

Run each process in a separate terminal.

**MCP Server**

```bash
npx tsx src/mcp-server.ts
```

**LangGraph Agent**

```bash
npx tsx src/agent.ts
```

**Background Scheduler**

```bash
npx tsx src/cron/cron.ts
```

The agent provides an interactive terminal prompt. The MCP server can independently be connected to compatible MCP clients.

## Claude Desktop

JobPilot can be registered as a local MCP server in Claude Desktop.

Open the configuration file:

**Windows**

```text
%APPDATA%\Claude\claude_desktop_config.json
```

Add the following:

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

Replace the path with your actual project directory.

Restart Claude Desktop. The JobPilot tools should now appear in the available MCP tools.

No separate HTTP server needs to be started for this integration; Claude launches the MCP server through stdio.

## External Integrations

<details>
<summary><strong>Google Calendar setup</strong></summary>

1. Open the Google Cloud Console.
2. Create or select a project.
3. Enable the Google Calendar API.
4. Configure OAuth consent and create OAuth client credentials.
5. Download the credentials file as `credentials.json`.
6. Place it in the project root.

The initial authorization flow generates `token.json`, which is used for subsequent requests.

</details>

<details>
<summary><strong>Discord webhook setup</strong></summary>

1. Open your Discord server settings.
2. Navigate to Integrations → Webhooks.
3. Create a webhook and copy its URL.
4. Add the URL to `DISCORD_WEBHOOK_URL` in `.env`.

</details>

## Project Structure

```text
JobPilot/
│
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

## Current Scope

JobPilot currently focuses on local job application management, conversational tool execution, and basic workflow automation.

Some possible next steps:

- Application filtering and search.
- Persistent conversation history across restarts.
- More flexible interview scheduling and reminders.
- Application analytics and progress summaries.
- Support for additional MCP clients.

---

<div align="center">

**Built to make job tracking a little less manual.**

`JobPilot` · TypeScript · MCP · LangGraph

</div>
