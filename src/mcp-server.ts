import { FastMCP } from "@prefecthq/fastmcp-ts/server";
import { z } from "zod";
import { createApplication, deleteApplication, getAllApplications, getApplicationById, updateApplicationDetails } from "./services/applications";
import { addInterviewFeedback, getInterviewsForApplication, scheduleInterview } from "./services/interview";

const mcpServer = new FastMCP({ name: "job-portal", version: "1.0.0" });


//createApplication tool
mcpServer.tool(
  {
    name: "create-application",
    description: "Creates a new job application record.",
    input: z.object({
      company: z.string().describe("Company name"),
      role: z.string().describe("Job title or role"),
      status: z.enum(["applied", "screening", "interview", "offer", "rejected", "withdrawn"]).optional().describe("Current status"),
      salary: z.string().optional().describe("Salary details"),
      location: z.string().optional().describe("Job location"),
      jobUrl: z.string().optional().describe("Link to job posting"),
      notes: z.string().optional().describe("Additional notes")
    }),
  },
  async ({ company, role, status, salary, location, jobUrl, notes }) => {
    const newApplication = await createApplication({ 
      company, role, status, salary, location, jobUrl, notes 
    });
    return {
      message: "Application created successfully",
      application: newApplication
    };
  }
);


// getApplications tool
mcpServer.tool(
  {
    name: "get-applications",
    description: "Retrieves a list of all job applications.",
  },
  async () => {
    const applications = await getAllApplications();
    return {
        message: "Fetched all applications",
        applications
    }
  }
)

//getApplicationById tool
mcpServer.tool(
  {
    name: "get-application",
    description: "Fetches details of a specific application by its ID.",
    input: z.object({
      id: z.string().describe("Application ID")
    }),
  },
  async ({ id }) => {
    const application = await getApplicationById(id);
    return {
        message: "Application fetched",
        application
    }
  }
)

//updateApplication Tool
mcpServer.tool(
  {
    name: "update-application",
    description: "Updates the details of an existing application.",
    input: z.object({
      id: z.string().describe("Application ID"),
      company: z.string().optional().describe("Company name"),
      role: z.string().optional().describe("Role"),
      status: z.enum(["applied", "screening", "interview", "offer", "rejected", "withdrawn"]).optional().describe("Status"),
      salary: z.string().optional().describe("Salary"),
      location: z.string().optional().describe("Location"),
      jobUrl: z.string().optional().describe("Job URL"),
      notes: z.string().optional().describe("Notes"),
    }),
  },
  async ({ id, company, role, status, salary, location, jobUrl, notes }) => {
    const application = await updateApplicationDetails(id, { company, role, status, salary, location, jobUrl, notes });
    return { message: "Application updated successfully", application };
  }
);


// delete-application tool
mcpServer.tool(
  {
    name: "delete-application",
    description: "Deletes an application record permanently.",
    input: z.object({
      id: z.string().describe("Application ID")
    })
  },
  async ({ id }) => {
    const application = await deleteApplication(id);
    return {
        message: "Application deleted successfully",
        application
    }
  }
)

// schedule-interview 
mcpServer.tool(
  {
    name: "schedule-interview",
    description: "Schedules a new interview round for an application.",
    input: z.object({
      applicationId: z.string().describe("Application ID"),
      round: z.string().describe("Interview round (e.g., DSA, HR)"),
      scheduledAt: z.string().optional().describe("Date and time (ISO format)"),
      feedback: z.string().optional().describe("Initial feedback"),
    }),
  },
  async ({ applicationId, round, scheduledAt, feedback }) => {
    const interview = await scheduleInterview({
      applicationId,
      round,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
      feedback,
    });
    return {
      message: "Interview scheduled successfully",
      interview,
    };
  }
);

// get-interviews
mcpServer.tool(
  {
    name: "get-interviews",
    description: "Lists all interviews for a specific application.",
    input: z.object({
      applicationId: z.string().describe("Application ID"),
    }),
  },
  async ({ applicationId }) => {
    const interviews = await getInterviewsForApplication(applicationId);
    return {
      message: "Interviews fetched successfully",
      interviews,
    };
  }
);

// add-interview-feedback
mcpServer.tool(
  {
    name: "add-interview-feedback",
    description: "Adds or updates feedback for a specific interview.",
    input: z.object({
      id: z.string().describe("Interview ID"),
      feedback: z.string().describe("Feedback text"),
    }),
  },
  async ({ id, feedback }) => {
    const interview = await addInterviewFeedback(id, feedback);
    return {
      message: "Feedback added successfully",
      interview,
    };
  }
);


mcpServer.run().catch(console.error);