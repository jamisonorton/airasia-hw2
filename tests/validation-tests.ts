import { validateGiftCardInput } from "@/lib/validation/gift-cards";

const validCard = {
  cardName: "AirAsia e-Gift Card",
  cardType: "Electronic",
  cardValue: "25.00",
  points: "2500",
};

const tests = [
  {
    name: "Valid Gift Card data",
    input: validCard,
    expected: true,
  },
  {
    name: "Blank Card Name",
    input: { ...validCard, cardName: "   " },
    expected: false,
  },
  {
    name: "Altered or invalid Card Type",
    input: { ...validCard, cardType: "Crypto" },
    expected: false,
  },
  {
    name: "Zero Card Value",
    input: { ...validCard, cardValue: "0" },
    expected: false,
  },
  {
    name: "Negative Card Value",
    input: { ...validCard, cardValue: "-5" },
    expected: false,
  },
  {
    name: "Zero Points Required",
    input: { ...validCard, points: "0" },
    expected: false,
  },
  {
    name: "Negative Points Required",
    input: { ...validCard, points: "-10" },
    expected: false,
  },
  {
    name: "Fractional Points Required",
    input: { ...validCard, points: "10.5" },
    expected: false,
  },
];

let failures = 0;

for (const test of tests) {
  const result = validateGiftCardInput(test.input);
  const passed = result.valid === test.expected;

  console.log(`${passed ? "PASS" : "FAIL"}: ${test.name}`);

  if (!passed) failures += 1;
}

console.log(`${tests.length - failures}/${tests.length} tests passed`);

if (failures > 0) {
  process.exitCode = 1;
}
