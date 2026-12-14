// Top-10 word frequency sprint.
//
// One pass over the raw bytes: scan lowercase letter runs, hash each run
// while scanning it, and count it in an open-addressing table keyed by the
// word's offset in the input buffer. A slot only matches after a full
// byte-for-byte comparison, so hash collisions (crafted or otherwise) can
// slow a probe but never merge two different words. No string is allocated
// for a word until the final ten lines are formatted.

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const inName = readdirSync('/input')[0];
const buf = readFileSync('/input/' + inName);
const n = buf.length;

// Table sized from the input: distinct words cannot outnumber the words,
// and a word plus its separator costs at least two bytes. Start modestly
// and grow (rehashing from the stored hashes) if a text turns out to hold
// far more distinct words than its size suggests.
let cap = 1024;
while (cap < n / 10 && cap < 262144) cap <<= 1;
let mask = cap - 1;
let starts = new Uint32Array(cap); // word offset + 1; 0 marks an empty slot
let lens = new Uint32Array(cap);
let hashes = new Uint32Array(cap);
let counts = new Uint32Array(cap);
let used = 0;

function grow() {
  const oldStarts = starts;
  const oldLens = lens;
  const oldHashes = hashes;
  const oldCounts = counts;
  cap <<= 1;
  mask = cap - 1;
  starts = new Uint32Array(cap);
  lens = new Uint32Array(cap);
  hashes = new Uint32Array(cap);
  counts = new Uint32Array(cap);
  for (let i = 0; i < oldStarts.length; i++) {
    const s = oldStarts[i];
    if (s === 0) continue;
    const h = oldHashes[i];
    let slot = (h ^ (h >>> 16)) & mask;
    while (starts[slot] !== 0) slot = (slot + 1) & mask;
    starts[slot] = s;
    lens[slot] = oldLens[i];
    hashes[slot] = h;
    counts[slot] = oldCounts[i];
  }
}

let i = 0;
while (i < n) {
  let c = buf[i];
  if (c < 97 || c > 122) {
    i++;
    continue;
  }
  const start = i;
  let hash = 2166136261;
  do {
    hash = Math.imul(hash ^ c, 16777619);
    i++;
    if (i >= n) break;
    c = buf[i];
  } while (c >= 97 && c <= 122);
  const len = i - start;
  hash >>>= 0;
  // Probe inline: this runs once per word, so it stays in the scan loop
  // rather than behind a call.
  let slot = (hash ^ (hash >>> 16)) & mask;
  for (;;) {
    const stored = starts[slot];
    if (stored === 0) {
      starts[slot] = start + 1;
      lens[slot] = len;
      hashes[slot] = hash;
      counts[slot] = 1;
      used++;
      if (used * 10 > cap * 7) grow();
      break;
    }
    if (lens[slot] === len && hashes[slot] === hash) {
      const other = stored - 1;
      let same = true;
      for (let j = 0; j < len; j++) {
        if (buf[other + j] !== buf[start + j]) {
          same = false;
          break;
        }
      }
      if (same) {
        counts[slot]++;
        break;
      }
    }
    slot = (slot + 1) & mask;
  }
}

// Lexicographic byte order between two table slots: letter by letter, and
// a word that is a prefix of the other comes first.
function wordBefore(a, b) {
  const sa = starts[a] - 1;
  const sb = starts[b] - 1;
  const la = lens[a];
  const lb = lens[b];
  const lim = la < lb ? la : lb;
  for (let j = 0; j < lim; j++) {
    const d = buf[sa + j] - buf[sb + j];
    if (d !== 0) return d < 0;
  }
  return la < lb;
}

// Keep the best ten slots, best first. A candidate only needs its word
// compared when its count ties the entry it might displace.
const top = [];
for (let slot = 0; slot < cap; slot++) {
  if (starts[slot] === 0) continue;
  const cnt = counts[slot];
  if (top.length === 10) {
    const worst = top[9];
    if (cnt < counts[worst]) continue;
    if (cnt === counts[worst] && !wordBefore(slot, worst)) continue;
  }
  let pos = top.length;
  while (pos > 0) {
    const prev = top[pos - 1];
    if (counts[prev] > cnt) break;
    if (counts[prev] === cnt && wordBefore(prev, slot)) break;
    pos--;
  }
  top.splice(pos, 0, slot);
  if (top.length > 10) top.length = 10;
}

let out = '';
for (const slot of top) {
  const s = starts[slot] - 1;
  out += buf.toString('latin1', s, s + lens[slot]) + ' ' + counts[slot] + '\n';
}
writeFileSync('/output/' + inName.replace(/\.in$/, '.out'), out);
