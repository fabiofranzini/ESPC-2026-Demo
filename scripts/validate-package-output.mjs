import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import unzipper from 'unzipper';
const root = path.resolve(import.meta.dirname, '..');
const bytes = fs.readFileSync(path.join(root, 'sharepoint', 'solution', 'my-day.sppkg'));
const archive = await unzipper.Open.buffer(bytes);
const javascript = archive.files.filter(entry => /ClientSideAssets\/.*\.js$/i.test(entry.path));
const agents = archive.files.filter(entry => /ClientSideAssets\/.*\.zip$/i.test(entry.path));
const agentPackageNames = ['TeamsSPFxApp.zip', 'myday-agent.zip'];
assert.deepEqual(agents.map(file => file.path).sort(), agentPackageNames.map(name => `ClientSideAssets/${name}`), 'Expected the generated agent and developer-provided Teams ZIPs.');
const bundles = javascript.filter(entry => /\/my-day-copilot-component_[a-f0-9]{20}\.js$/i.test(entry.path));
const locales = javascript.filter(entry => /\/MyDayWebPartStrings_en-us_[a-f0-9]{32}\.js$/i.test(entry.path));
assert.equal(bundles.length, 1, 'Expected one shared My Day application bundle.');
assert.equal(locales.length, 1, 'Expected the web part property pane strings.');
assert.equal(javascript.length, bundles.length + locales.length, 'Unexpected JavaScript in the package.');
assert(bytes.length < 10 * 1024 * 1024, 'Package exceeds the reviewed 10 MiB sample limit.');
for (const file of javascript) {
  assert((await file.buffer()).equals(fs.readFileSync(path.join(root, 'release', 'assets', path.basename(file.path)))), 'Packaged UI code is stale.');
}

const xmlEntities = { quot: '"', apos: "'", amp: '&', lt: '<', gt: '>' };
const definitions = archive.files.filter(entry => /\/(?:WebPart|CopilotComponent)_[a-f0-9-]+\.xml$/i.test(entry.path));
const manifests = await Promise.all(definitions.map(async (definition) => {
  const attribute = (await definition.buffer()).toString('utf8').match(/\bComponentManifest="([^"]+)"/);
  assert(attribute, 'Packaged component definition must contain a manifest.');
  return JSON.parse(attribute[1].replace(/&(quot|apos|amp|lt|gt);/g, (_, entity) => xmlEntities[entity]));
}));
assert.deepEqual(manifests.map(manifest => manifest.componentType).sort(), ['CopilotComponent', 'WebPart']);
const webPart = manifests.find(manifest => manifest.componentType === 'WebPart');
const copilot = manifests.find(manifest => manifest.componentType === 'CopilotComponent');
assert.equal(webPart.id, '7a9f58ee-b744-4970-bb55-63afb7cc4420');
assert.equal(copilot.id, '5daff8b9-9c39-4c9c-a32b-98ab4ab6c8da');
assert.equal(webPart.alias, 'MyDayWebPart');
assert.deepEqual(webPart.supportedHosts, ['SharePointWebPart', 'TeamsPersonalApp']);
assert.deepEqual(webPart.preconfiguredEntries[0].properties, { title: 'My Day' });
const toolboxIconPath = webPart.preconfiguredEntries[0].iconImageUrl;
assert.match(toolboxIconPath, /^my-day-toolbox_[a-f0-9]{32}\.png$/i);
const toolboxIcon = archive.files.find(file => file.path === `ClientSideAssets/${toolboxIconPath}`);
assert(toolboxIcon, 'Expected the SharePoint toolbox icon in the package.');
const iconBytes = await toolboxIcon.buffer();
assert(iconBytes.equals(fs.readFileSync(path.join(root, 'src', 'webparts', 'myDay', 'my-day-toolbox.png'))), 'Packaged SharePoint toolbox icon differs from its source.');
assert.equal(iconBytes.readUInt32BE(16), 40);
assert.equal(iconBytes.readUInt32BE(20), 28);
assert.deepEqual(copilot.tools.map(tool => tool.name), ['MyDayTool']);
assert.deepEqual(copilot.tools[0].propertiesSchema.properties.focus.enum, ['summary', 'meetings', 'tasks', 'news', 'mail', 'plan']);
assert.equal(webPart.loaderConfig.scriptResources.MyDayWebPartStrings.path, path.basename(locales[0].path));
for (const { loaderConfig } of manifests) {
  assert.equal(loaderConfig.scriptResources[loaderConfig.entryModuleId].path, path.basename(bundles[0].path));
}
assert.notEqual(webPart.loaderConfig.exportName, copilot.loaderConfig.exportName);
const embeddedAgents = await Promise.all(agentPackageNames.map(async name => {
  const file = agents.find(entry => entry.path === `ClientSideAssets/${name}`);
  const embedded = await file.buffer();
  assert(embedded.equals(fs.readFileSync(path.join(root, 'teams', name))), `Embedded ${name} differs from the current Teams ZIP.`);
  return embedded;
}));
assert(embeddedAgents[0].equals(embeddedAgents[1]), 'The embedded Teams and agent ZIPs must be identical.');

const appManifest = archive.files.find(file => file.path === 'AppManifest.xml');
assert(appManifest, 'Expected the SharePoint app manifest in the package.');
const appManifestXml = (await appManifest.buffer()).toString('utf8');
const { solution } = JSON.parse(fs.readFileSync(path.join(root, 'config', 'package-solution.json'), 'utf8'));
assert(appManifestXml.includes(`ProductID="${solution.id}"`));
assert(appManifestXml.includes(`Version="${solution.version}"`));
assert(appManifestXml.includes('ResourceId="Work IQ" Scope="WorkIQAgent.Ask"'));
assert(appManifestXml.includes('ResourceId="Azure Machine Learning Services" Scope="user_impersonation"'));
console.log(JSON.stringify({ packageBytes: bytes.length, applicationBundles: bundles.length, bundleBytes: bundles[0].uncompressedSize, localeResources: locales.length, components: manifests.length, toolboxIcons: 1, embeddedAgents: agents.length }));
