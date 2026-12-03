import assert from "node:assert/strict";
import { test } from "node:test";
import { removeUnrelatedArticleLinks } from "../src/lib/unrelated-article-links.ts";

test("removes only identified unrelated cross-links", () => {
  const html = '<p>Baca juga: <a href="https://akupunkturbali.com/article/">Unrelated</a></p>' +
    '<p>Baca juga: <a href="https://guidingblock.com/article/">Relevant reference</a></p>' +
    '<p>Useful text <a href="https://emergencysemarang.com/article/">Link</a></p>';
  const result = removeUnrelatedArticleLinks(html);
  assert.equal(result.removed, 1);
  assert.ok(!result.html.includes("akupunkturbali.com"));
  assert.ok(result.html.includes("guidingblock.com"));
  assert.ok(result.html.includes("Useful text"));
});
