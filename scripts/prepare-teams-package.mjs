import { copyFile } from 'node:fs/promises';

const agentPackage = new URL('../teams/myday-agent.zip', import.meta.url);
const teamsPackage = new URL('../teams/TeamsSPFxApp.zip', import.meta.url);

// Reuse Heft's fully generated Copilot ZIP under the filename SharePoint recognizes for Teams sync.
await copyFile(agentPackage, teamsPackage);
