/* plan.js - pure logic (no DOM). Works in the browser (window.SmogPlan) and Node (require). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SmogPlan = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // India CPCB AQI bands.
  const BANDS = [
    { max: 50, key: "good", label: "Good" },
    { max: 100, key: "satisfactory", label: "Satisfactory" },
    { max: 200, key: "moderate", label: "Moderate" },
    { max: 300, key: "poor", label: "Poor" },
    { max: 400, key: "very-poor", label: "Very poor" },
    { max: Infinity, key: "severe", label: "Severe" },
  ];

  function aqiCategory(aqi) {
    const n = Number(aqi);
    if (aqi === "" || aqi === null || !Number.isFinite(n) || n < 0) {
      throw new RangeError("AQI must be a non-negative number");
    }
    const i = BANDS.findIndex((b) => n <= b.max);
    return Object.assign({ index: i }, BANDS[i]);
  }

  // Regional context: commonly cited winter smog drivers (general, not live data).
  const REGIONS = [
    { re: /delhi|noida|gurgaon|gurugram|ghaziabad|faridabad/i, name: "Delhi-NCR",
      sources: "vehicles, construction dust, waste burning and seasonal crop-residue smoke, trapped by cold, still winter air",
      action: "Check for GRAP (Graded Response Action Plan) restrictions and follow school and construction advisories",
      impact: "GRAP stages restrict the biggest local sources when AQI rises, so following them keeps your family out of the worst episodes." },
    { re: /pune|pimpri/i, name: "Pune",
      sources: "fast-growing vehicle traffic, construction and road dust, and winter temperature inversions",
      action: "Avoid peak-traffic corridors and use PMPML or metro where available",
      impact: "Traffic corridors can hold noticeably more fine particles than side streets, so route choice lowers your daily dose." },
    { re: /nagpur/i, name: "Nagpur",
      sources: "road and construction dust, vehicles, industry, regional coal-based power, and waste burning",
      action: "Cover or sprinkle dusty sites in your area and report open waste burning to the civic body",
      impact: "Dust and open burning are controllable local sources, so each one stopped cleans the air for the whole street." },
    { re: /mumbai|thane|navi mumbai/i, name: "Mumbai",
      sources: "construction dust, vehicles, industry and port activity",
      action: "Ask your housing society to follow dust-control rules at nearby construction sites",
      impact: "Covered and sprinkled sites cut coarse dust that otherwise settles into homes and lungs." },
    { re: /kolkata|howrah/i, name: "Kolkata",
      sources: "vehicles, industry and biomass burning, held low by winter inversions",
      action: "Avoid burning garbage and biomass for warmth and report it locally",
      impact: "Open burning is a major winter source, so ending it near you reduces exposure for the whole lane." },
  ];
  const GENERIC = { name: "your area", sources: "vehicles, dust, open burning, cooking and heating fuels, worsened by cold, still winter air",
    action: "Ask your local civic body or residents’ association to publish daily AQI and act on open burning",
    impact: "Shared information makes whole neighbourhoods change habits together, which is where measurable improvement comes from." };

  function regionFor(city) {
    return REGIONS.find((r) => r.re.test(String(city || ""))) || GENERIC;
  }

  const DEFAULTS = { city: "", aqi: 100, commute: "bus", cook: "lpg", heat: "none", home: "flat",
    kids: false, old: false, asthma: false, preg: false, purifier: false, outdoor: false };

  const tip = (action, impact) => ({ action, impact });

  function buildPlan(input) {
    const p = Object.assign({}, DEFAULTS, input);
    const band = aqiCategory(p.aqi);
    const high = p.aqi > 200, severe = p.aqi > 300;
    const vulnerable = p.kids || p.old || p.asthma || p.preg;
    const region = regionFor(p.city);
    const plan = [];

    const day = [];
    if (p.aqi <= 100) day.push(tip("Enjoy outdoor activity as normal", "Air is fine today, so exercise outdoors gives the full heart and lung benefit without a pollution penalty."));
    else {
      day.push(tip("Shift outdoor time to mid-day (about 12 to 4 pm)", "Cold air traps pollutants near the ground in early morning and late evening, so the same walk can mean a smaller dose in the afternoon."));
      if (high) day.push(tip(vulnerable ? "Keep children, elders and anyone with lung, heart or pregnancy concerns indoors today" : "Move workouts indoors",
        "At poor levels and above, hard exercise outdoors can multiply the polluted air reaching deep into your lungs, since you breathe several times more air per minute."));
      if (severe) day.push(tip("Skip outdoor play, school sports and morning walks", "At very poor or severe levels even healthy people can get throat irritation, coughing and reduced lung function."));
    }
    if (high) day.push(tip("Wear a well-fitted N95 or FFP2 mask outdoors, not a cloth or surgical mask", "A properly sealed N95 filters about 95% of fine particles, while loose cloth or surgical masks let much of PM2.5 through. Fit matters more than price."));
    if (p.outdoor && high) day.push(tip("Take short indoor breaks every hour and carry a spare mask", "Fewer cumulative hours of exposure lowers your daily dose, and a damp or dirty mask stops filtering well."));
    plan.push({ id: "routine", title: "Today’s routine", tips: day });

    const mobility = {
      two: tip("Combine errands into one trip and use bus or metro for the longest leg", "Cold starts and short trips emit the most per km, so trip-chaining plus transit can cut your tailpipe emissions on those days by well over half."),
      car: tip("Carpool or take the metro or bus 2 to 3 days a week", "A full carpool splits the same tailpipe emissions across riders, and transit emits far less per passenger than a private car."),
      bus: tip("Keep it up, and walk the first and last kilometre on better-air days", "You are already among the lowest-emission commuters, since public transport emits a fraction per passenger."),
      walk: tip("Choose quieter back streets over main roads", "Pollution beside heavy traffic can be several times higher than a block away, so route choice noticeably cuts exposure."),
      wfh: tip("Use remote days on the worst-AQI days", "Every trip not made removes both your exposure and your emissions."),
    };
    plan.push({ id: "mobility", title: "Low-emission mobility", tips: [
      mobility[p.commute] || mobility.bus,
      tip("Switch the engine off at red lights and school drop-off queues", "An idling engine emits continuously while going nowhere, and idle-free zones outside schools directly protect children."),
      tip("Keep PUC emission checks current and tyres properly inflated", "Well-maintained engines burn cleaner, and correct tyre pressure can improve fuel use by a few percent."),
    ] });

    const indoor = [];
    indoor.push(p.purifier
      ? tip("Run your purifier in the bedroom or living area with doors and windows shut", "A right-sized HEPA purifier can cut indoor PM2.5 by roughly half or more. Keep it away from walls and replace filters on schedule.")
      : tip("Make one clean room (the bedroom) with a HEPA purifier or a DIY box-fan filter", "One cleaned room covers your sleeping hours, and a box fan with a MERV-13 filter is a low-cost way to lower indoor particles."));
    indoor.push(tip("Ventilate briefly when outdoor AQI is lowest, and keep windows shut otherwise", "Opening windows during peak smog hours can bring indoor air close to outdoor levels within minutes."));
    indoor.push(tip("Damp-mop and wet-wipe instead of dry sweeping", "Dry sweeping re-suspends settled dust, while wet cleaning removes it for good."));
    if (p.home === "slum") indoor.push(tip("Seal gaps around doors with cloth strips or tape during the worst hours", "Less leakage slows how fast outdoor smog enters. It is imperfect but cheap and helpful."));
    plan.push({ id: "indoor", title: "Indoor air hacks", tips: indoor });

    const kit = [];
    if (p.cook === "bio") kit.push(tip("Move to LPG, PNG or induction, or use an improved cookstove with a chimney and open window", "Burning wood or coal indoors can push kitchen PM2.5 far above safe levels, so cleaner fuel is one of the biggest health wins for women and children."));
    else kit.push(tip("Run the chimney or exhaust fan while cooking, especially when frying", "Cooking is a major indoor PM2.5 source even with clean fuel, and extraction removes a large part of it at the source."));
    if (p.cook === "lpg") kit.push(tip("Consider an induction hob for daily cooking", "Induction avoids combustion by-products such as NO2 indoors and gets cleaner as the grid does."));
    if (p.heat === "fire") kit.push(tip("Replace open fires and waste burning with layers, hot-water bottles and insulation", "Open burning is a significant winter PM2.5 source for the whole neighbourhood, not just your home."));
    if (p.heat === "elec") kit.push(tip("Use a thermostat-controlled heater and seal draughts", "Draught-proofing can noticeably cut heating needs, saving energy and the emissions behind it."));
    kit.push(tip("Avoid incense, mosquito coils and candles on high-AQI days", "These release fine particles indoors, which stack on top of outdoor smog."));
    plan.push({ id: "kitchen", title: "Kitchen and heating", tips: kit });

    plan.push({ id: "community", title: "Community actions in " + region.name, tips: [
      tip("Never burn leaves or garbage", "Open burning is one of the largest controllable winter sources, so each stopped fire cleans the air for everyone nearby."),
      tip(region.action, region.impact),
      tip("Ask your school or society to share daily AQI and cut idling at drop-off", "Shared information makes groups change habits at once."),
    ] });

    return { band, region, summary: summarize(p, band, vulnerable), sections: plan };
  }

  function summarize(p, band, vulnerable) {
    if (p.aqi <= 100) return "Conditions are good. Here are habits that keep the air clean.";
    if (p.aqi <= 200) return "Sensitive people should take it easier outdoors.";
    return vulnerable ? "High risk for your household. Start with the indoor and mask steps."
      : "Unhealthy for everyone with prolonged exposure. Follow the steps below.";
  }

  function describeProfile(input) {
    const p = Object.assign({}, DEFAULTS, input);
    const b = aqiCategory(p.aqi);
    const who = [p.kids && "young children", p.old && "elderly", p.asthma && "asthma/heart/lung condition", p.preg && "pregnancy", p.outdoor && "outdoor work"].filter(Boolean);
    return [`City: ${p.city || "unknown"}`, `AQI today: ${p.aqi} (${b.label})`, `Commute: ${p.commute}`, `Cooking: ${p.cook}`,
      `Heating: ${p.heat}`, `Home: ${p.home}`, who.length ? `At risk or exposed: ${who.join(", ")}` : null,
      p.purifier ? "Has an air purifier" : "No air purifier"].filter(Boolean).join("; ");
  }

  // Rule-based answers used in demo mode (no AI available).
  const TOPICS = [
    [/mask|n95|ffp2/i, "Use an N95 or FFP2 mask with a snug seal: pinch the nose clip, no gaps at the cheeks, and no beard under the seal. Replace it when it is damp, dirty or hard to breathe through. Cloth and surgical masks filter far less fine PM2.5."],
    [/child|kid|school|son|daughter|baby/i, "Children breathe faster for their size, so they get a bigger dose. On poor or worse days, keep sports and play indoors, use a mask only if it fits a child’s face, ventilate in the afternoon, and run a purifier in the room where they sleep."],
    [/purifier|clean room|bedroom|indoor|hepa|fan/i, "Start with one clean room, usually the bedroom. Use a HEPA purifier sized to the room, or a box fan taped to a MERV-13 filter. Keep doors and windows shut, and wet-mop instead of sweeping."],
    [/commute|car|bike|scooter|bus|metro|travel|traffic/i, "Trip-chain errands, use metro or bus for the longest leg, carpool, switch engines off at lights, and avoid peak-traffic roads. Each of these lowers both your exposure and your emissions."],
    [/cook|kitchen|stove|chulha|lpg|induction|fuel/i, "Always run the chimney or exhaust while cooking. If you burn wood or coal, moving to LPG, PNG or induction is the biggest health gain. Improved cookstoves with a chimney are a step up if switching is not possible yet."],
    [/community|society|neighbo|rwa|burn|waste|dust/i, "Stop open burning of leaves and garbage, ask for covered and sprinkled construction sites, share daily AQI in your group chat, and push for idle-free school drop-off. These cut sources that affect the whole street."],
    [/asthma|breath|cough|chest|dizz/i, "Keep rescue medicines handy and follow your doctor’s plan. Seek medical care promptly for trouble breathing, chest pain or dizziness. I can’t diagnose, but I can help you plan around smog days."],
  ];

  function demoAnswer(question, input) {
    const p = Object.assign({}, DEFAULTS, input);
    const hit = TOPICS.find(([re]) => re.test(String(question || "")));
    const b = aqiCategory(p.aqi);
    const lead = `With AQI ${p.aqi} (${b.label}) in ${p.city || "your area"}: `;
    return lead + (hit ? hit[1] : "I can help with masks, children and school, indoor air, commuting, cooking and heating, and community action. Try asking about one of those, or use the plan above.");
  }

  return { BANDS, DEFAULTS, aqiCategory, regionFor, buildPlan, describeProfile, demoAnswer };
});
