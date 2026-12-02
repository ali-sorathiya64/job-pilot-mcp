import fs from "fs";
import path from "path";
import readline from "node:readline/promises"; // Yahan readline import kiya
import { stdin as input, stdout as output } from "node:process";
import { google } from "googleapis";
import { OAuth2Client } from "google-auth-library";

const SCOPES = ["https://www.googleapis.com/auth/calendar"];
const TOKEN_PATH = path.join(process.cwd(), "token.json");
const CREDENTIALS_PATH = path.join(process.cwd(), "credentials.json");

export const getCalendarClient = async () => {
  const content = fs.readFileSync(CREDENTIALS_PATH, "utf-8");
  const keys = JSON.parse(content);
  const key = keys.installed || keys.web;

  const auth = new OAuth2Client(key.client_id, key.client_secret, key.redirect_uris[0]);

  if (fs.existsSync(TOKEN_PATH)) {
    const token = fs.readFileSync(TOKEN_PATH, "utf-8");
    auth.setCredentials(JSON.parse(token));
  } else {
    const authUrl = auth.generateAuthUrl({
      access_type: "offline",
      scope: SCOPES,
    });
    
    console.log("\nAuthorize this app by visiting this url:\n", authUrl);
    
    
    const rl = readline.createInterface({ input, output });
    const code = await rl.question("\nEnter the code from that page here: ");
    rl.close();

    const { tokens } = await auth.getToken(code);
    auth.setCredentials(tokens);
    fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens));
    console.log("Token stored to", TOKEN_PATH);
  }

  return google.calendar({ version: "v3", auth });
};