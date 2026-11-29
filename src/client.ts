import {Client} from '@prefecthq/fastmcp-ts/client';


export const client = await Client.connect("http://127.0.0.1:3000/mcp");

export  const creatApplicationUsingMCP  = async ()=>{
      const result = await client.callTool('create-application', {
    company: "Google",
    role: "SDE",
    location: "Bangalore",
    salary: "25 LPA"
  });
  
  console.log("MCP Tool Result:", result);
  return result;

}