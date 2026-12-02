// Rubik's Cube solver for make.fun rubiks-cube-solver-01-run-20261129.
//
// Strategy: Herbert Kociemba's two-phase algorithm (twophase.mjs, from
// make.fun's house baseline, MIT — see NOTICE), run from six views and
// improved with a fixed node budget per view:
//   1. Solve the cube from 3 whole-cube axes (U/D, R/L, F/B as the
//      phase-2 axis), each in its normal and inverted form — 6 views.
//      The first solution of each view is collected (max 22 moves).
//   2. For every view, search again for a solution shorter than the
//      best so far, with a fixed budget of 3,000,000 search nodes.
//      The shortest solution found wins.
// Everything is deterministic: the search counts nodes, never the wall
// clock, and there is no randomness. Runtime on the practice set is
// about 12 seconds locally (limit is 60 seconds for 10 cubes).
//
// Entry point: main.ts at the repository root, Node 22.
// Reads /input/<id>/cube.txt, writes /output/<id>/solution.txt.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const FACES = 'URFDLB';
const NODES_PER_VIEW = 3000000;
const MAX_LENGTH = 22;

// ---------------------------------------------------------------- whole-cube rotations
// A facelet is identified by its face's frame: normal, up (picture up)
// and right (picture right), with right x up = normal for every face.
const N = {
  U: [0, 1, 0], R: [1, 0, 0], F: [0, 0, 1],
  D: [0, -1, 0], L: [-1, 0, 0], B: [0, 0, -1],
};
const UP = {
  U: [0, 0, -1], R: [0, 1, 0], F: [0, 1, 0],
  D: [0, 0, 1], L: [0, 1, 0], B: [0, 1, 0],
};
const RT = {
  U: [1, 0, 0], R: [0, 0, -1], F: [1, 0, 0],
  D: [1, 0, 0], L: [0, 0, 1], B: [-1, 0, 0],
};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const matVec = (M, v) => [dot(M[0], v), dot(M[1], v), dot(M[2], v)];

function faceletPos(face, row, col) {
  return add(add(N[face], scale(RT[face], col - 1)), scale(UP[face], 1 - row));
}

// All 24 rotation matrices (signed axis permutations with determinant +1).
function rotations() {
  const mats = [];
  const seen = new Set();
  const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  for (const p of perms) {
    for (const s1 of [1, -1]) for (const s2 of [1, -1]) for (const s3 of [1, -1]) {
      const sign = (p[0] === 0 && p[1] === 1) || (p[0] === 1 && p[1] === 2) || (p[0] === 2 && p[1] === 0) ? 1 : -1;
      if (sign * s1 * s2 * s3 !== 1) continue;
      const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      const ss = [s1, s2, s3];
      for (let j = 0; j < 3; j++) M[p[j]][j] = ss[j];
      const key = M.flat().join(',');
      if (seen.has(key)) continue;
      seen.add(key);
      mats.push(M);
    }
  }
  return mats;
}

// The facelet string after rotating the cube by M (stickers move with
// the cube; centre colours move with them, so this alone is not a
// valid Kociemba string — relabelColours below fixes that).
function rotateFacelets(str, M) {
  const out = new Array(54);
  for (let fi = 0; fi < 6; fi++) {
    const face = FACES[fi];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const idx = fi * 9 + row * 3 + col;
        const p2 = matVec(M, faceletPos(face, row, col));
        const n2 = matVec(M, N[face]);
        let nf = null;
        for (const f of FACES) if (N[f].join() === n2.join()) nf = f;
        const off = [p2[0] - n2[0], p2[1] - n2[1], p2[2] - n2[2]];
        const c2 = dot(off, RT[nf]) + 1;
        const r2 = 1 - dot(off, UP[nf]);
        out[FACES.indexOf(nf) * 9 + r2 * 3 + c2] = str[idx];
      }
    }
  }
  return out.join('');
}

// faceMap(M): positional face -> original face whose centre moved there.
function faceMap(M) {
  const map = {};
  for (const q of FACES) {
    const n2 = matVec(M, N[q]);
    let p = null;
    for (const f of FACES) if (N[f].join() === n2.join()) p = f;
    map[p] = q;
  }
  return map;
}

// The cube as seen after rotating by M, with colours relabelled so the
// face now on top is called U again (a valid Kociemba string).
function rotatedCube(str, M) {
  const rot = rotateFacelets(str, M);
  const fm = faceMap(M);
  const inv = {};
  for (const p in fm) inv[fm[p]] = p;
  return rot.split('').map((ch) => inv[ch]).join('');
}

// ---------------------------------------------------------------- inverse cube
function invertCube(c) {
  const inv = new Cube();
  for (let i = 0; i < 8; i++) {
    inv.cp[c.cp[i]] = i;
    inv.co[c.cp[i]] = (3 - c.co[i]) % 3;
  }
  for (let i = 0; i < 12; i++) {
    inv.ep[c.ep[i]] = i;
    inv.eo[c.ep[i]] = c.eo[i];
  }
  return inv;
}

// The inverse of a move list: reversed order, each move inverted.
function invertMoves(moves) {
  return moves.slice().reverse().map((m) => {
    const f = (m / 3) | 0;
    const p = m % 3;
    return f * 3 + (p === 1 ? 1 : p === 0 ? 2 : 0);
  });
}

// ---------------------------------------------------------------- solver
const MATS = rotations();
// One representative rotation per phase-2 axis: U on top, R on top, F on top.
const REPS = [];
for (const want of ['U', 'R', 'F']) REPS.push(MATS.find((m) => faceMap(m).U === want));

function solveCube(facelets) {
  const str = facelets;
  // The six views: 3 axes, each normal and inverted.
  const views = [];
  for (const M of REPS) {
    const rot = rotatedCube(str, M);
    const cube = Cube.fromFacelets(rot);
    if (cube === null) continue;
    const fm = faceMap(M);
    const mapBack = (moves) => moves.map((m) => FACES.indexOf(fm[FACES[(m / 3) | 0]]) * 3 + (m % 3));
    views.push({ cube, mapBack, inv: false });
    views.push({ cube: invertCube(cube), mapBack, inv: true });
  }
  // Stage 1: first solution of each view.
  const scored = [];
  for (const v of views) {
    const s = solve(v.cube, { maxLength: MAX_LENGTH, first: true });
    if (!s.moves) continue;
    const mv = v.inv ? invertMoves(s.moves) : s.moves;
    scored.push({ moves: v.mapBack(mv), view: v });
  }
  if (scored.length === 0) return [];
  scored.sort((a, b) => a.moves.length - b.moves.length);
  let best = scored[0].moves;
  // Stage 2: search every view for a solution shorter than the best.
  for (const { view } of scored) {
    if (best.length <= 1) break;
    const s = solve(view.cube, { maxLength: best.length - 1, nodes: NODES_PER_VIEW, first: false });
    if (!s.moves) continue;
    const mv = view.inv ? invertMoves(s.moves) : s.moves;
    const cand = view.mapBack(mv);
    if (cand.length < best.length) best = cand;
  }
  return best;
}

// ---------------------------------------------------------------- driver
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const moves = solveCube(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
