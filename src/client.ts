import { Client } from "@prefecthq/fastmcp-ts/client";

export const client = await Client.connect('http://localhost:3000/mcp');

export const createApplicationUsingMCP = async () => {
    await client.callTool('create-application', {
        company: "Google",
        role: "SDE",
        status: "applied",
        salary: "25 LPA",
        location: "Bangalore"
    });
}

export const updateApplicationDetailsUsingMCP = async (
    id: string,
    status: "applied" | "screening" | "interview" | "offer" | "rejected" | "withdrawn",
    notes: string
) => {
    await client.callTool('update-application', { id, status, notes });
}

export const getAllApplicationsUsingMCP = async () => {
    try {
        const result = await client.callTool('get-applications');
        const applications = result.structuredContent
        console.log(applications);
    } catch (error) {
        console.log(error);
    }
}

export const getToolsFromMCPServer = async () => {
    const tools = await client.listTools();
    if (!tools) return console.log("No tools found");
    const allTools = tools.map((tool) => tool.name);
    console.log(allTools);
}