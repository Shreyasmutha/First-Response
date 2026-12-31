#!/usr/bin/env node
/**
 * scripts/validate-data.js
 * -----------------------------------------------------------------------
 * The README promises that adding an emergency type is "add one object to
 * CATEGORIES — nothing else needs to change". This script is what makes that
 * promise enforceable instead of aspirational: it fails the build when a card
 * is missing a field, points at an icon that doesn't exist, has no translation
 * for a language the UI already supports, or when app.js calls ui('...') with
 * a key that isn't defined.
 *
 *   node scripts/validate-data.js
 *
 * No dependencies, no build step — it just reads the two files.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

const dataSrc = read('js/data.js');
const appSrc = read('js/app.js');

// data.js is plain top-level `const` declarations with no imports, so this is a
// safe, dependency-free way to get at them without adding a build step.
const { CATEGORIES, UI_STRINGS, EMERGENCY_NUMBER, CONTENT_META } = new Function(
  dataSrc + '\nreturn { CATEGORIES, UI_STRINGS, EMERGENCY_NUMBER, CONTENT_META };'
)();

const ICON_KEYS = [...appSrc.matchAll(/^ {4}(\w+):\s*'<(?:path|polygon|polyline|rect|circle|line|ellipse)/gm)]
  .map((m) => m[1]);

const LANGS = Object.keys(UI_STRINGS);
const errors = [];
const warn = [];

// ---- every ui('key') used in app.js must exist in UI_STRINGS ---------------
for (const m of appSrc.matchAll(/ui\('([^']+)'\)/g)) {
  for (const lang of LANGS) {
    if (!UI_STRINGS[lang][m[1]]) errors.push(`app.js calls ui('${m[1]}') — missing from UI_STRINGS.${lang}`);
  }
}

// ---- every UI string should actually be reachable --------------------------
const usedUiKeys = new Set([...appSrc.matchAll(/ui\('([^']+)'\)/g)].map((m) => m[1]));
for (const key of Object.keys(UI_STRINGS[LANGS[0]])) {
  if (!usedUiKeys.has(key)) warn.push(`UI_STRINGS.${key} is defined but never used`);
}

// ---- each category must be complete in every supported language -----------
const seenIds = new Set();
for (const cat of CATEGORIES) {
  const at = `category '${cat.id}'`;

  if (!/^[a-z][a-z-]*$/.test(cat.id)) errors.push(`${at}: id must be lowercase letters and dashes (used in the URL hash)`);
  if (seenIds.has(cat.id)) errors.push(`${at}: duplicate id`);
  seenIds.add(cat.id);

  if (typeof cat.critical !== 'boolean') errors.push(`${at}: critical must be true or false`);

  if (!Array.isArray(cat.sources) || !cat.sources.length) {
    errors.push(`${at}: no sources — add the guideline page the wording came from`);
  }

  if (!cat.icon) errors.push(`${at}: no icon`);
  else if (!ICON_KEYS.includes(cat.icon)) {
    errors.push(`${at}: icon '${cat.icon}' has no path in ICON_PATHS (app.js). Known: ${ICON_KEYS.join(', ')}`);
  }

  for (const field of ['label', 'subtitle', 'signs', 'steps', 'doNot']) {
    if (!cat[field]) { errors.push(`${at}: missing ${field}`); continue; }
    for (const lang of LANGS) {
      const v = cat[field][lang];
      if (!v) { errors.push(`${at}: missing ${field}.${lang}`); continue; }
      if (Array.isArray(v) && v.some((s) => !String(s).trim())) errors.push(`${at}: empty line in ${field}.${lang}`);
    }
  }

  if (cat.steps && cat.steps[LANGS[0]] && cat.steps[LANGS[0]].length < 2) {
    errors.push(`${at}: fewer than 2 steps`);
  }

  // The phone number belongs in exactly one place so it can't drift per card.
  const text = JSON.stringify(cat);
  if (/108|112/.test(text.replace(new RegExp(EMERGENCY_NUMBER, 'g'), ''))) {
    warn.push(`${at}: hardcodes an emergency number — use \${EMERGENCY_NUMBER} instead`);
  }
}

// ---- the safety note must exist for every language ------------------------
for (const lang of LANGS) {
  if (!new RegExp(`${lang}:`).test(read('js/data.js').split('const SAFETY_NOTE')[1] || '')) {
    errors.push(`SAFETY_NOTE.${lang} is missing`);
  }
}

// ---- the content must say what it is based on -----------------------------
if (!CONTENT_META || !CONTENT_META.guideline || !CONTENT_META.version || !CONTENT_META.reviewed) {
  errors.push('CONTENT_META is missing guideline, version or reviewed');
}

// ---- report ---------------------------------------------------------------
for (const w of warn) console.warn('warn  ' + w);
if (errors.length) {
  for (const e of errors) console.error('error ' + e);
  console.error(`\n${errors.length} error(s) — data.js and app.js disagree.`);
  process.exit(1);
}
console.log(
  `OK — ${CATEGORIES.length} categories, ${LANGS.length} language(s), ${ICON_KEYS.length} icons, ` +
  `${usedUiKeys.size} UI strings.`
);
