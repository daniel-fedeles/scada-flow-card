const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync(require("node:path").join(__dirname, "../scada-flow-card.js"), "utf8");
const registry = new Map();
const context = {
  HTMLElement: class {},
  customElements: { get: k => registry.get(k), define: (k,v) => registry.set(k,v) },
  window: {}
};
vm.runInNewContext(source + `\n globalThis.testAPI={starter,normalize,route,flowState,entityOK,safeColor};`, context);
const {starter,normalize,route,flowState,entityOK,safeColor} = context.testAPI;
const preset = starter();
assert.equal(preset.nodes.length,19);
assert.equal(new Set(preset.nodes.map(n=>n.id)).size,19);
assert.equal(normalize(preset).edges.length,preset.edges.length);
assert.equal(entityOK("sensor.power"),true);
assert.equal(entityOK("bad"),false);
assert.equal(safeColor("url(evil)"),"#64f3ff");
const edge = {entity:"sensor.power",threshold:10};
assert.equal(flowState(edge,{"sensor.power":{state:"12"}}),1);
assert.equal(flowState(edge,{"sensor.power":{state:"-12"}}),-1);
assert.equal(flowState(edge,{"sensor.power":{state:"10"}}),0);
assert.equal(flowState(edge,{"sensor.power":{state:"unavailable"}}),0);
assert.equal(flowState({entity:"binary_sensor.flow"},{"binary_sensor.flow":{state:"on"}}),1);
assert.match(route(preset.nodes[0],preset.nodes[4]),/^M/);
assert.ok(registry.has("scada-flow-card"));
assert.ok(registry.has("scada-flow-editor"));
console.log("SCADA Flow smoke tests passed");
