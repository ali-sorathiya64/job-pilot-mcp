import { createApplicationUsingMCP, getAllApplicationsUsingMCP ,updateApplicationDetailsUsingMCP} from "./client";

const main = async()=>{
    
await createApplicationUsingMCP();
await getAllApplicationsUsingMCP();
await updateApplicationDetailsUsingMCP("application-id", "screening", "Application is under screening.");


}

main();
