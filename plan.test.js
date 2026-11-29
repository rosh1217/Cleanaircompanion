const test = require("node:test");
const assert = require("node:assert");
const P = require("./plan.js");

const texts = (plan) => plan.sections.flatMap((s) => s.tips.map((t) => t.action));

test("AQI bands follow CPCB cut-offs", () => {
  assert.strictEqual(P.aqiCategory(50).key, "good");
  assert.strictEqual(P.aqiCategory(51).key, "satisfactory");
  assert.strictEqual(P.aqiCategory(201).key, "poor");
  assert.strictEqual(P.aqiCategory(301).key, "very-poor");
  assert.strictEqual(P.aqiCategory(450).key, "severe");
});

test("invalid AQI is rejected", () => {
  for (const bad of [-1, "abc", NaN, "", null]) assert.throws(() => P.aqiCategory(bad), RangeError);
});

test("every tip has an action and an impact explanation", () => {
  const plan = P.buildPlan({ city: "Pune", aqi: 320, kids: true, cook: "bio", heat: "fire", home: "slum" });
  for (const s of plan.sections) for (const t of s.tips) {
    assert.ok(t.action.length > 5); assert.ok(t.impact.length > 10);
  }
});

test("N95 advice appears only when AQI is high", () => {
  assert.ok(texts(P.buildPlan({ aqi: 250 })).some((t) => /N95/.test(t)));
  assert.ok(!texts(P.buildPlan({ aqi: 80 })).some((t) => /N95/.test(t)));
});

test("vulnerable households are told to stay indoors on poor days", () => {
  assert.ok(texts(P.buildPlan({ aqi: 250, kids: true })).some((t) => /indoors/.test(t)));
});

test("biomass cooking triggers a clean-fuel recommendation", () => {
  assert.ok(texts(P.buildPlan({ aqi: 150, cook: "bio" })).some((t) => /LPG, PNG or induction/.test(t)));
});

test("purifier owners get different indoor advice than non-owners", () => {
  const a = texts(P.buildPlan({ aqi: 150, purifier: true })).join("|");
  const b = texts(P.buildPlan({ aqi: 150, purifier: false })).join("|");
  assert.notStrictEqual(a, b);
});

test("city selects regional context, with a generic fallback", () => {
  assert.strictEqual(P.regionFor("New Delhi").name, "Delhi-NCR");
  assert.strictEqual(P.regionFor("nagpur").name, "Nagpur");
  assert.strictEqual(P.regionFor("Atlantis").name, "your area");
  assert.ok(P.buildPlan({ city: "Delhi", aqi: 300 }).sections.at(-1).title.includes("Delhi-NCR"));
});

test("demo answers are topical and mention the AQI", () => {
  assert.match(P.demoAnswer("which mask?", { aqi: 260, city: "Pune" }), /N95/);
  assert.match(P.demoAnswer("hello", { aqi: 260 }), /AQI 260/);
});
