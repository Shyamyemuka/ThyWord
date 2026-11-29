// Run: node skills/voice-profile-extraction/reference/extract-heuristic.test.mjs
import assert from "node:assert/strict";
import { extractHeuristic } from "./extract-heuristic.js";

const A = "Mera naam Kavita hai, 8 saal se North aur South Indian khana banati hoon, subah 7 se 11 Indiranagar mein free hoon, 5000 nahi 6000 rupaye mahina.";
const B = "Na peru Lakshmi, nenu 10 ella nunchi tailoring chesthunna, udayam 9 nundi 1 varaku free, Rajampet lo, nelaku 7000 rupayalu.";
const C = "Mera naam Sunita, driver hoon, das saal ka experience, pandrah hazaar rupaye mahina, Hebbal mein, shaam ko free.";

const a = extractHeuristic(A).fields;
assert.equal(a.name, "Kavita");
assert.deepEqual(a.skills, ["Cooking"]);
assert.equal(a.experienceYears, 8);
assert.equal(a.area, "Indiranagar");
assert.deepEqual(a.availability, { days: [], start: "07:00", end: "11:00" });
assert.deepEqual(a.pay, { amount: 6000, unit: "month" });
assert.equal(a.phone, null);

const b = extractHeuristic(B).fields;
assert.equal(b.name, "Lakshmi");
assert.deepEqual(b.skills, ["Tailoring"]);
assert.equal(b.experienceYears, 10);
assert.equal(b.area, "Rajampet");
assert.deepEqual(b.availability, { days: [], start: "09:00", end: "13:00" });
assert.deepEqual(b.pay, { amount: 7000, unit: "month" });

const c = extractHeuristic(C);
assert.equal(c.fields.name, "Sunita");
assert.deepEqual(c.fields.skills, ["Driving"]);
assert.equal(c.fields.area, "Hebbal");
assert.deepEqual(c.missing.sort(), ["availability", "experienceYears", "pay", "phone"]);

const d = extractHeuristic("My name is Ravi, I am a driver for 5 years near Hebbal, 9 to 6 evening, 800 rupees per day, phone 98765 43210").fields;
assert.equal(d.name, "Ravi");
assert.equal(d.experienceYears, 5);
assert.equal(d.area, "Hebbal");
assert.deepEqual(d.pay, { amount: 800, unit: "day" });
assert.equal(d.phone, "9876543210");

console.log("extract-heuristic: all assertions passed");
