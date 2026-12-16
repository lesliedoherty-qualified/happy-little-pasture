import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { pricingReply } from "../site/multimodal/pricing.js";

const read = (file) => readFileSync(new URL(`../site/${file}`, import.meta.url), "utf8");

test("the comparison shows all four sample plans with preview-only actions", () => {
  const html = pricingReply("compare");
  assert.deepEqual([...html.matchAll(/<h3>(.*?)<\/h3>/g)].map((match) => match[1]),
    ["Free", "Pro", "Business+", "Enterprise+"]);
  assert.equal(html.match(/<button type="button" data-preview=/g).length, 4);
  assert.match(html, /Free forever/);
  assert.match(html, /Billed annually/);
  assert.doesNotMatch(html, /href=|<form/);
});

test("the offer distinguishes the introductory and recurring prices", () => {
  const html = pricingReply("offer");
  assert.match(html, /50% off for 3 months/);
  assert.match(html, /\$12<\/del>/);
  assert.match(html, /<strong>\$6<\/strong>/);
  assert.match(html, /Then \$12 monthly/);
  assert.equal(pricingReply("<unknown>"), html);
  assert.equal(pricingReply("constructor"), html);
});

test("sales and fallback replies do not invent prices or navigate", () => {
  assert.match(pricingReply("sales"), /Contact sales/);
  assert.match(pricingReply("fallback"), /View pricing/);
  assert.doesNotMatch(pricingReply("fallback"), /<article/);
  for (const example of ["sales", "fallback"]) {
    assert.doesNotMatch(pricingReply(example), /\$|href=|<form/);
  }
});

test("the library preview uses the opt-in demo and every layout has a captured agent message", () => {
  assert.match(read("library.html"), /preview: "multimodal\/frame.html\?demo=pricing/);
  const frame = read("multimodal/frame.html");
  assert.match(frame, /params\.get\("demo"\) === "pricing"/);
  for (const layout of ["sidebar", "docked", "mobile"]) {
    const capture = frame.split(`<template id="state-${layout}">`)[1].split("</template>")[0];
    assert.match(capture, /Timeline\.MessagesContainer.*data-is-own="false".*data-is-own="true"/s);
  }
});
