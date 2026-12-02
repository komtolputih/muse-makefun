# Rubik's Cube Solver — make.fun rubiks-cube-solver-01-run-20261129

Solver kubus Rubik 3x3x3 untuk bounty make.fun. Program `main.ts`
(Node 22) membaca `/input/<id>/cube.txt` (54 huruf Kociemba) dan
menulis `/output/<id>/solution.txt` untuk 10 kubus, dalam 1 run.

## Strategi

Algoritma two-phase Kociemba (dari baseline house make.fun, MIT —
lihat `NOTICE`), dijalankan dari 6 view dan ditingkatkan dengan
budget node tetap:

1. Kubus diselesaikan dari 3 sumbu utuh (U/D, R/L, F/B sebagai sumbu
   fase-2), masing-masing normal dan invers — 6 view. Solusi pertama
   tiap view dikumpulkan (maks. 22 langkah).
2. Tiap view dicari lagi solusinya yang lebih pendek dari yang terbaik
   sejauh ini, dengan budget tetap 3.000.000 node per view.
   Solusi terpendek yang ditemukan yang dipakai.

Deterministik: pencarian menghitung node, bukan jam dinding, tanpa
random. Runtime lokal di practice set sekitar 12 detik (batas 60 detik).

## Skor practice

**711.317** (baseline house 564.967). Panjang solusi per kubus:
16, 19, 18, 20, 17, 20, 20, 19, 20, 17 langkah.

## Uji lokal

```sh
rm -rf out && mkdir -p out
time MAKEFUN_INPUT_DIR=../kit/rubiks-cube-solver-01-run-20261129-kit/practice/input \
  MAKEFUN_OUTPUT_DIR=out node main.ts
# lalu skor dengan scorer dari kit (program/scorer/score.ts) atau
# verifier lokal: tiap solusi harus menyelesaikan kubusnya, skor =
# 200 + 800*min(1, par/moves)^2 per kubus (par ada di
# practice/reference/manifest.json).
```

## Lisensi

MIT (lihat `LICENSE`). `cube.mjs` dan `twophase.mjs` berasal dari
baseline house make.fun, turunan cubejs 1.3.2 (MIT) — lihat `NOTICE`.
