import { parseArgs } from "node:util";

function postage(grams: number, express: boolean) {
  const units = Math.floor(grams / 500);
  return Math.max(1, units) * 4 + (express ? 3 : 0);
}

const { values } = parseArgs({
  options: {
    grams: { type: "string" },
    express: { type: "boolean", default: false },
  },
});
const grams = Number(values.grams);
if (!Number.isSafeInteger(grams) || grams <= 0) {
  console.error("Provide a positive whole number of grams with --grams.");
  process.exitCode = 1;
} else {
  console.log(`Postage: $${postage(grams, values.express)}`);
}
