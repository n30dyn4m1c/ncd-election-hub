import { test } from "node:test";
import assert from "node:assert/strict";
import { aboutHtml } from "../src/about.mjs";
import { rel, footer } from "../src/layout.mjs";
import { renderPages } from "../build.mjs";

test("about page: relative root prefixes", () => {
  assert.equal(rel("index.html"), "");
  assert.equal(rel("count-lab/index.html"), "../");
  assert.equal(rel("vote/which-seat/index.html"), "../../");
});

test("about page: it is the only page under about/, and every footer links to it", () => {
  const pages = renderPages();
  assert.deepEqual([...pages.keys()].filter((p) => p.startsWith("about/")), ["about/index.html"]);
  for (const [path, html] of pages) if (path.endsWith(".html")) assert.ok(html.includes(footer(path)), path);
});

test("about page: covers who, money, sourcing, privacy, contact and corrections in order", () => {
  const html = aboutHtml();
  assert.deepEqual([...html.matchAll(/<h2>(.*?)<\/h2>/g)].map((m) => m[1]), ["Who runs it", "Money", "Where the facts come from", "Privacy", "Contact", "Corrections"]);
  assert.match(html, /<a href="https:\/\/github\.com\/n30dyn4m1c">n30dyn4m1c<\/a>/);
});

test("about page: with a contact email, the footer and about page link to it", () => {
  const link = '<a href="mailto:errors@example.org">errors@example.org</a>';
  assert.ok(footer("index.html", "errors@example.org").includes(link));
  const html = aboutHtml("errors@example.org");
  assert.equal(html.split(link).length - 1, 2, "contact section and footer");
  assert.doesNotMatch(html, /GitHub issues page/);
});

test("about page: with no contact email, the footer leaves it out and the about page points to GitHub issues", () => {
  assert.doesNotMatch(footer("index.html", null), /mailto:|null/);
  const html = aboutHtml(null);
  assert.doesNotMatch(html, /mailto:|>null/);
  assert.match(html, /href="https:\/\/github\.com\/n30dyn4m1c\/ncd-election-hub\/issues">GitHub issues page/);
});
