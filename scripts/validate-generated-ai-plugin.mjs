import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import unzipper from 'unzipper';

const root = path.resolve(import.meta.dirname, '..');
const read = relative => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const solution = await unzipper.Open.file(path.join(root, 'sharepoint', 'solution', 'my-day.sppkg'));
const teamsPackage = solution.files.find(file => file.path === 'ClientSideAssets/TeamsSPFxApp.zip');
assert(teamsPackage, 'Expected the combined Teams and Copilot package in the SharePoint solution.');
const archive = await unzipper.Open.buffer(await teamsPackage.buffer());
async function entryBytes(name) {
  const file = archive.files.find(item => item.path === name);
  assert(file, `Missing generated ${name}`);
  return file.buffer();
}
async function entry(name) {
  return JSON.parse((await entryBytes(name)).toString('utf8'));
}
const { version, ...appManifest } = await entry('manifest.json');
const { version: sourceVersion, ...sourceAppManifest } = read(path.join('copilot', 'manifest.json'));
assert.match(version, /^\d+\.\d+\.\d+(?:\.\d+)?$/);
assert.equal(version.split('.').slice(0, 3).join('.'), sourceVersion.split('.').slice(0, 3).join('.'));
assert.deepEqual(appManifest, sourceAppManifest, 'Generated Teams app manifest differs from its source.');
assert.equal(appManifest.id, '6aae00b7-e2d7-4481-913a-896db5eba2bd');
assert.deepEqual(appManifest.copilotAgents.declarativeAgents, [{ id: 'myDayAgent', file: 'declarativeAgent.json' }]);
assert.equal(appManifest.staticTabs.length, 1);
assert.deepEqual(appManifest.staticTabs[0].scopes, ['personal']);
const expectedTabUrl = 'https://{teamSiteDomain}/_layouts/15/TeamsLogon.aspx?SPFX=true&dest=/_layouts/15/teamshostedapp.aspx%3Fteams%26personal%26componentId=7a9f58ee-b744-4970-bb55-63afb7cc4420%26forceLocale={locale}';
assert.equal(appManifest.staticTabs[0].contentUrl, expectedTabUrl);
assert(appManifest.validDomains.includes('*.sharepoint.com'));
assert.deepEqual(appManifest.webApplicationInfo, { resource: 'https://{teamSiteDomain}', id: '00000003-0000-0ff1-ce00-000000000000' });
assert.deepEqual(appManifest.icons, { color: 'color.png', outline: 'outline.png' });
for (const icon of Object.values(appManifest.icons)) {
  assert((await entryBytes(icon)).equals(fs.readFileSync(path.join(root, 'copilot', icon))), `Packaged Teams icon ${icon} differs from its source.`);
}
const plugin = await entry('ai-plugin.json');
assert.equal(plugin.$schema, 'https://developer.microsoft.com/json-schemas/copilot/plugin/v2.4/schema.json');
assert.equal(plugin.schema_version, 'v2.4');
assert.deepEqual(plugin.functions, []);
assert.equal(plugin.runtimes.length, 1);
const runtime = plugin.runtimes[0];
assert.equal(runtime.type, 'RemoteMCPServer');
assert.deepEqual(runtime.run_for_functions, ['*']);
assert.deepEqual(runtime.spec, { url: '{{TENANT_MCP_URL}}' });
assert.equal(runtime.auth.type, 'None');
for (const [name, maximum] of [['name_for_human', 20], ['description_for_human', 100], ['description_for_model', 2048]]) {
  assert(typeof plugin[name] === 'string' && plugin[name].trim() && [...plugin[name]].length <= maximum, `Invalid ${name}`);
}
const agent = await entry('declarativeAgent.json');
const canonical = read(path.join('config', 'conversation-starters.json')).starters;
const prompts = canonical.map(({ title, text }) => ({ title, text }));
assert.deepEqual(agent.conversation_starters, prompts);
assert.deepEqual(read(path.join('copilot', 'declarativeAgent.json')).conversation_starters, prompts);
assert.equal(new Set(canonical.map(starter => starter.text)).size, canonical.length);
const require = createRequire(path.join(root, 'package.json'));
const schema = require(path.join(root, 'lib-commonjs', 'copilotComponents', 'myDay', 'MyDayCopilotComponentProperties.js')).default;
assert(!schema.required?.length, 'My Day must accept a useful empty invocation.');
assert(!schema.properties.message, 'Unused message input must not be advertised.');
assert(schema.properties.focus.description, 'Focus needs a meaningful extraction description.');
const manifest = read(path.join('src', 'copilotComponents', 'myDay', 'MyDayCopilotComponent.manifest.json'));
assert.equal(manifest.tools[0].name, 'MyDayTool');
assert.deepEqual(read(path.join('config', 'copilot-agent.json')).agents[0].components, [manifest.id]);
for (const starter of canonical) {
  assert.equal(starter.tool, 'MyDayTool');
  assert(schema.properties.focus.enum.includes(starter.properties.focus), 'Starter has an unsupported focus.');
}
assert.equal(new Set(canonical.map(starter => starter.properties.focus)).size, canonical.length, 'Single-tool starter focuses must be distinct.');
const instructions = fs.readFileSync(path.join(root, 'copilot', 'instruction.txt'), 'utf8').replace(/\r\n/g, '\n').trim();
assert(instructions.includes('MyDayTool'));
assert(agent.instructions.replace(/\r\n/g, '\n').includes(instructions), 'Packaged instructions are stale.');
console.log(`Verified Teams app ${version}, the personal tab, GA dynamic MCP discovery and four distinct visible starter focuses owned by MyDayTool.`);
