import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { removeUnrelatedArticleLinks } from "../src/lib/unrelated-article-links.ts";

const snapshotPath = new URL("../src/content/posts.json", import.meta.url);
const cleanSnapshot = process.argv.includes("--clean-snapshot");
const database = process.argv.includes("--database") || process.argv.includes("--apply");
const apply = process.argv.includes("--apply");

async function inspectSnapshot() {
  const source = await readFile(snapshotPath, "utf8");
  const posts = JSON.parse(source);
  const changed = posts.map((post) => ({ post, result: removeUnrelatedArticleLinks(post.html) }))
    .filter(({ result }) => result.removed > 0);
  console.log(`Snapshot: ${changed.length} articles, ${changed.reduce((sum, row) => sum + row.result.removed, 0)} unrelated links.`);
  if (!cleanSnapshot) return;

  let updated = source;
  const modified = new Date().toISOString();
  for (const { post, result } of changed) {
    const originalHtml = JSON.stringify(post.html);
    assert.equal(updated.split(originalHtml).length, 2, `Expected exactly one HTML value for ${post.slug}`);
    updated = updated.replace(originalHtml, JSON.stringify(result.html));
    const oldModified = JSON.stringify(post.modified);
    const itemStart = updated.indexOf(`"slug": ${JSON.stringify(post.slug)}`);
    const itemEnd = updated.indexOf('"html": ', itemStart);
    assert.ok(itemStart >= 0 && itemEnd > itemStart, `Missing article ${post.slug}`);
    const prefix = updated.slice(itemStart, itemEnd);
    assert.ok(prefix.includes(`"modified": ${oldModified}`), `Missing modified date for ${post.slug}`);
    updated = updated.slice(0, itemStart) + prefix.replace(`"modified": ${oldModified}`, `"modified": ${JSON.stringify(modified)}`) + updated.slice(itemEnd);
  }
  await writeFile(snapshotPath, updated);
  console.log("Snapshot cleaned; modified dates updated for changed articles.");
}

async function inspectDatabase() {
  const { connectDatabase, failSafely } = await import("./db-common.mjs");
  try {
    const sql = connectDatabase({ requireTarget: apply });
    const rows = await sql`SELECT slug, html FROM public.articles ORDER BY slug`;
    const changed = rows.map((row) => ({ ...row, result: removeUnrelatedArticleLinks(row.html) }))
      .filter(({ result }) => result.removed > 0);
    console.log(`Database: ${changed.length} articles, ${changed.reduce((sum, row) => sum + row.result.removed, 0)} unrelated links.`);
    if (!apply || changed.length === 0) return;

    const modified = new Date().toISOString();
    const results = await sql.transaction(changed.map((row) => sql`
      UPDATE public.articles SET html = ${row.result.html}, modified = ${modified}
      WHERE slug = ${row.slug} AND html = ${row.html}
      RETURNING slug
    `));
    assert.ok(results.every((result) => result.length === 1), "Some articles changed concurrently; inspect remaining links before retrying");
    const remaining = await sql`SELECT slug, html FROM public.articles ORDER BY slug`;
    assert.ok(remaining.every((row) => removeUnrelatedArticleLinks(row.html).removed === 0));
    console.log(`Verified: ${changed.length} database articles cleaned.`);
  } catch (error) {
    failSafely(error);
  }
}

await inspectSnapshot();
if (database) await inspectDatabase();
