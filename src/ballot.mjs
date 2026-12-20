// V3: checks a practice ballot against the ballot rules in data/ballot.json.
// Only rules marked "confirmed" (backed by an official source) take part, so the
// site never judges a ballot by a rule it has not sourced. The same function
// runs in the page (via toString), so page and tests cannot drift apart.

/** Kinds of check a confirmed rule may carry, with their parameters. */
export const CHECK_KINDS = {
  "first-preference": [],      // a 1 must be marked
  "min-preferences": ["n"],    // at least n preferences (or every candidate, if there are fewer than n and `capped` is true)
  "no-repeats": [],            // no number used twice
  "sequence": [],              // numbers run 1, 2, 3… with no gaps
};

/**
 * `marks` has one entry per candidate: a whole number, or null when left blank.
 * `rules` are ballot.json entries; only confirmed ones with a `check` apply.
 * Returns { formal, broken: [rule ids], checked: number of rules applied }.
 */
export function formality(marks, rules) {
  var used = marks.filter(function (m) { return m !== null; }).sort(function (a, b) { return a - b; });
  var broken = [], checked = 0;
  rules.forEach(function (r) {
    if (r.status !== "confirmed" || !r.check) return;
    checked++;
    var c = r.check, ok = true;
    if (c.kind === "first-preference") ok = used.indexOf(1) > -1;
    else if (c.kind === "min-preferences") ok = used.length >= (c.capped ? Math.min(c.n, marks.length) : c.n);
    else if (c.kind === "no-repeats") ok = used.every(function (m, i) { return i === 0 || m !== used[i - 1]; });
    else if (c.kind === "sequence") ok = used.every(function (m, i) { return m === i + 1; });
    else ok = false;
    if (!ok) broken.push(r.id);
  });
  return { formal: checked > 0 && broken.length === 0, broken: broken, checked: checked };
}
