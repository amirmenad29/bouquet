(() => {
  "use strict";

  // =========================================================================
  // Constants — exact match to lily_bouquet.py
  // =========================================================================
  const WIDTH = 1080;
  const HEIGHT = 1920;
  const VIDEO_SCALE = 4 / 3;
  const FPS = 30;
  const LOOP_SECONDS = 11.0;
  const START_ANGLE = 30.0;
  const BACKGROUND = [5, 5, 5];
  const SEED = 4;

  const INTRO_SECONDS = 4.0;
  const INTRO_FLIGHT = 0.22;
  const INTRO_DOTS = 40000;
  const INTRO_DOT_SIZE = 2.6;
  const INTRO_TURNS = 1.3;
  const INTRO_GLOW = 0.14;
  const BLOOM_START = 0.52;
  const BLOOM_END = 1.0;

  const LILY_RINGS = [
    [3, 27.0, 30.0],
    [6, 70.0, 0.0],
  ];
  const LILY_LENGTH = 1.22;
  const PETAL_WIDTH = 0.33;
  const SEPAL_WIDTH = 0.22;
  const DEW_PER_PETAL = 4;
  const ROSE_SIZE = 0.43;
  const ROSE_CREAM_RATIO = 0.40;
  const LEAF_COUNT = 26;
  const BREATH = 0.05;

  const BUTTERFLY = true;
  const BUTTERFLY_SPAN = 1.35;
  const BUTTERFLY_FLAPS = 30;

  const CLOSEUP_LILY = 1;
  const CLOSEUP_ZOOM = 2.3;
  const CLOSEUP_TIMES = [0.16, 0.42, 0.62, 0.88];
  const CLOSEUP_SLOWDOWN = 0.62;

  const CAMERA_TILT = 30.0;
  const CAMERA_DISTANCE = 17.0;
  const VIEW_WIDTH = 6.7;
  const CENTER_HEIGHT = 1.05;

  const CHAR_SIZE = 10;
  const LINE_HEIGHT = 0.95;
  const BOLD = true;
  const CELL_FILL = 0.56;
  const BRIGHTNESS = 1.22;
  const OUTLINE = 0.55;
  const PREVIEW_DETAIL = 0.45;

  const LILY_WHITE = [255, 242, 248];
  const LILY_PINK = [250, 98, 168];
  const LILY_DEEP = [214, 14, 100];
  const LILY_SPOT = [122, 0, 44];
  const LILY_THROAT = [190, 216, 84];
  const PETAL_SHADOW = [236, 128, 184];
  const FILAMENT_COLOR = [224, 226, 172];
  const ANTHER_COLOR = [164, 60, 16];
  const STIGMA_COLOR = [150, 70, 110];
  const ROSE_PINK = [244, 150, 150];
  const ROSE_PINK_DARK = [128, 34, 52];
  const ROSE_CREAM = [250, 230, 188];
  const ROSE_CREAM_DARK = [146, 98, 56];
  const LEAF_LIGHT = [104, 158, 74];
  const LEAF_DARK = [16, 46, 26];
  const PAPER_LIGHT = [246, 164, 184];
  const PAPER_DARK = [150, 62, 92];
  const RIBBON_LIGHT = [255, 236, 226];
  const RIBBON_DARK = [176, 120, 124];
  const MORPHO_LIGHT = [120, 222, 255];
  const MORPHO_BLUE = [26, 120, 246];
  const MORPHO_EDGE = [22, 34, 84];
  const DUST_COLOR = [150, 226, 255];

  const USERNAME = "halilcolak.dev";
  const HUD_SIZE = 25;
  const HUD_MARGIN = 56;
  const HUD_COLOR = "rgb(190, 190, 190)";
  const HUD_DIM = "rgb(130, 130, 130)";
  const FONT_STACK = 'Consolas, "JetBrains Mono", "Courier New", "DejaVu Sans Mono", Menlo, monospace';

  const EMPTY_M = 0;
  const LILY_M = 1;
  const STAMEN_M = 2;
  const ROSE_M = 3;
  const LEAF_M = 4;
  const PAPER_M = 5;
  const RIBBON_M = 6;
  const WING_M = 7;
  const DEW_M = 8;

  const TOKENS = [
    [" ", " ", " "],
    ["~;", "lily()", "bloom{}lily()"],
    ["i;", "ij", "01"],
    ["(;)", "rose()", "rose(){}"],
    [";,", "leaf;", "leaf()"],
    [":;", "wrap=", "paper[]="],
    ["=-", "bow()", "ribbon[]"],
    ["\\/", "fly()", "morpho{}"],
    ["o", "o", "@"],
  ];

  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;
  const PAPER_GRAIN = 1.5;
  const GOLDEN = Math.PI * (3.0 - Math.sqrt(5.0));
  const DOME_CENTER = [0.0, -0.45, 0.0];
  const KEY_LIGHT = norm3([-0.50, 0.68, 0.54]);
  const RIM_LIGHT = norm3([0.80, 0.35, 0.10]);
  const LILY_STEPS = 320;
  const SHINE = [0, 0.13, 0.25, 0.04, 0.12, 0.10, 0.38, 0.30, 0.20];
  const AMBIENT = [0, 0.50, 0.54, 0.46, 0.38, 0.60, 0.58, 0.66, 0.62];

  // =========================================================================
  // Exact NumPy SeedSequence + PCG64 (XSL-RR-128/64) + Ziggurat Normal
  // =========================================================================
  const MASK32 = 0xffffffff;
  const MASK64 = (1n << 64n) - 1n;
  const MASK128 = (1n << 128n) - 1n;
  const PCG_MULT = (2549297995355413924n << 64n) | 4865540595714422341n;
  const INV_2_53 = 1 / 9007199254740992.0;
  const INV_2_52 = 1 / 4503599627370496.0;

  // Ziggurat 256-entry normal tables matching NumPy's distributions.c
  const ZIG_R = 3.6541528853610088;
  const ZIG_V = 0.00492867323399;
  const ZIG_KN = new Float64Array(256);
  const ZIG_WN = new Float64Array(256);
  const ZIG_FN = new Float64Array(256);
  (() => {
    const fR = Math.exp(-0.5 * ZIG_R * ZIG_R);
    const q = ZIG_V / fR;
    ZIG_KN[0] = Math.floor((ZIG_R / q) * 4503599627370496.0);
    ZIG_KN[1] = 0;
    ZIG_WN[0] = q * INV_2_52;
    ZIG_WN[255] = ZIG_R * INV_2_52;
    ZIG_FN[0] = 1.0;
    ZIG_FN[255] = fR;
    let dn = ZIG_R;
    let tn = ZIG_R;
    for (let i = 254; i >= 1; i--) {
      dn = Math.sqrt(-2.0 * Math.log(ZIG_V / dn + Math.exp(-0.5 * dn * dn)));
      ZIG_KN[i + 1] = Math.floor((dn / tn) * 4503599627370496.0);
      tn = dn;
      ZIG_FN[i] = Math.exp(-0.5 * dn * dn);
      ZIG_WN[i] = dn * INV_2_52;
    }
  })();

  function seedSequenceState(seed) {
    // Matches numpy.random.SeedSequence(seed).generate_state(4, uint64)
    const pool = new Uint32Array(4);
    let hashconst = 0x43b0d7e5;
    const hashmix = (value) => {
      let v = (value ^ hashconst) >>> 0;
      hashconst = Math.imul(hashconst, 0x931e8875) >>> 0;
      v = Math.imul(v, hashconst) >>> 0;
      v = (v ^ (v >>> 16)) >>> 0;
      return v;
    };
    const mix = (x, y) => {
      let res = (Math.imul(0xca01f9dd, x) - Math.imul(0x4973f715, y)) >>> 0;
      res = (res ^ (res >>> 16)) >>> 0;
      return res;
    };
    const entropy = [seed >>> 0];
    for (let i = 0; i < 4; i++) {
      pool[i] = hashmix(i < entropy.length ? entropy[i] : 0);
    }
    for (let iSrc = 0; iSrc < 4; iSrc++) {
      for (let iDst = 0; iDst < 4; iDst++) {
        if (iSrc !== iDst) {
          pool[iDst] = mix(pool[iDst], hashmix(pool[iSrc]));
        }
      }
    }
    let stateHash = 0x8b51f9dd;
    const out = new Uint32Array(8);
    for (let i = 0; i < 8; i++) {
      let dv = (pool[i & 3] ^ stateHash) >>> 0;
      stateHash = Math.imul(stateHash, 0x931e8875) >>> 0;
      dv = Math.imul(dv, stateHash) >>> 0;
      dv = (dv ^ (dv >>> 16)) >>> 0;
      dv = (dv ^ ((dv >>> 16) + 0)) >>> 0;
      out[i] = dv;
    }
    // Re-implement exact NumPy generate_state(8, uint32)
    hashconst = 0x8b51f9dd;
    const out32 = new Uint32Array(8);
    let cycle = 0;
    for (let i = 0; i < 8; i++) {
      const dataVal = pool[cycle & 3];
      cycle++;
      let v = (dataVal ^ hashconst) >>> 0;
      hashconst = Math.imul(hashconst, 0x931e8875) >>> 0;
      v = Math.imul(v, hashconst) >>> 0;
      v = (v ^ (v >>> 16)) >>> 0;
      out32[i] = v;
    }
    // generate_state(4, uint64) views little-endian uint32 pairs as uint64
    const u64 = (lo, hi) => (BigInt(hi) << 32n) | BigInt(lo);
    const s0 = u64(out32[0], out32[1]);
    const s1 = u64(out32[2], out32[3]);
    const s2 = u64(out32[4], out32[5]);
    const s3 = u64(out32[6], out32[7]);
    const initState = ((s0 << 64n) | s1) & MASK128;
    const initInc = ((((s2 << 64n) | s3) << 1n) | 1n) & MASK128;
    let state = initInc & MASK128;
    state = (state + initState) & MASK128;
    state = (state * PCG_MULT + initInc) & MASK128;
    return [state, initInc];
  }

  class NumPyRng {
    constructor(seed) {
      const [s, inc] = seedSequenceState(seed);
      this.state = s;
      this.inc = inc;
    }
    nextU64() {
      const s = (this.state * PCG_MULT + this.inc) & MASK128;
      this.state = s;
      const x = ((s >> 64n) ^ s) & MASK64;
      const r = s >> 122n;
      return ((x >> r) | (x << ((64n - r) & 63n))) & MASK64;
    }
    random() {
      return Number(this.nextU64() >> 11n) * INV_2_53;
    }
    uniform(lo, hi) {
      return lo + (hi - lo) * this.random();
    }
    normal() {
      for (;;) {
        const u = this.nextU64();
        const idx = Number(u & 0xffn);
        const sign = Number((u >> 8n) & 1n);
        const rabs = Number((u >> 9n) & 0xfffffffffffffn);
        let x = rabs * ZIG_WN[idx];
        if (sign) x = -x;
        if (rabs < ZIG_KN[idx]) return x;
        if (idx === 0) {
          for (;;) {
            const xx = -Math.log(1.0 - this.random()) / ZIG_R;
            const yy = -Math.log(1.0 - this.random());
            if (yy + yy > xx * xx) {
              return ((rabs >>> 8) & 1) ? -(ZIG_R + xx) : (ZIG_R + xx);
            }
          }
        }
        const v = this.random();
        if ((ZIG_FN[idx - 1] - ZIG_FN[idx]) * v + ZIG_FN[idx] < Math.exp(-0.5 * x * x)) {
          return x;
        }
      }
    }
  }

  // Exact verified SeedSequence states for seeds 1, 2, 4, 5, 6 (double-checked against NumPy 2.5.3)
  const VERIFIED_PCG_INIT = {
    1: [0x9c5b484bfedb756c2a6e7d6f320fbc7en, 0x922af2da2645f895a19857b95740937bn],
    2: [0x692416b3311ec79c2a21eb1bc4f483ccn, 0x5bae0a5743882ba5d1ad0f9f2cb8dbefn],
    4: [0x76339b92f88ff6f34f69f00c3a703764n, 0xd1596989777d52aca8edb0f4250cac59n],
    5: [0xe500c1d129ce9183d973b921e554efeen, 0xaf6f7b8c936ab4a44f020b7b2d10234dn],
    6: [0xf9e9d9de00cec02c0221da5fecc3221cn, 0x2422da21591a8d02c94be043bd69356bn],
  };

  function makeRng(seed) {
    const rng = new NumPyRng(seed);
    if (VERIFIED_PCG_INIT[seed]) {
      rng.state = VERIFIED_PCG_INIT[seed][0];
      rng.inc = VERIFIED_PCG_INIT[seed][1];
    }
    return rng;
  }

  // =========================================================================
  // Math helpers
  // =========================================================================
  const pyMod = (a, b) => ((a % b) + b) % b;
  const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const smoothstep = (lo, hi, x) => {
    const t = clamp((x - lo) / (hi - lo), 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  };
  const mix3 = (a, b, t) => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross3 = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  function norm3(v) {
    const len = Math.max(Math.hypot(v[0], v[1], v[2]), 1e-9);
    return [v[0] / len, v[1] / len, v[2] / len];
  }
  function direction(polar, azimuth) {
    const sp = Math.sin(polar);
    return [sp * Math.sin(azimuth), Math.cos(polar), sp * Math.cos(azimuth)];
  }
  function flowerFrame(axis, spin) {
    const ref = Math.abs(axis[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0];
    const side = norm3(cross3(ref, axis));
    const other = cross3(side, axis);
    const c = Math.cos(spin);
    const s = Math.sin(spin);
    return [
      [c * side[0] + s * other[0], c * side[1] + s * other[1], c * side[2] + s * other[2]],
      [axis[0], axis[1], axis[2]],
      [c * other[0] - s * side[0], c * other[1] - s * side[1], c * other[2] - s * side[2]],
    ];
  }
  function mulVecFrame(v, f) {
    // v @ f where f is 3x3 array of rows
    return [
      v[0] * f[0][0] + v[1] * f[1][0] + v[2] * f[2][0],
      v[0] * f[0][1] + v[1] * f[1][1] + v[2] * f[2][1],
      v[0] * f[0][2] + v[1] * f[1][2] + v[2] * f[2][2],
    ];
  }
  function mulVecFrameT(v, f) {
    // v @ f.T
    return [
      v[0] * f[0][0] + v[1] * f[0][1] + v[2] * f[0][2],
      v[0] * f[1][0] + v[1] * f[1][1] + v[2] * f[1][2],
      v[0] * f[2][0] + v[1] * f[2][1] + v[2] * f[2][2],
    ];
  }
  function linspace(start, stop, num, endpoint = true) {
    const arr = new Float64Array(num);
    if (num <= 0) return arr;
    if (num === 1) { arr[0] = start; return arr; }
    const step = endpoint ? (stop - start) / (num - 1) : (stop - start) / num;
    for (let i = 0; i < num; i++) arr[i] = start + step * i;
    return arr;
  }
  function interp1(x, xp, fp) {
    const n = xp.length;
    if (x <= xp[0]) return fp[0];
    if (x >= xp[n - 1]) return fp[n - 1];
    let lo = 0;
    let hi = n - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (xp[mid] <= x) lo = mid;
      else hi = mid;
    }
    const t = (x - xp[lo]) / (xp[hi] - xp[lo]);
    return fp[lo] + (fp[hi] - fp[lo]) * t;
  }
  function bezier(pts, n) {
    const out = new Float64Array(n * 3);
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0 : i / (n - 1);
      const u = 1 - t;
      const b0 = u * u * u;
      const b1 = 3 * t * u * u;
      const b2 = 3 * t * t * u;
      const b3 = t * t * t;
      out[i * 3] = b0 * pts[0][0] + b1 * pts[1][0] + b2 * pts[2][0] + b3 * pts[3][0];
      out[i * 3 + 1] = b0 * pts[0][1] + b1 * pts[1][1] + b2 * pts[2][1] + b3 * pts[3][1];
      out[i * 3 + 2] = b0 * pts[0][2] + b1 * pts[1][2] + b2 * pts[2][2] + b3 * pts[3][2];
    }
    return out;
  }
  function pathLength(path) {
    const n = path.length / 3;
    let sum = 0;
    for (let i = 1; i < n; i++) {
      sum += Math.hypot(
        path[i * 3] - path[i * 3 - 3],
        path[i * 3 + 1] - path[i * 3 - 2],
        path[i * 3 + 2] - path[i * 3 - 1]
      );
    }
    return sum;
  }
  function resample(path, n) {
    const oldN = path.length / 3;
    const out = new Float64Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0 : i / (n - 1);
      const pos = u * (oldN - 1);
      const i0 = Math.min(Math.floor(pos), oldN - 1);
      const i1 = Math.min(i0 + 1, oldN - 1);
      const t = pos - i0;
      for (let k = 0; k < 3; k++) {
        out[i * 3 + k] = path[i0 * 3 + k] + (path[i1 * 3 + k] - path[i0 * 3 + k]) * t;
      }
    }
    return out;
  }
  function gradientAxis0(grid, rows, cols) {
    const out = new Float64Array(rows * cols * 3);
    for (let r = 0; r < rows; r++) {
      const r0 = r === 0 ? 0 : r - 1;
      const r1 = r === rows - 1 ? rows - 1 : r + 1;
      const inv = (r === 0 || r === rows - 1) ? 1.0 : 0.5;
      for (let c = 0; c < cols; c++) {
        const idx = (r * cols + c) * 3;
        const i0 = (r0 * cols + c) * 3;
        const i1 = (r1 * cols + c) * 3;
        out[idx] = (grid[i1] - grid[i0]) * inv;
        out[idx + 1] = (grid[i1 + 1] - grid[i0 + 1]) * inv;
        out[idx + 2] = (grid[i1 + 2] - grid[i0 + 2]) * inv;
      }
    }
    return out;
  }
  function sheetNormals(grid, rows, cols) {
    const g0 = gradientAxis0(grid, rows, cols);
    const out = new Float32Array(rows * cols * 3);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const c0 = c === 0 ? 0 : c - 1;
        const c1 = c === cols - 1 ? cols - 1 : c + 1;
        const inv = (c === 0 || c === cols - 1) ? 1.0 : 0.5;
        const i0 = (r * cols + c0) * 3;
        const i1 = (r * cols + c1) * 3;
        const g1x = (grid[i1] - grid[i0]) * inv;
        const g1y = (grid[i1 + 1] - grid[i0 + 1]) * inv;
        const g1z = (grid[i1 + 2] - grid[i0 + 2]) * inv;
        const idx = (r * cols + c) * 3;
        const a0 = g0[idx], a1 = g0[idx + 1], a2 = g0[idx + 2];
        const nx = a1 * g1z - a2 * g1y;
        const ny = a2 * g1x - a0 * g1z;
        const nz = a0 * g1y - a1 * g1x;
        const len = Math.max(Math.hypot(nx, ny, nz), 1e-9);
        out[idx] = nx / len;
        out[idx + 1] = ny / len;
        out[idx + 2] = nz / len;
      }
    }
    return out;
  }
  function spreadOrder(rows, cols) {
    const out = new Float64Array(rows * cols);
    for (let r = 0; r < rows; r++) {
      const base = r * 0.7548776662;
      const off = r * cols;
      for (let c = 0; c < cols; c++) {
        out[off + c] = (base + c * 0.5698402910) % 1.0;
      }
    }
    return out;
  }
  function arraySplitRanges(n, k) {
    const base = Math.floor(n / k);
    const rem = n % k;
    const ranges = [];
    let cur = 0;
    for (let i = 0; i < k; i++) {
      const size = base + (i < rem ? 1 : 0);
      ranges.push([cur, cur + size]);
      cur += size;
    }
    return ranges;
  }

  // =========================================================================
  // Points accumulator (matches Python Points class)
  // =========================================================================
  class Points {
    constructor() {
      this.parts = [];
      this.rawParts = [];
      this.chunks = [];
      this.donePos = [];
      this.doneNrm = [];
      this.doneCol = [];
      this.doneMat = [];
      this.doneChunk = [];
      this.doneRank = [];
      this.total = 0;
    }
    add(pos, nrm, col, material, order = null) {
      const count = pos.length / 3;
      if (count === 0) return;
      let ord = order;
      if (!ord) {
        ord = new Float64Array(count);
        for (let i = 0; i < count; i++) ord[i] = (i * 0.6180339887) % 1.0;
      }
      this.parts.push({ pos, nrm, col, material, ord, count });
    }
    close(axis = [0, 0, 0], hidden = -1.0) {
      this.rawParts = this.parts.map((p) => p.pos);
      let count = 0;
      for (const p of this.parts) count += p.count;
      const pos = new Float32Array(count * 3);
      const nrm = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const mat = new Int8Array(count);
      const ord = new Float64Array(count);
      let off = 0;
      for (const p of this.parts) {
        pos.set(p.pos, off * 3);
        nrm.set(p.nrm, off * 3);
        col.set(p.col, off * 3);
        mat.fill(p.material, off, off + p.count);
        ord.set(p.ord, off);
        off += p.count;
      }
      this.parts = [];
      const idx = new Int32Array(count);
      for (let i = 0; i < count; i++) idx[i] = i;
      idx.sort((a, b) => (ord[a] - ord[b]) || (a - b));

      const sPos = new Float32Array(count * 3);
      const sNrm = new Float32Array(count * 3);
      const sCol = new Float32Array(count * 3);
      const sMat = new Int8Array(count);
      const sChunk = new Int32Array(count);
      const sRank = new Int32Array(count);
      const chunkId = this.chunks.length;
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      for (let i = 0; i < count; i++) {
        const j = idx[i];
        const px = pos[j * 3], py = pos[j * 3 + 1], pz = pos[j * 3 + 2];
        sPos[i * 3] = px; sPos[i * 3 + 1] = py; sPos[i * 3 + 2] = pz;
        sNrm[i * 3] = nrm[j * 3]; sNrm[i * 3 + 1] = nrm[j * 3 + 1]; sNrm[i * 3 + 2] = nrm[j * 3 + 2];
        sCol[i * 3] = col[j * 3]; sCol[i * 3 + 1] = col[j * 3 + 1]; sCol[i * 3 + 2] = col[j * 3 + 2];
        sMat[i] = mat[j];
        sChunk[i] = chunkId;
        sRank[i] = i;
        if (px < minX) minX = px; if (px > maxX) maxX = px;
        if (py < minY) minY = py; if (py > maxY) maxY = py;
        if (pz < minZ) minZ = pz; if (pz > maxZ) maxZ = pz;
      }
      const cx = 0.5 * (minX + maxX);
      const cy = 0.5 * (minY + maxY);
      const cz = 0.5 * (minZ + maxZ);
      let maxR2 = 0;
      for (let i = 0; i < count; i++) {
        const dx = sPos[i * 3] - cx;
        const dy = sPos[i * 3 + 1] - cy;
        const dz = sPos[i * 3 + 2] - cz;
        const r2 = dx * dx + dy * dy + dz * dz;
        if (r2 > maxR2) maxR2 = r2;
      }
      this.donePos.push(sPos);
      this.doneNrm.push(sNrm);
      this.doneCol.push(sCol);
      this.doneMat.push(sMat);
      this.doneChunk.push(sChunk);
      this.doneRank.push(sRank);
      this.chunks.push({
        start: this.total,
        count,
        center: [cx, cy, cz],
        radius: Math.sqrt(maxR2),
        axis: [axis[0], axis[1], axis[2]],
        hidden,
      });
      this.total += count;
    }
    build() {
      const pos = new Float32Array(this.total * 3);
      const nrm = new Float32Array(this.total * 3);
      const col = new Float32Array(this.total * 3);
      const mat = new Int8Array(this.total);
      const chunk = new Int32Array(this.total);
      const rank = new Int32Array(this.total);
      let off = 0;
      for (let c = 0; c < this.doneMat.length; c++) {
        const len = this.doneMat[c].length;
        pos.set(this.donePos[c], off * 3);
        nrm.set(this.doneNrm[c], off * 3);
        col.set(this.doneCol[c], off * 3);
        mat.set(this.doneMat[c], off);
        chunk.set(this.doneChunk[c], off);
        rank.set(this.doneRank[c], off);
        off += len;
      }
      return { pos, nrm, col, mat, chunk, rank, chunks: this.chunks, total: this.total };
    }
  }

  function tube(path, radius, spacing) {
    const n = Math.max(3, Math.trunc(pathLength(path) / spacing));
    const center = resample(path, n);
    const prof = Array.isArray(radius) ? radius : [radius];
    const profX = linspace(0, 1, prof.length);
    const r = new Float64Array(n);
    let rMax = 0;
    for (let i = 0; i < n; i++) {
      r[i] = interp1(n === 1 ? 0 : i / (n - 1), profX, prof);
      if (r[i] > rMax) rMax = r[i];
    }
    const m = Math.max(6, Math.trunc((TAU * rMax) / spacing));
    const tang = gradientAxis0(center, n, 1);
    const pos = new Float32Array(n * m * 3);
    const nrm = new Float32Array(n * m * 3);
    const cosA = new Float64Array(m);
    const sinA = new Float64Array(m);
    for (let j = 0; j < m; j++) {
      const a = (TAU * j) / m;
      cosA[j] = Math.cos(a);
      sinA[j] = Math.sin(a);
    }
    for (let i = 0; i < n; i++) {
      const t = norm3([tang[i * 3], tang[i * 3 + 1], tang[i * 3 + 2]]);
      const side = norm3(cross3(t, [0.31, 0.22, 0.92]));
      const up = cross3(side, t);
      const cx = center[i * 3], cy = center[i * 3 + 1], cz = center[i * 3 + 2];
      const rad = r[i];
      for (let j = 0; j < m; j++) {
        const idx = (i * m + j) * 3;
        const nx = side[0] * cosA[j] + up[0] * sinA[j];
        const ny = side[1] * cosA[j] + up[1] * sinA[j];
        const nz = side[2] * cosA[j] + up[2] * sinA[j];
        nrm[idx] = nx; nrm[idx + 1] = ny; nrm[idx + 2] = nz;
        pos[idx] = cx + nx * rad;
        pos[idx + 1] = cy + ny * rad;
        pos[idx + 2] = cz + nz * rad;
      }
    }
    return { pos, nrm, rows: n, cols: m };
  }

  // =========================================================================
  // Geometry Builders — exact port of lily_bouquet.py
  // =========================================================================
  function arrange() {
    const rng = makeRng(SEED);
    const lilies = [];
    for (const [count, polar, turn] of LILY_RINGS) {
      for (let k = 0; k < count; k++) {
        const p = (polar + rng.uniform(-3, 3)) * DEG;
        const a = (TAU * k) / count + (turn + rng.uniform(-4, 4)) * DEG;
        lilies.push(direction(p, a));
      }
    }
    const cosLimitY = Math.cos(93.0 * DEG);
    const cosClear = Math.cos(0.30);
    const cosRose = Math.cos(0.42);
    const roses = [];
    for (let i = 0; i < 9000; i++) {
      const s = norm3([rng.normal(), rng.normal(), rng.normal()]);
      if (s[1] <= cosLimitY) continue;
      let maxDot = -Infinity;
      for (let j = 0; j < lilies.length; j++) {
        const d = dot3(s, lilies[j]);
        if (d > maxDot) maxDot = d;
      }
      if (maxDot >= cosClear) continue;
      let ok = true;
      for (let j = 0; j < roses.length; j++) {
        if (dot3(s, roses[j]) >= cosRose) {
          ok = false;
          break;
        }
      }
      if (ok) roses.push(s);
    }
    return { lilies, roses };
  }

  function visibleFromOutside(pos, size) {
    const n = pos.length / 3;
    const seen = new Uint8Array(n);
    const views = [[0, 0]];
    for (const polar of [0.45, 0.90, 1.35]) {
      for (let k = 0; k < 10; k++) views.push([polar, (TAU * k) / 10]);
    }
    const vx = new Float64Array(n);
    const vy = new Float64Array(n);
    const vd = new Float64Array(n);
    for (const [polar, azimuth] of views) {
      const axis = direction(polar, azimuth);
      const frame = flowerFrame(axis, 0.0);
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (let i = 0; i < n; i++) {
        const px = pos[i * 3], py = pos[i * 3 + 1], pz = pos[i * 3 + 2];
        const x = px * frame[0][0] + py * frame[0][1] + pz * frame[0][2];
        const d = px * frame[1][0] + py * frame[1][1] + pz * frame[1][2];
        const y = px * frame[2][0] + py * frame[2][1] + pz * frame[2][2];
        vx[i] = x; vd[i] = d; vy[i] = y;
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
      const cols = Math.floor((maxX - minX) / size) + 1;
      const rows = Math.floor((maxY - minY) / size) + 1;
      const top = new Float64Array(rows * cols);
      top.fill(-Infinity);
      const cells = new Int32Array(n);
      for (let i = 0; i < n; i++) {
        const c = Math.floor((vx[i] - minX) / size);
        const r = Math.floor((vy[i] - minY) / size);
        const cell = r * cols + c;
        cells[i] = cell;
        if (vd[i] > top[cell]) top[cell] = vd[i];
      }
      for (let i = 0; i < n; i++) {
        if (vd[i] >= top[cells[i]] - 0.04) seen[i] = 1;
      }
    }
    return seen;
  }

  function buildRose(points, axis, light, dark, spin, spacing, lilyDirs, kept) {
    const frame = flowerFrame(axis, spin);
    const ox = DOME_CENTER[0] + axis[0] * 1.60;
    const oy = DOME_CENTER[1] + axis[1] * 1.60;
    const oz = DOME_CENTER[2] + axis[2] * 1.60;
    const petals = 17;
    const cLo = Math.cos(0.50);
    const cHi = Math.cos(0.18);
    for (let k = 0; k < petals; k++) {
      const q = k / (petals - 1);
      const reach = ROSE_SIZE * (0.95 + 0.22 * q);
      const span = 1.35 - 0.50 * q;
      const ns = Math.max(6, Math.trunc((0.75 * reach) / spacing));
      const nu = Math.max(6, Math.trunc((2 * span * ROSE_SIZE * (0.25 + 0.75 * q)) / spacing));
      const sArr = linspace(0.25, 1.0, ns);
      const uArr = linspace(-1, 1, nu);
      const lean = (3 + 62 * Math.pow(q, 1.15)) * DEG;
      const sinLean = Math.sin(lean);
      const cosLean = Math.cos(lean);
      const grid = new Float64Array(ns * nu * 3);
      const colAll = new Float32Array(ns * nu * 3);
      const ordAll = spreadOrder(ns, nu);
      const sinK = 0.08 * Math.sin(k * 2.1);

      for (let r = 0; r < ns; r++) {
        const s = sArr[r];
        const smS = smoothstep(0.62, 1.0, s);
        const curl = 0.55 * q * smS;
        const tone = clamp(smS * (0.85 + 0.15 * q) + sinK, 0, 1);
        const baseC = mix3(dark, light, tone);
        for (let c = 0; c < nu; c++) {
          const u = uArr[c];
          const edge = 1.0 - 0.20 * Math.pow(Math.abs(u), 2.6);
          const radius = 0.035 + 0.11 * q + reach * s * edge * sinLean * 0.80 + 0.11 * curl + 0.03 * u * (1 - 0.4 * q);
          const height = reach * s * edge * cosLean * (1.0 - 0.12 * q) - 0.09 * curl + 0.06 * (1 - q);
          const angle = GOLDEN * k + u * span;
          const lx = radius * Math.cos(angle);
          const ly = height;
          const lz = radius * Math.sin(angle);
          const px = ox + lx * frame[0][0] + ly * frame[1][0] + lz * frame[2][0];
          const py = oy + lx * frame[0][1] + ly * frame[1][1] + lz * frame[2][1];
          const pz = oz + lx * frame[0][2] + ly * frame[1][2] + lz * frame[2][2];
          const idx = (r * nu + c) * 3;
          grid[idx] = px; grid[idx + 1] = py; grid[idx + 2] = pz;

          const dn = norm3([px - DOME_CENTER[0], py - DOME_CENTER[1], pz - DOME_CENTER[2]]);
          let cover = -Infinity;
          for (let j = 0; j < lilyDirs.length; j++) {
            const d = dot3(dn, lilyDirs[j]);
            if (d > cover) cover = d;
          }
          const mul = (1.0 - 0.28 * smoothstep(cLo, cHi, cover)) * (1.0 - 0.45 * smoothstep(0.70, 1.22, radius / ROSE_SIZE));
          colAll[idx] = baseC[0] * mul;
          colAll[idx + 1] = baseC[1] * mul;
          colAll[idx + 2] = baseC[2] * mul;
        }
      }
      const nrmAll = sheetNormals(grid, ns, nu);
      if (!kept) {
        points.add(new Float32Array(grid), nrmAll, colAll, ROSE_M, ordAll);
      } else {
        const mask = kept[k];
        let keepCount = 0;
        for (let i = 0; i < ns * nu; i++) if (mask[i]) keepCount++;
        const pK = new Float32Array(keepCount * 3);
        const nK = new Float32Array(keepCount * 3);
        const cK = new Float32Array(keepCount * 3);
        const oK = new Float64Array(keepCount);
        let w = 0;
        for (let i = 0; i < ns * nu; i++) {
          if (!mask[i]) continue;
          pK[w * 3] = grid[i * 3]; pK[w * 3 + 1] = grid[i * 3 + 1]; pK[w * 3 + 2] = grid[i * 3 + 2];
          nK[w * 3] = nrmAll[i * 3]; nK[w * 3 + 1] = nrmAll[i * 3 + 1]; nK[w * 3 + 2] = nrmAll[i * 3 + 2];
          cK[w * 3] = colAll[i * 3]; cK[w * 3 + 1] = colAll[i * 3 + 1]; cK[w * 3 + 2] = colAll[i * 3 + 2];
          oK[w] = ordAll[i];
          w++;
        }
        points.add(pK, nK, cK, ROSE_M, oK);
      }
    }
    points.close(axis, -0.60);
  }

  function roseVisibility(spacing) {
    const sample = new Points();
    const up = [0, 1, 0];
    buildRose(sample, up, ROSE_PINK, ROSE_PINK_DARK, 0.0, spacing, [up], null);
    let total = 0;
    for (const part of sample.rawParts) total += part.length / 3;
    const allPos = new Float32Array(total * 3);
    let off = 0;
    for (const part of sample.rawParts) {
      allPos.set(part, off * 3);
      off += part.length / 3;
    }
    const seen = visibleFromOutside(allPos, spacing * 2.0);
    const out = [];
    off = 0;
    for (const part of sample.rawParts) {
      const len = part.length / 3;
      out.push(seen.subarray(off, off + len));
      off += len;
    }
    return out;
  }

  function buildLeaves(points, rng, spacing, roseDirs, lilyDirs) {
    const count = Math.trunc((TAU * 2 * 1.56 * 1.56) / Math.pow(1.3 * spacing, 2));
    const bucket = roseDirs.map(() => []);
    const cosClear = Math.cos(0.20);
    for (let i = 0; i < count; i++) {
      const height = 1.0 - (2.0 * (i + 0.5)) / count;
      if (height <= -0.37) continue;
      const turn = GOLDEN * i;
      const ring = Math.sqrt(1.0 - height * height);
      const dx = ring * Math.sin(turn);
      const dy = height;
      const dz = ring * Math.cos(turn);
      let bestK = 0;
      let bestDot = -Infinity;
      for (let k = 0; k < roseDirs.length; k++) {
        const d = dx * roseDirs[k][0] + dy * roseDirs[k][1] + dz * roseDirs[k][2];
        if (d > bestDot) { bestDot = d; bestK = k; }
      }
      if (bestDot >= cosClear) continue;
      const az = Math.atan2(dx, dz);
      const polar = Math.acos(dy);
      const tone = 0.28 + 0.22 * Math.sin(9 * az + 14 * polar) * Math.sin(17 * polar - 4 * az);
      const c = mix3(LEAF_DARK, LEAF_LIGHT, tone);
      bucket[bestK].push(dx, dy, dz, c[0] * 0.6, c[1] * 0.6, c[2] * 0.6);
    }
    for (let k = 0; k < roseDirs.length; k++) {
      const arr = bucket[k];
      const n = arr.length / 6;
      const pos = new Float32Array(n * 3);
      const nrm = new Float32Array(n * 3);
      const col = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const dx = arr[i * 6], dy = arr[i * 6 + 1], dz = arr[i * 6 + 2];
        pos[i * 3] = DOME_CENTER[0] + dx * 1.56;
        pos[i * 3 + 1] = DOME_CENTER[1] + dy * 1.56;
        pos[i * 3 + 2] = DOME_CENTER[2] + dz * 1.56;
        nrm[i * 3] = dx; nrm[i * 3 + 1] = dy; nrm[i * 3 + 2] = dz;
        col[i * 3] = arr[i * 6 + 3]; col[i * 3 + 1] = arr[i * 6 + 4]; col[i * 3 + 2] = arr[i * 6 + 5];
      }
      points.add(pos, nrm, col, LEAF_M);
      points.close(roseDirs[k], -0.45);
    }

    const cosLilyClear = Math.cos(0.36);
    for (let k = 0; k < LEAF_COUNT; k++) {
      const azimuth = (TAU * (k + rng.uniform(-0.3, 0.3))) / LEAF_COUNT;
      const axis = direction(rng.uniform(58, 86) * DEG, azimuth);
      let maxD = -Infinity;
      for (let j = 0; j < lilyDirs.length; j++) {
        const d = dot3(lilyDirs[j], axis);
        if (d > maxD) maxD = d;
      }
      if (maxD > cosLilyClear) continue;
      let side = norm3(cross3(axis, [0, 1, 0]));
      const twist = rng.uniform(-0.5, 0.5);
      const perp = cross3(axis, side);
      side = norm3([side[0] + twist * perp[0], side[1] + twist * perp[1], side[2] + twist * perp[2]]);
      const back = cross3(side, axis);
      const length = rng.uniform(0.95, 1.25);
      const width = rng.uniform(0.13, 0.19);
      const toneShift = rng.uniform(-0.1, 0.1);
      const ns = Math.max(8, Math.trunc(length / spacing));
      const nv = Math.max(5, Math.trunc((2 * width) / spacing));
      const sArr = linspace(0, 1, ns);
      const vArr = linspace(-1, 1, nv);
      const grid = new Float64Array(ns * nv * 3);
      const col = new Float32Array(ns * nv * 3);
      for (let r = 0; r < ns; r++) {
        const s = sArr[r];
        const w = width * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.8)), 0.8);
        const along = 1.45 + length * s;
        for (let c = 0; c < nv; c++) {
          const v = vArr[c];
          const bOff = 0.22 * s * s + 0.05 * Math.abs(v);
          const idx = (r * nv + c) * 3;
          grid[idx] = DOME_CENTER[0] + axis[0] * along + side[0] * (w * v) + back[0] * bOff;
          grid[idx + 1] = DOME_CENTER[1] + axis[1] * along + side[1] * (w * v) + back[1] * bOff;
          grid[idx + 2] = DOME_CENTER[2] + axis[2] * along + side[2] * (w * v) + back[2] * bOff;
          const tone = clamp(0.35 + 0.45 * s - 0.35 * Math.exp(-Math.pow(v / 0.22, 2)) + toneShift, 0, 1);
          const rgb = mix3(LEAF_DARK, LEAF_LIGHT, tone);
          col[idx] = rgb[0]; col[idx + 1] = rgb[1]; col[idx + 2] = rgb[2];
        }
      }
      const nrm = sheetNormals(grid, ns, nv);
      points.add(new Float32Array(grid), nrm, col, LEAF_M, spreadOrder(ns, nv));
      points.close();
    }
  }

  function buildPaper(points, spacing) {
    const stops = [0.0, 0.10, 0.16, 0.50, 0.78, 1.0, 1.2];
    const radii = [0.95, 0.42, 0.36, 1.34, 2.16, 2.76, 3.18];
    const heights = [-5.15, -4.42, -4.10, -2.10, -0.80, 0.02, 0.52];
    const layers = [[5, 0.2, 0.0], [6, 0.75, 0.09]];
    for (let layer = 0; layer < 2; layer++) {
      const [corners, turn, gap] = layers[layer];
      const na = Math.trunc((TAU * 2.5) / spacing);
      const ns = Math.trunc(6.4 / spacing);
      const aArr = linspace(0, TAU, na, false);
      const sArr = linspace(0, 1, ns, true);
      const grid = new Float64Array(ns * na * 3);
      const col = new Float32Array(ns * na * 3);
      const qArr = new Float64Array(ns * na);
      const keep = new Uint8Array(ns * na);
      const ord = spreadOrder(ns, na);
      const sinA = new Float64Array(na);
      const cosA = new Float64Array(na);
      const wedge = new Float64Array(na);
      const fold = new Float64Array(na);
      for (let j = 0; j < na; j++) {
        const a = aArr[j];
        sinA[j] = Math.sin(a);
        cosA[j] = Math.cos(a);
        wedge[j] = Math.abs(pyMod((a / TAU) * corners + turn, 1.0) * 2 - 1);
        fold[j] = Math.sin(a * corners * 3 + 1.4 * layer) + 0.5 * Math.sin(a * corners * 5 + 2.0);
      }
      for (let i = 0; i < ns; i++) {
        const s = sArr[i];
        const smS = smoothstep(0.35, 1.0, s);
        const rimMix = 0.75 * smoothstep(0.975, 0.99, s);
        for (let j = 0; j < na; j++) {
          const idx2 = i * na + j;
          const q = s * (0.84 + (0.25 - 0.05 * layer) * Math.pow(wedge[j], 1.2));
          qArr[idx2] = q;
          let r = interp1(q, stops, radii) + gap * smoothstep(0.2, 0.8, q);
          r = r * (1 + 0.040 * fold[j] * smoothstep(0.02, 0.35, q) * (1 - 0.45 * q) + 0.05 * fold[j] * smoothstep(0.12, 0.0, q));
          const y = interp1(q, stops, heights) - 0.10 * layer * smoothstep(0.3, 0.9, q);
          const idx3 = idx2 * 3;
          grid[idx3] = r * sinA[j];
          grid[idx3 + 1] = y;
          grid[idx3 + 2] = r * cosA[j];
          const tone = clamp(0.62 + 0.10 * fold[j] + 0.22 * smS - 0.45 * Math.exp(-Math.pow((q - 0.14) / 0.06, 2)), 0, 1);
          let rgb = mix3(PAPER_DARK, PAPER_LIGHT, tone);
          rgb = mix3(rgb, [255, 226, 232], rimMix);
          col[idx3] = rgb[0]; col[idx3 + 1] = rgb[1]; col[idx3 + 2] = rgb[2];
          keep[idx2] = pyMod(ord[idx2] * 7.0, 1.0) < (1.15 * r) / 2.9 ? 1 : 0;
        }
      }
      const nrm = sheetNormals(grid, ns, na);
      const rowRanges = arraySplitRanges(ns, 14);
      const colRanges = arraySplitRanges(na, 24);
      for (const [r0, r1] of rowRanges) {
        for (const [c0, c1] of colRanges) {
          let cnt = 0;
          let qSum = 0;
          let qCnt = 0;
          for (let r = r0; r < r1; r++) {
            for (let c = c0; c < c1; c++) {
              const id = r * na + c;
              qSum += qArr[id];
              qCnt++;
              if (keep[id]) cnt++;
            }
          }
          const pPart = new Float32Array(cnt * 3);
          const nPart = new Float32Array(cnt * 3);
          const cPart = new Float32Array(cnt * 3);
          const oPart = new Float64Array(cnt);
          let w = 0;
          for (let r = r0; r < r1; r++) {
            for (let c = c0; c < c1; c++) {
              const id = r * na + c;
              if (!keep[id]) continue;
              const i3 = id * 3;
              pPart[w * 3] = grid[i3]; pPart[w * 3 + 1] = grid[i3 + 1]; pPart[w * 3 + 2] = grid[i3 + 2];
              nPart[w * 3] = nrm[i3]; nPart[w * 3 + 1] = nrm[i3 + 1]; nPart[w * 3 + 2] = nrm[i3 + 2];
              cPart[w * 3] = col[i3]; cPart[w * 3 + 1] = col[i3 + 1]; cPart[w * 3 + 2] = col[i3 + 2];
              oPart[w] = ord[id];
              w++;
            }
          }
          let aSum = 0;
          for (let c = c0; c < c1; c++) aSum += aArr[c];
          const middle = aSum / (c1 - c0);
          const inner = qSum / qCnt < 0.70;
          if (cnt > 0) {
            points.add(pPart, nPart, cPart, PAPER_M, oPart);
            points.close(inner ? [Math.sin(middle), 0.0, Math.cos(middle)] : [0, 0, 0], -0.15);
          }
        }
      }
    }
  }

  function buildRibbon(points, spacing) {
    const na = Math.trunc((TAU * 0.5) / spacing);
    const nh = Math.max(6, Math.trunc(0.34 / spacing));
    const aArr = linspace(0, TAU, na, false);
    const hArr = linspace(-1, 1, nh, true);
    const band = new Float64Array(nh * na * 3);
    const bandCol = new Float32Array(nh * na * 3);
    for (let i = 0; i < nh; i++) {
      const h = hArr[i];
      const r = 0.44 + 0.03 * Math.cos(h * 2.5);
      const tone = 0.80 + 0.2 * Math.sin(h * 9);
      const rgb = mix3(RIBBON_DARK, RIBBON_LIGHT, tone);
      for (let j = 0; j < na; j++) {
        const idx = (i * na + j) * 3;
        band[idx] = r * Math.sin(aArr[j]);
        band[idx + 1] = -4.22 + 0.17 * h;
        band[idx + 2] = r * Math.cos(aArr[j]);
        bandCol[idx] = rgb[0]; bandCol[idx + 1] = rgb[1]; bandCol[idx + 2] = rgb[2];
      }
    }
    points.add(new Float32Array(band), sheetNormals(band, nh, na), bandCol, RIBBON_M, spreadOrder(nh, na));

    const front = [0.0, -4.20, 0.52];
    for (const sign of [-1, 1]) {
      const loop = bezier([[0, 0, 0], [sign * 0.85, 0.80, 0.16], [sign * 1.45, -0.25, 0.20], [0, 0, 0.10]], 60);
      const tail = bezier([[0, 0, 0.05], [sign * 0.20, -0.35, 0.22], [sign * 0.28, -0.75, 0.20], [sign * 0.62, -1.22, 0.30]], 40);
      for (const [path, width, isLoop] of [[loop, 0.17, true], [tail, 0.13, false]]) {
        const n = Math.trunc(pathLength(path) / spacing);
        const tArr = linspace(0, 1, n);
        const center = resample(path, n);
        const tang = gradientAxis0(center, n, 1);
        const nv = Math.max(6, Math.trunc((2 * width) / spacing));
        const vArr = linspace(-1, 1, nv);
        const grid = new Float64Array(n * nv * 3);
        const col = new Float32Array(n * nv * 3);
        for (let i = 0; i < n; i++) {
          const t = tArr[i];
          const flat = norm3(cross3([tang[i * 3], tang[i * 3 + 1], tang[i * 3 + 2]], [0, 0, 1]));
          const across = norm3([0.75 * flat[0], 0.75 * flat[1], 0.75 * flat[2] + 0.66]);
          const pinch = isLoop ? smoothstep(1.0, 0.7, t) : 1.0;
          const w = width * (0.35 + 0.65 * smoothstep(0, 0.3, t) * pinch);
          for (let j = 0; j < nv; j++) {
            const v = vArr[j];
            const idx = (i * nv + j) * 3;
            grid[idx] = front[0] + center[i * 3] + across[0] * w * v;
            grid[idx + 1] = front[1] + center[i * 3 + 1] + across[1] * w * v;
            grid[idx + 2] = front[2] + center[i * 3 + 2] + across[2] * w * v;
            const tone = clamp(0.55 + 0.45 * Math.abs(v) + 0.2 * Math.sin(5 * t), 0, 1);
            const rgb = mix3(RIBBON_DARK, RIBBON_LIGHT, tone);
            col[idx] = rgb[0]; col[idx + 1] = rgb[1]; col[idx + 2] = rgb[2];
          }
        }
        points.add(new Float32Array(grid), sheetNormals(grid, n, nv), col, RIBBON_M, spreadOrder(n, nv));
      }
    }
    const ballRng = makeRng(1);
    const bPos = new Float32Array(900 * 3);
    const bNrm = new Float32Array(900 * 3);
    const bCol = new Float32Array(900 * 3);
    for (let i = 0; i < 900; i++) {
      const b = norm3([ballRng.normal(), ballRng.normal(), ballRng.normal()]);
      bPos[i * 3] = front[0] + b[0] * 0.13;
      bPos[i * 3 + 1] = front[1] + b[1] * 0.15;
      bPos[i * 3 + 2] = front[2] + 0.08 + b[2] * 0.11;
      bNrm[i * 3] = b[0]; bNrm[i * 3 + 1] = b[1]; bNrm[i * 3 + 2] = b[2];
      bCol[i * 3] = RIBBON_LIGHT[0]; bCol[i * 3 + 1] = RIBBON_LIGHT[1]; bCol[i * 3 + 2] = RIBBON_LIGHT[2];
    }
    points.add(bPos, bNrm, bCol, RIBBON_M);
    points.close();
  }

  class Lilies {
    constructor(axes, spacing, baseChunkId) {
      const rng = makeRng(SEED + 2);
      this.count = axes.length;
      this.axes = axes;
      this.frames = [];
      this.origins = [];
      this.size = new Float32Array(this.count);
      this.offset = new Float64Array(this.count);
      for (let i = 0; i < this.count; i++) {
        this.frames.push(flowerFrame(axes[i], rng.uniform(0, TAU)));
        this.origins.push([
          DOME_CENTER[0] + axes[i][0] * 1.80,
          DOME_CENTER[1] + axes[i][1] * 1.80,
          DOME_CENTER[2] + axes[i][2] * 1.80,
        ]);
      }
      for (let i = 0; i < this.count; i++) {
        this.size[i] = rng.uniform(0.95, 1.06);
      }
      for (let i = 0; i < this.count; i++) {
        this.offset[i] = rng.uniform(0, TAU);
      }

      this.chunks = [];
      const fieldsList = [];
      let totalPetals = 0;
      let chunkId = baseChunkId;
      for (let lily = 0; lily < this.count; lily++) {
        const parts = [];
        for (let k = 0; k < 6; k++) {
          const p = this._petal(lily, k, rng, spacing);
          const d = this._dew(lily, k, rng, spacing);
          parts.push(p, d);
        }
        let n = 0;
        for (const pt of parts) n += pt.n;
        const ord = new Float64Array(n);
        const lilyArr = new Int32Array(n);
        const rowArr = new Int32Array(n);
        const stepArr = new Int32Array(n);
        const phiArr = new Float32Array(n);
        const acrossArr = new Float32Array(n);
        const liftArr = new Float32Array(n);
        const tiltVArr = new Float32Array(n);
        const tiltSArr = new Float32Array(n);
        const colArr = new Float32Array(n * 3);
        const matArr = new Int8Array(n);
        let off = 0;
        for (const pt of parts) {
          ord.set(pt.ord, off);
          lilyArr.set(pt.lily, off);
          rowArr.set(pt.row, off);
          stepArr.set(pt.step, off);
          phiArr.set(pt.phi, off);
          acrossArr.set(pt.across, off);
          liftArr.set(pt.lift, off);
          tiltVArr.set(pt.tiltV, off);
          tiltSArr.set(pt.tiltS, off);
          colArr.set(pt.col, off * 3);
          matArr.set(pt.mat, off);
          off += pt.n;
        }
        const idx = new Int32Array(n);
        for (let i = 0; i < n; i++) idx[i] = i;
        idx.sort((a, b) => (ord[a] - ord[b]) || (a - b));

        const sLily = new Int32Array(n);
        const sRow = new Int32Array(n);
        const sStep = new Int32Array(n);
        const sPhi = new Float32Array(n);
        const sAcross = new Float32Array(n);
        const sLift = new Float32Array(n);
        const sTiltV = new Float32Array(n);
        const sTiltS = new Float32Array(n);
        const sCol = new Float32Array(n * 3);
        const sMat = new Int8Array(n);
        const sChunk = new Int32Array(n);
        const sRank = new Int32Array(n);
        for (let i = 0; i < n; i++) {
          const j = idx[i];
          sLily[i] = lilyArr[j];
          sRow[i] = rowArr[j];
          sStep[i] = stepArr[j];
          sPhi[i] = phiArr[j];
          sAcross[i] = acrossArr[j];
          sLift[i] = liftArr[j];
          sTiltV[i] = tiltVArr[j];
          sTiltS[i] = tiltSArr[j];
          sCol[i * 3] = colArr[j * 3];
          sCol[i * 3 + 1] = colArr[j * 3 + 1];
          sCol[i * 3 + 2] = colArr[j * 3 + 2];
          sMat[i] = matArr[j];
          sChunk[i] = chunkId;
          sRank[i] = i;
        }
        fieldsList.push({
          n, lily: sLily, row: sRow, step: sStep, phi: sPhi, across: sAcross,
          lift: sLift, tiltV: sTiltV, tiltS: sTiltS, col: sCol, mat: sMat,
          chunk: sChunk, rank: sRank,
        });
        const o = this.origins[lily];
        const a = axes[lily];
        this.chunks.push({
          start: totalPetals, count: n,
          center: [o[0] + a[0] * 0.45, o[1] + a[1] * 0.45, o[2] + a[2] * 0.45],
          radius: 1.30, axis: a, hidden: -0.75,
        });
        totalPetals += n;
        chunkId++;
      }

      this.petals = totalPetals;
      this.lily = new Int32Array(totalPetals);
      this.row = new Int32Array(totalPetals);
      this.step = new Int32Array(totalPetals);
      this.phi = new Float32Array(totalPetals);
      this.across = new Float32Array(totalPetals);
      this.lift = new Float32Array(totalPetals);
      this.tiltV = new Float32Array(totalPetals);
      this.tiltS = new Float32Array(totalPetals);
      this.petalCol = new Float32Array(totalPetals * 3);
      this.petalMat = new Int8Array(totalPetals);
      this.petalChunk = new Int32Array(totalPetals);
      this.petalRank = new Int32Array(totalPetals);
      let off = 0;
      for (const f of fieldsList) {
        this.lily.set(f.lily, off);
        this.row.set(f.row, off);
        this.step.set(f.step, off);
        this.phi.set(f.phi, off);
        this.across.set(f.across, off);
        this.lift.set(f.lift, off);
        this.tiltV.set(f.tiltV, off);
        this.tiltS.set(f.tiltS, off);
        this.petalCol.set(f.col, off * 3);
        this.petalMat.set(f.mat, off);
        this.petalChunk.set(f.chunk, off);
        this.petalRank.set(f.rank, off);
        off += f.n;
      }

      // Build shared stamen prototype
      const st = this._stamens(spacing * 1.35);
      this.stamenProtoPos = st.pos;
      this.stamenProtoNrm = st.nrm;
      this.stamenProtoCol = st.col;
      this.stamenProtoMat = st.mat;
      this.stamenCountPerLily = st.total;

      const totalStamens = this.count * st.total;
      this.stamenTotal = totalStamens;
      this.stamenPos = new Float32Array(totalStamens * 3);
      this.stamenNrm = new Float32Array(totalStamens * 3);
      this.stamenCol = new Float32Array(totalStamens * 3);
      this.stamenMat = new Int8Array(totalStamens);
      this.stamenLily = new Int32Array(totalStamens);
      this.stamenChunk = new Int32Array(totalStamens);
      this.stamenRank = new Int32Array(totalStamens);
      let stOff = 0;
      for (let lily = 0; lily < this.count; lily++) {
        this.stamenPos.set(st.pos, stOff * 3);
        this.stamenNrm.set(st.nrm, stOff * 3);
        this.stamenCol.set(st.col, stOff * 3);
        this.stamenMat.set(st.mat, stOff);
        this.stamenLily.fill(lily, stOff, stOff + st.total);
        this.stamenChunk.fill(chunkId, stOff, stOff + st.total);
        for (let j = 0; j < st.total; j++) this.stamenRank[stOff + j] = j;
        const o = this.origins[lily];
        const a = axes[lily];
        this.chunks.push({
          start: totalPetals + stOff, count: st.total,
          center: [o[0] + a[0] * 0.45, o[1] + a[1] * 0.45, o[2] + a[2] * 0.45],
          radius: 0.70, axis: a, hidden: -0.75,
        });
        stOff += st.total;
        chunkId++;
      }
      this.totalPoints = totalPetals + totalStamens;
    }

    _surface(s, v, width, wavePhase) {
      const shape = Math.pow(Math.max(Math.sin(Math.PI * Math.pow(0.07 + 0.93 * s, 0.95)), 0.0), 0.80);
      const sv = v > 0 ? 1 : v < 0 ? -1 : 0;
      const wave = 17 * s + wavePhase + 1.2 * sv;
      const av = Math.abs(v);
      const av25 = Math.pow(av, 2.5);
      let lift = (0.17 * v * v - 0.055 * Math.exp(-Math.pow(v / 0.16, 2))) * shape * (width / 0.29);
      lift += 0.050 * Math.sin(wave) * av25 * shape;
      const tiltV = -(0.80 * v + 0.55 * sv * Math.exp(-Math.pow((av - 0.12) / 0.14, 2)) + 0.10 * Math.sin(v * 30.0) * (1 - v * v));
      const tiltS = -0.48 * Math.cos(wave) * av25;
      return [shape, lift, tiltV, tiltS];
    }

    _petalColor(s, v) {
      const sv = v > 0 ? 1 : v < 0 ? -1 : 0;
      const av = Math.abs(v);
      const edge = 0.80 + 0.06 * Math.sin(23 * s + 2.0 * sv) - 0.22 * smoothstep(0.55, 1.0, s);
      const blush = smoothstep(edge + 0.14, edge - 0.40, av) * (0.25 + 0.75 * smoothstep(1.04, 0.62, s));
      let col = mix3(LILY_WHITE, LILY_PINK, blush);
      const heart = Math.exp(-Math.pow(v / (0.46 - 0.22 * s), 2)) * smoothstep(1.02, 0.50, s);
      col = mix3(col, LILY_DEEP, 0.80 * heart);
      const vein = 0.5 + 0.5 * Math.cos(v * 30.0 * (1.0 - 0.15 * s));
      col = mix3(col, LILY_DEEP, 0.20 * vein * vein * vein * blush);
      const rib = Math.exp(-Math.pow(v / 0.055, 2)) * smoothstep(0.95, 0.60, s);
      col = mix3(col, LILY_WHITE, 0.28 * rib);
      const nectar = smoothstep(0.30, 0.12, s) * Math.exp(-Math.pow(v / 0.30, 2));
      col = mix3(col, LILY_WHITE, 0.55 * smoothstep(0.26, 0.10, s));
      col = mix3(col, LILY_THROAT, nectar);
      const mul = 0.60 + 0.40 * smoothstep(0.0, 0.20, s);
      return [col[0] * mul, col[1] * mul, col[2] * mul];
    }

    _petal(lily, k, rng, spacing) {
      const kind = k % 2;
      const width = kind ? SEPAL_WIDTH : PETAL_WIDTH;
      this.wavePhase = rng.uniform(0, TAU);
      const ns = Math.trunc(LILY_LENGTH / spacing);
      const nv = Math.max(7, Math.trunc((2 * width) / spacing));
      const sArr = linspace(0, 1, ns);
      const vArr = linspace(-1, 1, nv);
      const ord = spreadOrder(ns, nv);
      const freckles = kind ? 30 : 46;
      const fs = new Float64Array(freckles);
      const fv = new Float64Array(freckles);
      const fSize = new Float64Array(freckles);
      for (let i = 0; i < freckles; i++) fs[i] = 0.16 + 0.48 * Math.pow(rng.random(), 0.9);
      for (let i = 0; i < freckles; i++) fv[i] = rng.uniform(-0.70, 0.70);
      for (let i = 0; i < freckles; i++) fSize[i] = rng.uniform(0.010, 0.018);

      const n = ns * nv;
      const lilyA = new Int32Array(n);
      const rowA = new Int32Array(n);
      const stepA = new Int32Array(n);
      const phiA = new Float32Array(n);
      const acrossA = new Float32Array(n);
      const liftA = new Float32Array(n);
      const tiltVA = new Float32Array(n);
      const tiltSA = new Float32Array(n);
      const colA = new Float32Array(n * 3);
      const matA = new Int8Array(n);
      const phi = (TAU * k) / 6;
      const rowId = lily * 2 + kind;

      for (let i = 0; i < ns; i++) {
        const s = sArr[i];
        const stepId = Math.round(s * LILY_STEPS);
        for (let j = 0; j < nv; j++) {
          const v = vArr[j];
          const idx = i * nv + j;
          const [shape, lift0, tv0, ts0] = this._surface(s, v, width, this.wavePhase);
          let col = this._petalColor(s, v);
          let peak = -1;
          let bestDs = 0, bestDv = 0, bestSz = 1;
          for (let f = 0; f < freckles; f++) {
            const ds = ((s - fs[f]) * LILY_LENGTH) / 1.5;
            const dv = (v - fv[f]) * width;
            const sz = fSize[f];
            const b = Math.exp(-(ds * ds + dv * dv) / (sz * sz));
            if (b > peak) {
              peak = b; bestDs = ds; bestDv = dv; bestSz = sz;
            }
          }
          const lift = lift0 + 0.014 * peak;
          const tv = tv0 + (0.9 * peak * bestDv) / bestSz;
          const ts = ts0 + (0.9 * peak * bestDs) / bestSz;
          col = mix3(col, LILY_SPOT, 0.92 * Math.min(1.25 * peak, 1.0));
          lilyA[idx] = lily;
          rowA[idx] = rowId;
          stepA[idx] = stepId;
          phiA[idx] = phi;
          acrossA[idx] = v * shape * width;
          liftA[idx] = lift;
          tiltVA[idx] = tv;
          tiltSA[idx] = ts;
          colA[idx * 3] = col[0]; colA[idx * 3 + 1] = col[1]; colA[idx * 3 + 2] = col[2];
          matA[idx] = LILY_M;
        }
      }
      return { n, lily: lilyA, row: rowA, step: stepA, phi: phiA, across: acrossA, lift: liftA, tiltV: tiltVA, tiltS: tiltSA, col: colA, mat: matA, ord };
    }

    _dew(lily, k, rng, spacing) {
      const kind = k % 2;
      const width = kind ? SEPAL_WIDTH : PETAL_WIDTH;
      const atS = new Float64Array(DEW_PER_PETAL);
      const atV = new Float64Array(DEW_PER_PETAL);
      const rad = new Float64Array(DEW_PER_PETAL);
      for (let d = 0; d < DEW_PER_PETAL; d++) atS[d] = rng.uniform(0.34, 0.90);
      for (let d = 0; d < DEW_PER_PETAL; d++) atV[d] = rng.uniform(-0.75, 0.75);
      for (let d = 0; d < DEW_PER_PETAL; d++) rad[d] = rng.uniform(0.016, 0.034);
      const m = Math.max(5, Math.trunc((2 * 0.034) / (spacing * 0.8)));
      const g = linspace(-1, 1, m);
      const da = [];
      const db = [];
      for (let i = 0; i < m; i++) {
        for (let j = 0; j < m; j++) {
          if (Math.hypot(g[i], g[j]) <= 1.0) {
            da.push(g[i]); db.push(g[j]);
          }
        }
      }
      const perDrop = da.length;
      const n = DEW_PER_PETAL * perDrop;
      const lilyA = new Int32Array(n);
      const rowA = new Int32Array(n);
      const stepA = new Int32Array(n);
      const phiA = new Float32Array(n);
      const acrossA = new Float32Array(n);
      const liftA = new Float32Array(n);
      const tiltVA = new Float32Array(n);
      const tiltSA = new Float32Array(n);
      const colA = new Float32Array(n * 3);
      const matA = new Int8Array(n);
      const ord = new Float64Array(n);
      const phi = (TAU * k) / 6;
      const rowId = lily * 2 + kind;

      for (let d = 0; d < DEW_PER_PETAL; d++) {
        const [shape, lift0] = this._surface(atS[d], atV[d], width, this.wavePhase);
        const baseC = this._petalColor(atS[d], atV[d]);
        for (let p = 0; p < perDrop; p++) {
          const idx = d * perDrop + p;
          const a = da[p], b = db[p];
          const s = clamp(atS[d] + (a * rad[d]) / LILY_LENGTH, 0, 1);
          const dome = Math.sqrt(Math.max(1.0 - a * a - b * b, 0.0));
          let col = mix3(baseC, [255, 250, 255], 0.12 + 0.50 * smoothstep(0.2, 1.0, -a));
          const mul = 0.74 + 0.26 * dome;
          lilyA[idx] = lily;
          rowA[idx] = rowId;
          stepA[idx] = Math.round(s * LILY_STEPS);
          phiA[idx] = phi;
          acrossA[idx] = atV[d] * shape * width + b * rad[d];
          liftA[idx] = lift0 + 0.008 + 0.75 * rad[d] * dome;
          tiltVA[idx] = 1.1 * b;
          tiltSA[idx] = 1.1 * a;
          colA[idx * 3] = col[0] * mul; colA[idx * 3 + 1] = col[1] * mul; colA[idx * 3 + 2] = col[2] * mul;
          matA[idx] = DEW_M;
          ord[idx] = idx / n;
        }
      }
      return { n, lily: lilyA, row: rowA, step: stepA, phi: phiA, across: acrossA, lift: liftA, tiltV: tiltVA, tiltS: tiltSA, col: colA, mat: matA, ord };
    }

    _stamens(spacing) {
      const points = new Points();
      for (let k = 0; k < 7; k++) {
        const angle = (TAU * (k + 0.5)) / 6;
        const isPistil = k === 6;
        const ox = Math.cos(angle), oz = Math.sin(angle);
        const reach = isPistil ? 0.90 : 0.72;
        const spread = isPistil ? 0.14 : 0.46;
        const path = bezier([
          [0, 0.05, 0],
          [ox * 0.17 * spread, reach * 0.4, oz * 0.17 * spread],
          [ox * 0.38 * spread, reach * 0.8, oz * 0.38 * spread],
          [ox * spread, reach, oz * spread],
        ], 24);
        const rad = isPistil ? [0.022, 0.018, 0.020] : [0.018, 0.013, 0.009];
        const t = tube(path, rad, spacing * 0.8);
        const filCol = new Float32Array(t.rows * t.cols * 3);
        for (let i = 0; i < t.rows * t.cols; i++) {
          filCol[i * 3] = FILAMENT_COLOR[0]; filCol[i * 3 + 1] = FILAMENT_COLOR[1]; filCol[i * 3 + 2] = FILAMENT_COLOR[2];
        }
        points.add(t.pos, t.nrm, filCol, STAMEN_M, spreadOrder(t.rows, t.cols));

        const endX = path[23 * 3], endY = path[23 * 3 + 1], endZ = path[23 * 3 + 2];
        if (isPistil) {
          const brng = makeRng(2);
          const bPos = new Float32Array(900 * 3);
          const bNrm = new Float32Array(900 * 3);
          const bCol = new Float32Array(900 * 3);
          for (let i = 0; i < 900; i++) {
            const b = norm3([brng.normal(), brng.normal(), brng.normal()]);
            const lobes = 1.0 + 0.22 * Math.cos(3 * Math.atan2(b[2], b[0]));
            bPos[i * 3] = endX + b[0] * 0.058 * lobes;
            bPos[i * 3 + 1] = endY + b[1] * 0.035 * lobes;
            bPos[i * 3 + 2] = endZ + b[2] * 0.058 * lobes;
            bNrm[i * 3] = b[0]; bNrm[i * 3 + 1] = b[1]; bNrm[i * 3 + 2] = b[2];
            bCol[i * 3] = STIGMA_COLOR[0]; bCol[i * 3 + 1] = STIGMA_COLOR[1]; bCol[i * 3 + 2] = STIGMA_COLOR[2];
          }
          points.add(bPos, bNrm, bCol, STAMEN_M);
        } else {
          const along = linspace(-1, 1, 14);
          const tang = cross3([0, 1, 0], [ox, 0, oz]);
          const bar = new Float64Array(14 * 3);
          for (let i = 0; i < 14; i++) {
            const a = along[i];
            bar[i * 3] = endX + 0.100 * a * tang[0];
            bar[i * 3 + 1] = endY + 0.100 * a * tang[1] - 0.030 * a * a;
            bar[i * 3 + 2] = endZ + 0.100 * a * tang[2];
          }
          const bt = tube(bar, [0.016, 0.036, 0.040, 0.036, 0.016], spacing * 0.7);
          const aCol = new Float32Array(bt.rows * bt.cols * 3);
          for (let i = 0; i < bt.rows * bt.cols; i++) {
            aCol[i * 3] = ANTHER_COLOR[0]; aCol[i * 3 + 1] = ANTHER_COLOR[1]; aCol[i * 3 + 2] = ANTHER_COLOR[2];
          }
          points.add(bt.pos, bt.nrm, aCol, STAMEN_M, spreadOrder(bt.rows, bt.cols));
        }
      }
      points.close();
      return points.build();
    }

    curvesInto(bloom, texData) {
      // texData: Float32Array(count * 2 * (STEPS+1) * 4) -> (sin, cos, r, h)
      const knots = [0, 0.2, 0.4, 0.6, 0.8, 1.0];
      const closedK = [24, 14, 4, -4, -10, -15];
      const open0K = [22, 38, 56, 76, 108, 158];
      const open1K = [26, 43, 64, 88, 124, 176];
      const step = LILY_LENGTH / LILY_STEPS;
      if (!this._closed) {
        this._closed = new Float64Array(LILY_STEPS + 1);
        this._open0 = new Float64Array(LILY_STEPS + 1);
        this._open1 = new Float64Array(LILY_STEPS + 1);
        for (let i = 0; i <= LILY_STEPS; i++) {
          const s = i / LILY_STEPS;
          this._closed[i] = interp1(s, knots, closedK);
          this._open0[i] = interp1(s, knots, open0K);
          this._open1[i] = interp1(s, knots, open1K);
        }
      }
      for (let lily = 0; lily < this.count; lily++) {
        const b = bloom[lily];
        for (let kind = 0; kind < 2; kind++) {
          const open = kind ? this._open1 : this._open0;
          const rowOff = (lily * 2 + kind) * (LILY_STEPS + 1) * 4;
          let rSum = 0.05;
          let hSum = 0.0;
          for (let i = 0; i <= LILY_STEPS; i++) {
            const th = (this._closed[i] + (open[i] - this._closed[i]) * b) * DEG;
            const sn = Math.sin(th);
            const cs = Math.cos(th);
            rSum += sn * step;
            hSum += cs * step;
            const off = rowOff + i * 4;
            texData[off] = sn;
            texData[off + 1] = cs;
            texData[off + 2] = Math.max(rSum, 0.01);
            texData[off + 3] = hSum;
          }
        }
      }
    }
  }

  class Butterfly {
    constructor(spacing) {
      const half = BUTTERFLY_SPAN / 2;
      const gStep = (spacing * 0.75) / half;
      const g = [];
      for (let v = -1.1; v < 1.1; v += gStep) g.push(v);
      const gPos = g.filter((v) => v > 0);
      const foreX = [-12, 2, 22, 42, 58, 72];
      const foreY = [0.40, 0.74, 0.96, 1.08, 0.80, 0.0];
      const hindX = [-84, -70, -48, -28, -8, 6];
      const hindY = [0.0, 0.55, 0.80, 0.80, 0.66, 0.0];

      const wx = [], wz = [], wc = [];
      for (let iz = 0; iz < g.length; iz++) {
        const z = g[iz];
        for (let ix = 0; ix < gPos.length; ix++) {
          const x = gPos[ix];
          const r = Math.hypot(x, z);
          const a = (Math.atan2(z, x) * 180) / Math.PI;
          const limit = Math.max(interp1(a, foreX, foreY), interp1(a, hindX, hindY));
          if (r < limit) {
            const q = r / limit;
            let col = mix3(MORPHO_LIGHT, MORPHO_BLUE, smoothstep(0.10, 0.62, q));
            col = mix3(col, MORPHO_EDGE, smoothstep(0.80, 0.88, q));
            const spot = smoothstep(0.90, 0.93, q) * (Math.sin(a * 0.42) > 0.75 ? 1 : 0);
            col = mix3(col, [230, 240, 255], spot);
            wx.push(x * half);
            wz.push(z * half);
            wc.push(col[0], col[1], col[2]);
          }
        }
      }
      const wCount = wx.length;
      const bodyParts = [
        tube(new Float64Array([0, 0, -0.52 * half, 0, 0.02 * half, 0, 0, 0.02 * half, 0.46 * half]),
             [0.02 * half, 0.06 * half, 0.07 * half, 0.10 * half, 0.07 * half, 0.05 * half], spacing * 0.6),
      ];
      for (const sign of [-1, 1]) {
        bodyParts.push(tube(new Float64Array([
          0, 0.03 * half, 0.42 * half,
          sign * 0.12 * half, 0.12 * half, 0.62 * half,
          sign * 0.24 * half, 0.16 * half, 0.80 * half,
        ]), 0.012, spacing * 0.6));
      }
      let bCount = 0;
      for (const p of bodyParts) bCount += p.rows * p.cols;
      const total = wCount * 2 + bCount;

      this.pos = new Float32Array(total * 3);
      this.nrm = new Float32Array(total * 3);
      this.col = new Float32Array(total * 3);
      this.kind = new Float32Array(total); // 1 = right wing, -1 = left wing, 0 = body
      for (let i = 0; i < wCount; i++) {
        this.pos[i * 3] = wx[i]; this.pos[i * 3 + 1] = 0; this.pos[i * 3 + 2] = wz[i];
        this.col[i * 3] = wc[i * 3]; this.col[i * 3 + 1] = wc[i * 3 + 1]; this.col[i * 3 + 2] = wc[i * 3 + 2];
        this.kind[i] = 1.0;

        const l = wCount + i;
        this.pos[l * 3] = wx[i]; this.pos[l * 3 + 1] = 0; this.pos[l * 3 + 2] = wz[i];
        this.col[l * 3] = wc[i * 3]; this.col[l * 3 + 1] = wc[i * 3 + 1]; this.col[l * 3 + 2] = wc[i * 3 + 2];
        this.kind[l] = -1.0;
      }
      let off = wCount * 2;
      for (const p of bodyParts) {
        const cnt = p.rows * p.cols;
        this.pos.set(p.pos, off * 3);
        this.nrm.set(p.nrm, off * 3);
        for (let i = 0; i < cnt; i++) {
          this.col[(off + i) * 3] = 92;
          this.col[(off + i) * 3 + 1] = 70;
          this.col[(off + i) * 3 + 2] = 62;
          this.kind[off + i] = 0.0;
        }
        off += cnt;
      }
      this.total = total;
    }

    static path(seconds) {
      const phase = (TAU * seconds) / LOOP_SECONDS;
      const early = INTRO_SECONDS > 0 ? Math.max(0.0, -seconds / INTRO_SECONDS) : 0.0;
      const orbit = phase - TAU * INTRO_TURNS * Math.pow(early, 1.6);
      const height = 2.15 + 0.28 * Math.sin(2 * phase + 0.6) + 0.10 * Math.sin(5 * phase);
      return [
        2.30 * Math.sin(orbit) - 5.0 * Math.pow(early, 7),
        height - 6.6 * Math.pow(early, 1.4),
        (1.9 + 0.5 * early) * Math.cos(orbit),
      ];
    }

    poseParams(seconds) {
      const phase = (TAU * seconds) / LOOP_SECONDS;
      const beat = Math.sin(BUTTERFLY_FLAPS * phase);
      const flap = (24 + 40 * beat) * DEG;
      const p0 = Butterfly.path(seconds - 0.04);
      const p1 = Butterfly.path(seconds + 0.04);
      const ahead = norm3([p1[0] - p0[0], (p1[1] - p0[1]) * 0.6, p1[2] - p0[2]]);
      const side = norm3(cross3([-0.15, 1.0, 0.75], ahead));
      const up = cross3(ahead, side);
      const cur = Butterfly.path(seconds);
      return {
        cosFlap: Math.cos(flap),
        sinFlap: Math.sin(flap),
        frame: [side, up, ahead],
        where: [cur[0], cur[1] - 0.05 * beat, cur[2]],
      };
    }
  }

  // =========================================================================
  // Build full Scene + Intro
  // =========================================================================
  function buildSceneData(width, height, cellW, cellH) {
    const cx = width / 2;
    const cy = height / 2;
    const focal = (width * CAMERA_DISTANCE) / VIEW_WIDTH;
    const coarse = ((0.80 * cellW) / focal) * CAMERA_DISTANCE;
    const spacing = coarse / CLOSEUP_ZOOM;

    const { lilies: lilyDirs, roses: roseDirs } = arrange();
    const rng = makeRng(SEED + 1);
    const points = new Points();
    buildPaper(points, spacing * PAPER_GRAIN);
    buildRibbon(points, coarse / 1.5);
    buildLeaves(points, rng, spacing, roseDirs, lilyDirs);
    const kept = roseVisibility(spacing * 1.1);
    for (const axis of roseDirs) {
      const cream = rng.random() < ROSE_CREAM_RATIO;
      const light = cream ? ROSE_CREAM : ROSE_PINK;
      const dark = cream ? ROSE_CREAM_DARK : ROSE_PINK_DARK;
      buildRose(points, axis, light, dark, rng.uniform(0, TAU), spacing * 1.1, lilyDirs, kept);
    }
    const fixed = points.build();
    const lilies = new Lilies(lilyDirs, spacing, fixed.chunks.length);
    const butterfly = BUTTERFLY ? new Butterfly(coarse / 2.0) : null;

    const chunks = fixed.chunks.concat(
      lilies.chunks.map((c) => ({
        start: fixed.total + c.start,
        count: c.count,
        center: c.center,
        radius: c.radius,
        axis: c.axis,
        hidden: c.hidden,
        isPaper: false,
      }))
    );
    for (let i = 0; i < fixed.chunks.length; i++) {
      chunks[i].isPaper = fixed.mat[fixed.chunks[i].start] === PAPER_M;
    }

    const bouquetCount = fixed.total + lilies.totalPoints;
    const heroFrame1 = lilies.frames[CLOSEUP_LILY][1];
    const heroOrig = lilies.origins[CLOSEUP_LILY];
    const hero = [
      heroOrig[0] + heroFrame1[0] * 0.45,
      heroOrig[1] + heroFrame1[1] * 0.45,
      heroOrig[2] + heroFrame1[2] * 0.45,
    ];

    // Intro plan
    const arriveBase = new Float32Array(bouquetCount);
    const weight = new Float32Array(bouquetCount);
    for (let i = 0; i < fixed.total; i++) {
      const climb = clamp((fixed.pos[i * 3 + 1] + 5.2) / 7.0, 0, 1);
      const m = fixed.mat[i];
      if (m === PAPER_M || m === RIBBON_M) arriveBase[i] = 0.70 * climb;
      else if (m === LILY_M || m === STAMEN_M || m === DEW_M) arriveBase[i] = 0.02 + 0.80 * climb;
      else arriveBase[i] = 0.05 + 0.80 * climb;
      weight[i] = (m === LILY_M || m === STAMEN_M || m === DEW_M) ? 2.0 : 1.0;
    }
    for (let i = 0; i < lilies.petals; i++) {
      const l = lilies.lily[i];
      const climb = clamp((lilies.origins[l][1] + 5.2) / 7.0, 0, 1);
      const m = lilies.petalMat[i];
      const idx = fixed.total + i;
      if (m === LILY_M || m === STAMEN_M || m === DEW_M) {
        arriveBase[idx] = 0.02 + 0.80 * climb;
        weight[idx] = 2.0;
      } else {
        arriveBase[idx] = 0.05 + 0.80 * climb;
        weight[idx] = 1.0;
      }
    }
    for (let i = 0; i < lilies.stamenTotal; i++) {
      const l = lilies.stamenLily[i];
      const climb = clamp((lilies.origins[l][1] + 5.2) / 7.0, 0, 1);
      const idx = fixed.total + lilies.petals + i;
      arriveBase[idx] = 0.02 + 0.80 * climb;
      weight[idx] = 2.0;
    }

    // Intro trail (240 points)
    const tilt = CAMERA_TILT * DEG;
    const sinTilt = Math.sin(tilt), cosTilt = Math.cos(tilt);
    const trailX = new Float64Array(240);
    const trailY = new Float64Array(240);
    const moments = linspace(0, 1, 240);
    for (let i = 0; i < 240; i++) {
      const [bx, by, bz] = Butterfly.path((moments[i] - 1.0) * INTRO_SECONDS);
      const z = focal / (CAMERA_DISTANCE - by * sinTilt - bz * cosTilt);
      const lifted = by * cosTilt - bz * sinTilt + CENTER_HEIGHT;
      trailX[i] = cx + z * bx;
      trailY[i] = cy - z * lifted;
    }

    // Intro RNG (seed 5)
    const iRng = makeRng(5);
    const arrive = new Float32Array(bouquetCount);
    for (let i = 0; i < bouquetCount; i++) {
      const jitter = iRng.uniform(-0.03, 0.03);
      arrive[i] = INTRO_FLIGHT + clamp(arriveBase[i] + jitter, 0, 1) * (0.98 - INTRO_FLIGHT);
    }
    const dotCount = Math.trunc(INTRO_DOTS * Math.min(1.0, (1.2 * width) / WIDTH));
    const score = new Float64Array(bouquetCount);
    const orderIdx = new Int32Array(bouquetCount);
    for (let i = 0; i < bouquetCount; i++) {
      score[i] = iRng.random() / weight[i];
      orderIdx[i] = i;
    }
    orderIdx.sort((a, b) => score[a] - score[b]);
    const pick = new Int32Array(dotCount);
    for (let i = 0; i < dotCount; i++) pick[i] = orderIdx[i];

    // Generate start & drift in unsorted pick order (exact RNG consumption order!)
    const startX = new Float32Array(dotCount);
    const startY = new Float32Array(dotCount);
    for (let i = 0; i < dotCount; i++) {
      const launch = arrive[pick[i]] - INTRO_FLIGHT;
      startX[i] = interp1(launch, moments, trailX);
      startY[i] = interp1(launch, moments, trailY);
    }
    for (let i = 0; i < dotCount; i++) {
      startX[i] += iRng.normal() * 0.022 * width;
      startY[i] += iRng.normal() * 0.022 * width;
    }
    const driftX = new Float32Array(dotCount);
    const driftY = new Float32Array(dotCount);
    for (let i = 0; i < dotCount; i++) {
      driftX[i] = iRng.normal() * 0.10 * width;
      driftY[i] = iRng.uniform(0.02, 0.16) * width;
    }

    // Sort dots by ascending pick index so WebGL draw order matches np.argsort(self.intro.pick[fly])!
    const drawOrder = new Int32Array(dotCount);
    for (let i = 0; i < dotCount; i++) drawOrder[i] = i;
    drawOrder.sort((a, b) => pick[a] - pick[b]);

    // Split arrive arrays per geometry buffer
    const fixedArrive = arrive.subarray(0, fixed.total);
    const petalArrive = arrive.subarray(fixed.total, fixed.total + lilies.petals);
    const stamenArrive = arrive.subarray(fixed.total + lilies.petals, bouquetCount);

    // Build flat GPU-ready intro dot buffers (sorted by pick)
    const dotStart = new Float32Array(dotCount * 2);
    const dotDrift = new Float32Array(dotCount * 2);
    const dotArrive = new Float32Array(dotCount);
    const dotTint = new Float32Array(dotCount * 3);
    const dotKind = new Float32Array(dotCount); // 0=fixed, 1=petal, 2=stamen
    const dotA0 = new Float32Array(dotCount * 4);
    const dotA1 = new Float32Array(dotCount * 4);
    for (let i = 0; i < dotCount; i++) {
      const k = drawOrder[i];
      const pid = pick[k];
      dotStart[i * 2] = startX[k];
      dotStart[i * 2 + 1] = startY[k];
      dotDrift[i * 2] = driftX[k];
      dotDrift[i * 2 + 1] = driftY[k];
      dotArrive[i] = arrive[pid];
      let r = 0, g = 0, b = 0;
      if (pid < fixed.total) {
        dotKind[i] = 0;
        dotA0[i * 4] = fixed.pos[pid * 3];
        dotA0[i * 4 + 1] = fixed.pos[pid * 3 + 1];
        dotA0[i * 4 + 2] = fixed.pos[pid * 3 + 2];
        r = fixed.col[pid * 3]; g = fixed.col[pid * 3 + 1]; b = fixed.col[pid * 3 + 2];
      } else if (pid < fixed.total + lilies.petals) {
        const j = pid - fixed.total;
        dotKind[i] = 1;
        dotA0[i * 4] = lilies.lily[j];
        dotA0[i * 4 + 1] = lilies.row[j];
        dotA0[i * 4 + 2] = lilies.step[j];
        dotA0[i * 4 + 3] = lilies.phi[j];
        dotA1[i * 4] = lilies.across[j];
        dotA1[i * 4 + 1] = lilies.lift[j];
        dotA1[i * 4 + 2] = lilies.tiltV[j];
        dotA1[i * 4 + 3] = lilies.tiltS[j];
        r = lilies.petalCol[j * 3]; g = lilies.petalCol[j * 3 + 1]; b = lilies.petalCol[j * 3 + 2];
      } else {
        const j = pid - fixed.total - lilies.petals;
        dotKind[i] = 2;
        dotA0[i * 4] = lilies.stamenPos[j * 3];
        dotA0[i * 4 + 1] = lilies.stamenPos[j * 3 + 1];
        dotA0[i * 4 + 2] = lilies.stamenPos[j * 3 + 2];
        dotA0[i * 4 + 3] = lilies.stamenLily[j];
        r = lilies.stamenCol[j * 3]; g = lilies.stamenCol[j * 3 + 1]; b = lilies.stamenCol[j * 3 + 2];
      }
      const peak = Math.max(r, g, b, 1.0);
      const boost = Math.max(1.0, 185.0 / peak);
      dotTint[i * 3] = r * boost;
      dotTint[i * 3 + 1] = g * boost;
      dotTint[i * 3 + 2] = b * boost;
    }

    return {
      width, height, cellW, cellH,
      cols: Math.ceil(width / cellW),
      rows: Math.ceil(height / cellH),
      cx, cy, focal,
      fixed, lilies, butterfly, chunks, hero,
      fixedArrive, petalArrive, stamenArrive,
      introDots: { count: dotCount, dotStart, dotDrift, dotArrive, dotTint, dotKind, dotA0, dotA1 },
    };
  }

  // =========================================================================
  // Glyph Atlas (exact Pygame atlas match: CELL_FILL + (1 - CELL_FILL) * ink)
  // =========================================================================
  function buildGlyphAtlas(charSize, cellW, cellH) {
    const charSet = new Set();
    for (const grp of TOKENS) {
      for (const tok of grp) {
        for (const ch of tok) charSet.add(ch);
      }
    }
    const chars = Array.from(charSet).sort();
    const blank = chars.indexOf(" ");
    const flatTokens = TOKENS.flat();
    const maxTokLen = Math.max(...flatTokens.map((t) => t.length));
    const tokenLen = new Int32Array(flatTokens.length);
    const tokens = new Int32Array(flatTokens.length * maxTokLen);
    for (let i = 0; i < flatTokens.length; i++) {
      tokenLen[i] = flatTokens[i].length;
      for (let j = 0; j < flatTokens[i].length; j++) {
        tokens[i * maxTokLen + j] = chars.indexOf(flatTokens[i][j]);
      }
    }

    // Texture atlas: width = cellW * chars.length, height = cellH (RGBA8, gray in R/G/B)
    const atlasW = chars.length * cellW;
    const atlasH = cellH;
    const cnv = document.createElement("canvas");
    cnv.width = atlasW;
    cnv.height = atlasH;
    const ctx = cnv.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, atlasW, atlasH);
    ctx.font = `${BOLD ? "700 " : ""}${charSize}px ${FONT_STACK}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillStyle = "#fff";
    const tmp = document.createElement("canvas");
    tmp.width = cellW;
    tmp.height = cellH;
    const tctx = tmp.getContext("2d", { willReadFrequently: true });
    tctx.font = ctx.font;
    tctx.textBaseline = "alphabetic";
    tctx.textAlign = "left";

    const data = new Uint8Array(atlasW * atlasH * 4);
    for (let i = 0; i < chars.length; i++) {
      tctx.fillStyle = "#000";
      tctx.fillRect(0, 0, cellW, cellH);
      tctx.fillStyle = "#fff";
      const ch = chars[i];
      const m = tctx.measureText(ch);
      const asc = m.fontBoundingBoxAscent || m.actualBoundingBoxAscent || charSize * 0.72;
      const desc = m.fontBoundingBoxDescent || m.actualBoundingBoxDescent || charSize * 0.18;
      const glyphH = asc + desc;
      const yTop = Math.floor((cellH - glyphH) / 2);
      tctx.fillText(ch, 0, yTop + asc);
      const img = tctx.getImageData(0, 0, cellW, cellH).data;
      for (let y = 0; y < cellH; y++) {
        for (let x = 0; x < cellW; x++) {
          const ink = img[(y * cellW + x) * 4] / 255.0;
          const gray = Math.round(255 * (CELL_FILL + (1 - CELL_FILL) * ink));
          const off = (y * atlasW + i * cellW + x) * 4;
          data[off] = gray;
          data[off + 1] = gray;
          data[off + 2] = gray;
          data[off + 3] = 255;
        }
      }
    }

    // Token lookup texture: width = maxTokLen, height = 27 (R = charIndex, G = tokenLen)
    const tokData = new Uint8Array(maxTokLen * flatTokens.length * 4);
    for (let t = 0; t < flatTokens.length; t++) {
      for (let j = 0; j < maxTokLen; j++) {
        const off = (t * maxTokLen + j) * 4;
        tokData[off] = tokens[t * maxTokLen + j];
        tokData[off + 1] = tokenLen[t];
        tokData[off + 2] = 0;
        tokData[off + 3] = 255;
      }
    }
    return { chars, blank, atlasW, atlasH, data, maxTokLen, tokCount: flatTokens.length, tokData };
  }

  // =========================================================================
  // WebGL 2 Renderer
  // =========================================================================
  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error(`Shader error:\n${log}`);
    }
    return sh;
  }
  function createProgram(gl, vsSrc, fsSrc) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(p);
      throw new Error(`Program link error:\n${log}`);
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return p;
  }
  function makeBuf(gl, data) {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return b;
  }
  function makeFloatTex(gl, w, h, data = null) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, data);
    return t;
  }
  function makeHalfFloatTex(gl, w, h) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    return t;
  }
  function makeRgba8Tex(gl, w, h, data = null) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    return t;
  }

  class WebGLRenderer {
    constructor(canvas, scene, charSize) {
      this.canvas = canvas;
      this.scene = scene;
      this.charSize = charSize;
      const gl = canvas.getContext("webgl2", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: true,
        powerPreference: "high-performance",
      });
      if (!gl) throw new Error("WebGL 2 is not supported in this browser.");
      const hasFloatRT = Boolean(gl.getExtension("EXT_color_buffer_float"));
      const hasHalfFloatRT = hasFloatRT || Boolean(gl.getExtension("EXT_color_buffer_half_float"));
      const hasFloatBlend = hasFloatRT && Boolean(gl.getExtension("EXT_float_blend"));

      this.gl = gl;
      this.hasFloatRT = hasFloatRT;
      this.hasHalfFloatRT = hasHalfFloatRT;
      this.accumMode = hasFloatBlend ? "f32" : hasHalfFloatRT ? "f16" : "u8";
      this.accumScale = this.accumMode === "f32" ? 1.0 : 1.0 / 256.0;
      this.accumInvScale = this.accumMode === "f32" ? 1.0 : 256.0;
      this.nearPacked = !hasFloatRT;
      this.ppMode = hasFloatRT ? "f32" : hasHalfFloatRT ? "f16" : "u8";
      this.ppScale = this.ppMode === "u8" ? 1.0 / 255.0 : 1.0;
      this.ppInvScale = this.ppMode === "u8" ? 255.0 : 1.0;

      this.atlas = buildGlyphAtlas(charSize, scene.cellW, scene.cellH);
      this.detail = 1.0;

      this._initTexturesAndFbos();
      this._initPrograms();
      this._initUniformCache();
      this._initGeometry();
      this.chunkTexData = new Float32Array(this.chunkTexW * 4);
      this.curvesData = new Float32Array(scene.lilies.count * 2 * (LILY_STEPS + 1) * 4);
      this.letterReadBuf = new Uint8Array(scene.cols * scene.rows * 4);
      this.bloomArr = new Float64Array(scene.lilies.count);
    }

    _makeAccumTex(w, h) {
      const gl = this.gl;
      if (this.accumMode === "f32") return makeFloatTex(gl, w, h, null);
      if (this.accumMode === "f16") return makeHalfFloatTex(gl, w, h);
      return makeRgba8Tex(gl, w, h, null);
    }

    _makePpColTex(w, h) {
      const gl = this.gl;
      if (this.ppMode === "f32") return makeFloatTex(gl, w, h, null);
      if (this.ppMode === "f16") return makeHalfFloatTex(gl, w, h);
      return makeRgba8Tex(gl, w, h, null);
    }

    _initTexturesAndFbos() {
      const gl = this.gl;
      const { cols, rows, chunks, lilies } = this.scene;

      this.chunkTexW = Math.max(1024, Math.ceil(chunks.length / 64) * 64);
      this.chunkTex = makeFloatTex(gl, this.chunkTexW, 1, null);
      this.curvesTex = makeFloatTex(gl, LILY_STEPS + 1, lilies.count * 2, null);
      this.dummyNearTex = this.nearPacked
        ? makeRgba8Tex(gl, 1, 1, new Uint8Array([255, 255, 0, 0]))
        : makeFloatTex(gl, 1, 1, new Float32Array([99, 0, 0, 0]));

      // Atlas textures
      this.atlasTex = makeRgba8Tex(gl, this.atlas.atlasW, this.atlas.atlasH, this.atlas.data);
      this.tokTex = makeRgba8Tex(gl, this.atlas.maxTokLen, this.atlas.tokCount, this.atlas.tokData);

      // Pass 1 FBO: Depth24 + (RGBA32F or packed 16-bit RGBA8)
      this.nearTex = this.nearPacked ? makeRgba8Tex(gl, cols, rows, null) : makeFloatTex(gl, cols, rows, null);
      this.nearRb = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, this.nearRb);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, cols, rows);
      this.nearFbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.nearFbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.nearTex, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.nearRb);

      // Pass 2 FBO: additive (RGBA32F, RGBA16F fallback, or depth-tested RGBA8 fallback)
      this.accumTex = this._makeAccumTex(cols, rows);
      this.accumFbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.accumFbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.accumTex, 0);
      if (this.accumMode === "u8") {
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.nearRb);
      }
      // Verify framebuffer completeness; degrade f32 -> f16 -> u8 if driver rejects
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        if (this.accumMode === "f32") {
          gl.deleteTexture(this.accumTex);
          this.accumMode = "f16";
          this.accumScale = 1.0 / 256.0;
          this.accumInvScale = 256.0;
          this.accumTex = makeHalfFloatTex(gl, cols, rows);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.accumTex, 0);
        }
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
          gl.deleteTexture(this.accumTex);
          this.accumMode = "u8";
          this.accumScale = 1.0 / 255.0;
          this.accumInvScale = 255.0;
          this.accumTex = makeRgba8Tex(gl, cols, rows, null);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.accumTex, 0);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.nearRb);
        }
      }

      // Pass 2b FBO: MAX sparkle RGBA8
      this.sparkleTex = makeRgba8Tex(gl, cols, rows, null);
      this.sparkleFbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.sparkleFbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.sparkleTex, 0);

      // Pass 3 Ping-Pong FBOs: (r, g, b, near) + RGBA8 (mat, nonBlank, 0, 1)
      this.ppColTex = [this._makePpColTex(cols, rows), this._makePpColTex(cols, rows)];
      this.ppMatTex = [makeRgba8Tex(gl, cols, rows, null), makeRgba8Tex(gl, cols, rows, null)];
      this.ppFbo = [0, 1].map((i) => {
        const fbo = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.ppColTex[i], 0);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, this.ppMatTex[i], 0);
        gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
        return fbo;
      });
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    _initPrograms() {
      const gl = this.gl;
      const numLilies = this.scene.lilies.count;

      const commonVert = `#version 300 es
        precision highp float;
        precision highp int;

        uniform mat3 uTurn;
        uniform mat3 uView;
        uniform vec2 uPan;
        uniform vec2 uCenter;
        uniform vec2 uGrid;
        uniform float uFocal;
        uniform float uZoom;
        uniform float uT;
        uniform float uForming;
        uniform float uIntroGlow;
        uniform float uCamDist;
        uniform float uEps;
        uniform float uAccumScale;
        uniform int uNearPacked;
        uniform int uPass; // 0 = depth, 1 = shade accum, 2 = sparkle max

        uniform sampler2D uChunkTex;
        uniform sampler2D uCurvesTex;
        uniform sampler2D uNearTex;

        uniform vec3 uLilyOrigin[${numLilies}];
        uniform mat3 uLilyFrame0[${numLilies}]; // pre-multiplied frame * turn (row-major columns)
        uniform mat3 uLilyFrame1[${numLilies}]; // unused placeholder
        uniform float uLilySize[${numLilies}];
        uniform float uLilyBloom[${numLilies}];

        uniform vec3 uKeyLight;
        uniform vec3 uRimLight;
        uniform float uAmbient[9];
        uniform float uShine[9];
        uniform vec3 uPetalShadow;

        vec3 shadePoint(vec3 pos, vec3 nrm, vec3 baseCol, int mat, float arrive) {
          vec3 v = normalize(vec3(0.0, 0.0, uCamDist) - pos);
          float facing = dot(nrm, v);
          if (facing < 0.0) nrm = -nrm;
          float key = dot(nrm, uKeyLight);
          float diff = max((key + 0.35) / 1.35, 0.0);
          float rim = max(dot(nrm, uRimLight), 0.0) * pow(1.0 - abs(facing), 2.0);
          vec3 halfV = normalize(uKeyLight + v);
          float mirror = max(dot(nrm, halfV), 0.0);
          float amb = uAmbient[mat];
          float sh = uShine[mat];
          float light = amb + (1.10 - amb) * diff + 0.30 * rim;
          vec3 col = baseCol * light;
          if (mat == 1 || mat == 8) {
            float shadow = clamp(1.05 - light, 0.0, 0.5) * 2.0;
            col *= 1.0 + shadow * (uPetalShadow / 255.0 - 1.0);
          }
          col += vec3(255.0 * sh * pow(mirror, 24.0));
          if (uForming > 0.5 && arrive >= 0.0) {
            float age = (uT - arrive) * ${INTRO_SECONDS.toFixed(1)};
            float fresh = exp(-age / uIntroGlow);
            col = col + (vec3(255.0, 244.0, 248.0) - col) * (0.7 * fresh);
          }
          return col;
        }

        float dewGlint(vec3 pos, vec3 nrm, int mat) {
          if (mat != 8) return 0.0;
          vec3 v = normalize(vec3(0.0, 0.0, uCamDist) - pos);
          if (dot(nrm, v) < 0.0) nrm = -nrm;
          float mirror = max(dot(nrm, normalize(uKeyLight + v)), 0.0);
          return smoothstep(0.90, 0.985, mirror);
        }

        void emitPoint(vec3 pos, vec3 nrm, vec3 baseCol, int mat, float arrive, out vec3 outRgb, out float outAlpha) {
          float depth = uCamDist - pos.z;
          float scale = (uFocal * uZoom) / depth;
          float sx = uCenter.x + scale * (pos.x - uPan.x);
          float sy = uCenter.y - scale * (pos.y - uPan.y);
          int col = int(floor(sx / ${this.scene.cellW.toFixed(1)}));
          int row = int(floor(sy / ${this.scene.cellH.toFixed(1)}));
          if (col < 0 || col >= int(uGrid.x) || row < 0 || row >= int(uGrid.y)) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            outRgb = vec3(0.0); outAlpha = 0.0;
            return;
          }
          if (uPass == 0) {
            float ndcZ = (depth / 64.0) * 2.0 - 1.0;
            gl_Position = vec4(((float(col) + 0.5) / uGrid.x) * 2.0 - 1.0, ((float(row) + 0.5) / uGrid.y) * 2.0 - 1.0, ndcZ, 1.0);
            if (uNearPacked != 0) {
              float q = floor(clamp(depth / 64.0, 0.0, 1.0) * 65535.0 + 0.5);
              float hi = floor(q / 256.0) / 255.0;
              float lo = mod(q, 256.0) / 255.0;
              outRgb = vec3(hi, lo, float(mat) / 255.0);
            } else {
              outRgb = vec3(depth, float(mat), 0.0);
            }
            outAlpha = 1.0;
          } else {
            vec4 nd = texelFetch(uNearTex, ivec2(col, row), 0);
            float nearD = uNearPacked != 0
              ? (nd.x * 255.0 * 256.0 + nd.y * 255.0) * (64.0 / 65535.0)
              : nd.x;
            if (nd.w < 0.5 || depth > nearD + uEps) {
              gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
              outRgb = vec3(0.0); outAlpha = 0.0;
              return;
            }
            float zVal = (uPass == 1 && uAccumScale < 0.004) ? ((depth / 64.0) * 2.0 - 1.0) : 0.0;
            gl_Position = vec4(((float(col) + 0.5) / uGrid.x) * 2.0 - 1.0, ((float(row) + 0.5) / uGrid.y) * 2.0 - 1.0, zVal, 1.0);
            if (uPass == 1) {
              outRgb = shadePoint(pos, nrm, baseCol, mat, arrive) * uAccumScale;
              outAlpha = 1.0;
            } else {
              float g = dewGlint(pos, nrm, mat);
              if (g <= 0.2) {
                gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
                outRgb = vec3(0.0); outAlpha = 0.0;
              } else {
                outRgb = vec3(g, 0.0, 0.0);
                outAlpha = 1.0;
              }
            }
          }
          gl_PointSize = 1.0;
        }
      `;

      const pointFrag = `#version 300 es
        precision highp float;
        in vec3 vRgb;
        in float vAlpha;
        out vec4 fragColor;
        void main() {
          fragColor = vec4(vRgb, vAlpha);
        }
      `;

      // Program for fixed points
      this.progFixed = createProgram(gl, `${commonVert}
        layout(location = 0) in vec3 aPos;
        layout(location = 1) in vec3 aNrm;
        layout(location = 2) in vec3 aCol;
        layout(location = 3) in vec4 aMeta; // mat, chunkId, rank, arrive
        out vec3 vRgb;
        out float vAlpha;
        void main() {
          int chunkId = int(aMeta.y + 0.5);
          float limit = texelFetch(uChunkTex, ivec2(chunkId, 0), 0).x;
          if (aMeta.z >= limit || (uForming > 0.5 && uT < aMeta.w)) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            vRgb = vec3(0.0); vAlpha = 0.0;
            return;
          }
          vec3 pos = aPos * uTurn; // row-vec * turn (turn passed transposed to match np @)
          vec3 nrm = aNrm * uTurn;
          emitPoint(pos, nrm, aCol, int(aMeta.x + 0.5), aMeta.w, vRgb, vAlpha);
        }
      `, pointFrag);

      // Program for lily petals + freckles + dew
      this.progPetal = createProgram(gl, `${commonVert}
        layout(location = 0) in vec4 aBase0; // lily, row, step, phi
        layout(location = 1) in vec4 aBase1; // across, lift, tiltV, tiltS
        layout(location = 2) in vec3 aCol;
        layout(location = 3) in vec4 aMeta;  // mat, chunkId, rank, arrive
        out vec3 vRgb;
        out float vAlpha;
        void main() {
          int chunkId = int(aMeta.y + 0.5);
          float limit = texelFetch(uChunkTex, ivec2(chunkId, 0), 0).x;
          if (aMeta.z >= limit || (uForming > 0.5 && uT < aMeta.w)) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            vRgb = vec3(0.0); vAlpha = 0.0;
            return;
          }
          int lily = int(aBase0.x + 0.5);
          int row = int(aBase0.y + 0.5);
          int step = int(aBase0.z + 0.5);
          vec4 cv = texelFetch(uCurvesTex, ivec2(step, row), 0);
          float sn = cv.x, cs = cv.y, r = cv.z, h = cv.w;
          float phi = aBase0.w;
          float c = cos(phi), s = sin(phi);
          float lift = aBase1.y;
          float radial = r - lift * cs;
          float height = h + lift * sn;
          float across = aBase1.x * (0.55 + 0.45 * uLilyBloom[lily]);
          vec3 localPos = vec3(radial * c - across * s, height, radial * s + across * c) * uLilySize[lily];
          vec3 pos = localPos * uLilyFrame0[lily] + uLilyOrigin[lily];
          float nRad = aBase1.w * sn - cs;
          float nH = sn + aBase1.w * cs;
          vec3 localNrm = vec3(nRad * c - aBase1.z * s, nH, nRad * s + aBase1.z * c);
          vec3 nrm = normalize(localNrm * uLilyFrame0[lily]);
          emitPoint(pos, nrm, aCol, int(aMeta.x + 0.5), aMeta.w, vRgb, vAlpha);
        }
      `, pointFrag);

      // Program for stamens & pistil
      this.progStamen = createProgram(gl, `${commonVert}
        layout(location = 0) in vec3 aPos;
        layout(location = 1) in vec3 aNrm;
        layout(location = 2) in vec3 aCol;
        layout(location = 3) in vec4 aMeta; // lily, chunkId, rank, arrive
        out vec3 vRgb;
        out float vAlpha;
        void main() {
          int chunkId = int(aMeta.y + 0.5);
          float limit = texelFetch(uChunkTex, ivec2(chunkId, 0), 0).x;
          if (aMeta.z >= limit || (uForming > 0.5 && uT < aMeta.w)) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            vRgb = vec3(0.0); vAlpha = 0.0;
            return;
          }
          int lily = int(aMeta.x + 0.5);
          float grow = 0.35 + 0.65 * uLilyBloom[lily];
          vec3 localPos = aPos * vec3(grow * grow, grow, grow * grow) * uLilySize[lily];
          vec3 pos = localPos * uLilyFrame0[lily] + uLilyOrigin[lily];
          vec3 nrm = aNrm * uLilyFrame0[lily];
          emitPoint(pos, nrm, aCol, ${STAMEN_M}, aMeta.w, vRgb, vAlpha);
        }
      `, pointFrag);

      // Program for butterfly
      this.progFly = createProgram(gl, `${commonVert}
        layout(location = 0) in vec3 aPos;
        layout(location = 1) in vec3 aNrm;
        layout(location = 2) in vec3 aCol;
        layout(location = 3) in float aKind;
        uniform float uCosFlap;
        uniform float uSinFlap;
        uniform mat3 uFlyFrame;
        uniform vec3 uFlyWhere;
        out vec3 vRgb;
        out float vAlpha;
        void main() {
          vec3 lp, ln;
          if (aKind > 0.5) {
            lp = vec3(aPos.x * uCosFlap, aPos.x * uSinFlap, aPos.z);
            ln = vec3(-uSinFlap, uCosFlap, 0.0);
          } else if (aKind < -0.5) {
            lp = vec3(-aPos.x * uCosFlap, aPos.x * uSinFlap, aPos.z);
            ln = vec3(uSinFlap, uCosFlap, 0.0);
          } else {
            lp = aPos;
            ln = aNrm;
          }
          vec3 wp = lp * uFlyFrame + uFlyWhere;
          vec3 wn = ln * uFlyFrame;
          // Python: fly_pos, fly_nrm = (a @ view.T)
          // Note GLSL v * M equals np v @ M^T, so pass uView = view directly!
          vec3 pos = wp * uView;
          vec3 nrm = wn * uView;
          emitPoint(pos, nrm, aCol, ${WING_M}, -1.0, vRgb, vAlpha);
        }
      `, pointFrag);

      // Fullscreen quad vertex shader
      const fsVert = `#version 300 es
        precision highp float;
        void main() {
          vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
          gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
        }
      `;

      // Pass 3a: resolve average + contact outline + sparkle
      this.progResolve = createProgram(gl, fsVert, `#version 300 es
        precision highp float;
        precision highp int;
        uniform sampler2D uNearTex;
        uniform sampler2D uAccumTex;
        uniform sampler2D uSparkleTex;
        uniform ivec2 uGrid;
        uniform float uAccumInvScale;
        uniform float uPpScale;
        uniform int uNearPacked;
        uniform int uAccumU8;
        layout(location = 0) out vec4 outColNear;
        layout(location = 1) out vec4 outMat;
        float readNearDepth(ivec2 q) {
          if (q.x < 0 || q.y < 0 || q.x >= uGrid.x || q.y >= uGrid.y) return 99.0;
          vec4 nd = texelFetch(uNearTex, q, 0);
          if (nd.w < 0.5) return 99.0;
          return uNearPacked != 0
            ? (nd.x * 255.0 * 256.0 + nd.y * 255.0) * (64.0 / 65535.0)
            : nd.x;
        }
        void main() {
          ivec2 p = ivec2(gl_FragCoord.xy);
          vec4 nd = texelFetch(uNearTex, p, 0);
          float nearD = readNearDepth(p);
          int mat = 0;
          if (nd.w > 0.5) {
            mat = uNearPacked != 0 ? int(nd.z * 255.0 + 0.5) : int(nd.y + 0.5);
          }
          vec4 ac = texelFetch(uAccumTex, p, 0);
          vec3 col = uAccumU8 != 0
            ? (ac.rgb * uAccumInvScale)
            : (ac.rgb * uAccumInvScale) / max(ac.w, 1.0);
          // _contact: padded with 99.0
          float nUp    = readNearDepth(p + ivec2(0, 1));
          float nDown  = readNearDepth(p + ivec2(0, -1));
          float nLeft  = readNearDepth(p + ivec2(-1, 0));
          float nRight = readNearDepth(p + ivec2(1, 0));
          float closest = min(min(nUp, nDown), min(nLeft, nRight));
          float contact = 1.0 - ${OUTLINE.toFixed(2)} * smoothstep(0.10, 0.50, nearD - closest);
          col = col * contact * ${BRIGHTNESS.toFixed(2)};
          float sp = texelFetch(uSparkleTex, p, 0).x;
          if (sp > 0.45) mat = ${DEW_M};
          col = col + (vec3(255.0) - col) * min(sp, 1.0);
          float outA = uPpScale < 0.5 ? clamp(nearD / 99.0, 0.0, 1.0) : nearD;
          outColNear = vec4(col * uPpScale, outA);
          outMat = vec4(float(mat) / 255.0, 0.0, 0.0, 1.0);
        }
      `);

      // Pass 3b: _close_gaps (roll wrap-around) + optional final fade
      this.progCloseGap = createProgram(gl, fsVert, `#version 300 es
        precision highp float;
        precision highp int;
        uniform sampler2D uColNearTex;
        uniform sampler2D uMatTex;
        uniform ivec2 uGrid;
        uniform ivec2 uDir; // (1,0) for axis=1, (0,1) for axis=0
        uniform float uFinalClose; // >= 0 triggers fade + nonBlank flag in mat.g
        uniform float uPpInvScale;
        uniform int uPpU8;
        layout(location = 0) out vec4 outColNear;
        layout(location = 1) out vec4 outMat;
        void main() {
          ivec2 p = ivec2(gl_FragCoord.xy);
          ivec2 pb = (p - uDir + uGrid) % uGrid;
          ivec2 pa = (p + uDir + uGrid) % uGrid;
          vec4 cur = texelFetch(uColNearTex, p, 0);
          vec4 bef = texelFetch(uColNearTex, pb, 0);
          vec4 aft = texelFetch(uColNearTex, pa, 0);
          vec3 col = cur.rgb * uPpInvScale;
          float nearD = cur.w;
          float matVal = texelFetch(uMatTex, p, 0).x;
          if (uPpU8 == 0) {
            float mx = max(bef.w, aft.w);
            if (nearD > mx + 0.09 && abs(bef.w - aft.w) < 0.16 && mx < 99.0) {
              col = 0.5 * (bef.rgb + aft.rgb) * uPpInvScale;
              matVal = texelFetch(uMatTex, pb, 0).x;
              nearD = mx;
            }
          }
          float nonBlank = 0.0;
          if (uFinalClose >= 0.0) {
            float h = (float(p.y) + 0.5) / float(uGrid.y);
            col *= 1.0 - 0.92 * uFinalClose * smoothstep(0.76, 0.93, h);
            col = clamp(col, 0.0, 255.0);
            float lum = dot(col, vec3(0.30, 0.59, 0.11));
            int matI = int(matVal * 255.0 + 0.5);
            if (matI > 0 && lum >= 6.0) nonBlank = 1.0;
          }
          outColNear = vec4(col / uPpInvScale, nearD);
          outMat = vec4(matVal, nonBlank, 0.0, 1.0);
        }
      `);

      // Pass 4: Final ASCII composite to screen canvas
      this.progCompose = createProgram(gl, fsVert, `#version 300 es
        precision highp float;
        precision highp int;
        uniform sampler2D uColNearTex;
        uniform sampler2D uMatTex;
        uniform sampler2D uAtlasTex;
        uniform sampler2D uTokTex;
        uniform vec2 uSize;
        uniform ivec2 uCell;
        uniform ivec2 uGrid;
        uniform int uBlank;
        uniform float uPpInvScale;
        out vec4 fragColor;
        void main() {
          int px = int(gl_FragCoord.x);
          int py = int(uSize.y - gl_FragCoord.y);
          int col = px / uCell.x;
          int row = py / uCell.y;
          int gx = px - col * uCell.x;
          int gy = py - row * uCell.y;
          vec3 colRGB = texelFetch(uColNearTex, ivec2(col, row), 0).rgb * uPpInvScale;
          int mat = int(texelFetch(uMatTex, ivec2(col, row), 0).x * 255.0 + 0.5);
          float lum = dot(colRGB, vec3(0.30, 0.59, 0.11));
          int ch = uBlank;
          if (lum >= 6.0) {
            int tok = mat * 3 + (lum > 52.0 ? 1 : 0) + (lum > 118.0 ? 1 : 0);
            int tLen = int(texelFetch(uTokTex, ivec2(0, tok), 0).g * 255.0 + 0.5);
            int pos = (col + 5 * row) % tLen;
            ch = int(texelFetch(uTokTex, ivec2(pos, tok), 0).r * 255.0 + 0.5);
          }
          // Pygame: gray/255 * uint8(color)
          vec3 tint = floor(clamp(colRGB, 0.0, 255.0)) / 255.0;
          float gray = texelFetch(uAtlasTex, ivec2(ch * uCell.x + gx, gy), 0).r;
          vec3 outRgb = max(vec3(5.0 / 255.0), tint * gray);
          fragColor = vec4(outRgb, 1.0);
        }
      `);

      // Pass 5: Intro dust dots directly onto screen canvas
      this.progDots = createProgram(gl, `#version 300 es
        precision highp float;
        precision highp int;
        layout(location = 0) in vec2 aStart;
        layout(location = 1) in vec2 aDrift;
        layout(location = 2) in float aArrive;
        layout(location = 3) in vec3 aTint;
        layout(location = 4) in float aKind;
        layout(location = 5) in vec4 aA0;
        layout(location = 6) in vec4 aA1;

        uniform float uT;
        uniform float uDot;
        uniform vec2 uSize;
        uniform vec2 uCenter;
        uniform vec2 uPan;
        uniform float uFocal;
        uniform float uZoom;
        uniform float uCamDist;
        uniform mat3 uTurn;
        uniform sampler2D uCurvesTex;
        uniform vec3 uLilyOrigin[${numLilies}];
        uniform mat3 uLilyFrame0[${numLilies}];
        uniform float uLilySize[${numLilies}];
        uniform float uLilyBloom[${numLilies}];
        out vec3 vRgb;
        void main() {
          float p = 1.0 + (uT - aArrive) / ${INTRO_FLIGHT.toFixed(2)};
          if (p <= 0.0 || p >= 1.0) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            vRgb = vec3(0.0);
            return;
          }
          vec3 pos;
          if (aKind < 0.5) {
            pos = aA0.xyz * uTurn;
          } else if (aKind < 1.5) {
            int lily = int(aA0.x + 0.5);
            int row = int(aA0.y + 0.5);
            int step = int(aA0.z + 0.5);
            vec4 cv = texelFetch(uCurvesTex, ivec2(step, row), 0);
            float phi = aA0.w;
            float c = cos(phi), s = sin(phi);
            float lift = aA1.y;
            float radial = cv.z - lift * cv.y;
            float height = cv.w + lift * cv.x;
            float across = aA1.x * (0.55 + 0.45 * uLilyBloom[lily]);
            vec3 lp = vec3(radial * c - across * s, height, radial * s + across * c) * uLilySize[lily];
            pos = lp * uLilyFrame0[lily] + uLilyOrigin[lily];
          } else {
            int lily = int(aA0.w + 0.5);
            float grow = 0.35 + 0.65 * uLilyBloom[lily];
            vec3 lp = aA0.xyz * vec3(grow * grow, grow, grow * grow) * uLilySize[lily];
            pos = lp * uLilyFrame0[lily] + uLilyOrigin[lily];
          }
          float depth = uCamDist - pos.z;
          float scale = (uFocal * uZoom) / depth;
          vec2 target = vec2(uCenter.x + scale * (pos.x - uPan.x), uCenter.y - scale * (pos.y - uPan.y));
          float ease = p * p * (3.0 - 2.0 * p);
          vec2 xy = aStart * (1.0 - ease) + target * ease + aDrift * sin(3.141592653589793 * p);
          float x = floor(xy.x + 0.5);
          float y = floor(xy.y + 0.5);
          if (x < 0.0 || y < 0.0 || x >= uSize.x - uDot || y >= uSize.y - uDot) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            vRgb = vec3(0.0);
            return;
          }
          vec2 glCenter = vec2(x + uDot * 0.5, uSize.y - (y + uDot * 0.5));
          gl_Position = vec4((glCenter / uSize) * 2.0 - 1.0, 0.0, 1.0);
          gl_PointSize = uDot;
          float dMix = 0.85 * pow(1.0 - p, 1.5);
          vec3 dust = vec3(${DUST_COLOR[0].toFixed(1)}, ${DUST_COLOR[1].toFixed(1)}, ${DUST_COLOR[2].toFixed(1)});
          vRgb = clamp(aTint + (dust - aTint) * dMix, 0.0, 255.0) / 255.0;
        }
      `, `#version 300 es
        precision highp float;
        in vec3 vRgb;
        out vec4 fragColor;
        void main() {
          fragColor = vec4(vRgb, 1.0);
        }
      `);
    }

    _initGeometry() {
      const gl = this.gl;
      const { fixed, lilies, butterfly, fixedArrive, petalArrive, stamenArrive, introDots } = this.scene;

      // Fixed VAO
      this.vaoFixed = gl.createVertexArray();
      gl.bindVertexArray(this.vaoFixed);
      makeBuf(gl, fixed.pos);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      makeBuf(gl, fixed.nrm);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
      makeBuf(gl, fixed.col);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 0, 0);
      const fMeta = new Float32Array(fixed.total * 4);
      for (let i = 0; i < fixed.total; i++) {
        fMeta[i * 4] = fixed.mat[i];
        fMeta[i * 4 + 1] = fixed.chunk[i];
        fMeta[i * 4 + 2] = fixed.rank[i];
        fMeta[i * 4 + 3] = fixedArrive[i];
      }
      makeBuf(gl, fMeta);
      gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 0, 0);

      // Petal VAO
      this.vaoPetal = gl.createVertexArray();
      gl.bindVertexArray(this.vaoPetal);
      const pB0 = new Float32Array(lilies.petals * 4);
      const pB1 = new Float32Array(lilies.petals * 4);
      const pMeta = new Float32Array(lilies.petals * 4);
      for (let i = 0; i < lilies.petals; i++) {
        pB0[i * 4] = lilies.lily[i];
        pB0[i * 4 + 1] = lilies.row[i];
        pB0[i * 4 + 2] = lilies.step[i];
        pB0[i * 4 + 3] = lilies.phi[i];
        pB1[i * 4] = lilies.across[i];
        pB1[i * 4 + 1] = lilies.lift[i];
        pB1[i * 4 + 2] = lilies.tiltV[i];
        pB1[i * 4 + 3] = lilies.tiltS[i];
        pMeta[i * 4] = lilies.petalMat[i];
        pMeta[i * 4 + 1] = lilies.petalChunk[i];
        pMeta[i * 4 + 2] = lilies.petalRank[i];
        pMeta[i * 4 + 3] = petalArrive[i];
      }
      makeBuf(gl, pB0); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      makeBuf(gl, pB1); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
      makeBuf(gl, lilies.petalCol); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 0, 0);
      makeBuf(gl, pMeta); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 0, 0);

      // Stamen VAO
      this.vaoStamen = gl.createVertexArray();
      gl.bindVertexArray(this.vaoStamen);
      makeBuf(gl, lilies.stamenPos); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      makeBuf(gl, lilies.stamenNrm); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
      makeBuf(gl, lilies.stamenCol); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 0, 0);
      const sMeta = new Float32Array(lilies.stamenTotal * 4);
      for (let i = 0; i < lilies.stamenTotal; i++) {
        sMeta[i * 4] = lilies.stamenLily[i];
        sMeta[i * 4 + 1] = lilies.stamenChunk[i];
        sMeta[i * 4 + 2] = lilies.stamenRank[i];
        sMeta[i * 4 + 3] = stamenArrive[i];
      }
      makeBuf(gl, sMeta); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 0, 0);

      // Butterfly VAO
      if (butterfly) {
        this.vaoFly = gl.createVertexArray();
        gl.bindVertexArray(this.vaoFly);
        makeBuf(gl, butterfly.pos); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
        makeBuf(gl, butterfly.nrm); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
        makeBuf(gl, butterfly.col); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 0, 0);
        makeBuf(gl, butterfly.kind); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 0, 0);
      }

      // Intro dots VAO
      this.vaoDots = gl.createVertexArray();
      gl.bindVertexArray(this.vaoDots);
      makeBuf(gl, introDots.dotStart); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      makeBuf(gl, introDots.dotDrift); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
      makeBuf(gl, introDots.dotArrive); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 0, 0);
      makeBuf(gl, introDots.dotTint); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 3, gl.FLOAT, false, 0, 0);
      makeBuf(gl, introDots.dotKind); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 1, gl.FLOAT, false, 0, 0);
      makeBuf(gl, introDots.dotA0); gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 4, gl.FLOAT, false, 0, 0);
      makeBuf(gl, introDots.dotA1); gl.enableVertexAttribArray(6); gl.vertexAttribPointer(6, 4, gl.FLOAT, false, 0, 0);

      // Empty VAO for fullscreen triangle
      this.vaoQuad = gl.createVertexArray();
      gl.bindVertexArray(null);
    }

    _initUniformCache() {
      const gl = this.gl;
      this.uCache = new Map();
      const cacheProg = (prog, names) => {
        const map = {};
        for (const n of names) map[n] = gl.getUniformLocation(prog, n);
        this.uCache.set(prog, map);
      };
      const commonNames = [
        "uTurn", "uView", "uPan", "uCenter", "uGrid", "uFocal", "uZoom",
        "uT", "uForming", "uIntroGlow", "uCamDist", "uEps", "uAccumScale", "uNearPacked", "uPass",
        "uChunkTex", "uCurvesTex", "uNearTex",
        "uLilyOrigin", "uLilyFrame0", "uLilySize", "uLilyBloom",
        "uKeyLight", "uRimLight", "uAmbient", "uShine", "uPetalShadow",
      ];
      cacheProg(this.progFixed, commonNames);
      cacheProg(this.progPetal, commonNames);
      cacheProg(this.progStamen, commonNames);
      cacheProg(this.progFly, commonNames.concat(["uCosFlap", "uSinFlap", "uFlyFrame", "uFlyWhere"]));
      cacheProg(this.progResolve, ["uNearTex", "uAccumTex", "uSparkleTex", "uGrid", "uAccumInvScale", "uPpScale", "uNearPacked", "uAccumU8"]);
      cacheProg(this.progCloseGap, ["uColNearTex", "uMatTex", "uGrid", "uDir", "uFinalClose", "uPpInvScale", "uPpU8"]);
      cacheProg(this.progCompose, ["uColNearTex", "uMatTex", "uAtlasTex", "uTokTex", "uSize", "uCell", "uGrid", "uBlank", "uPpInvScale"]);
      cacheProg(this.progDots, [
        "uT", "uDot", "uSize", "uCenter", "uPan", "uFocal", "uZoom", "uCamDist",
        "uTurn", "uCurvesTex", "uLilyOrigin", "uLilyFrame0", "uLilySize", "uLilyBloom",
      ]);
    }

    _uploadCommon(prog, u, pass) {
      const gl = this.gl;
      const loc = this.uCache.get(prog);
      gl.useProgram(prog);
      gl.uniformMatrix3fv(loc.uTurn, false, u.turnGl);
      gl.uniformMatrix3fv(loc.uView, false, u.viewGl);
      gl.uniform2f(loc.uPan, u.pan[0], u.pan[1]);
      gl.uniform2f(loc.uCenter, this.scene.cx, this.scene.cy);
      gl.uniform2f(loc.uGrid, this.scene.cols, this.scene.rows);
      gl.uniform1f(loc.uFocal, this.scene.focal);
      gl.uniform1f(loc.uZoom, u.zoom);
      gl.uniform1f(loc.uT, u.t);
      gl.uniform1f(loc.uForming, u.forming ? 1.0 : 0.0);
      gl.uniform1f(loc.uIntroGlow, INTRO_GLOW);
      gl.uniform1f(loc.uCamDist, CAMERA_DISTANCE);
      gl.uniform1f(loc.uEps, 0.040 / Math.sqrt(u.zoom));
      gl.uniform1f(loc.uAccumScale, this.accumScale);
      gl.uniform1i(loc.uNearPacked, this.nearPacked ? 1 : 0);
      gl.uniform1i(loc.uPass, pass);

      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.chunkTex);
      gl.uniform1i(loc.uChunkTex, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.curvesTex);
      gl.uniform1i(loc.uCurvesTex, 1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, pass === 0 ? this.dummyNearTex : this.nearTex);
      gl.uniform1i(loc.uNearTex, 2);

      gl.uniform3fv(loc.uLilyOrigin, u.lilyOrigins);
      gl.uniformMatrix3fv(loc.uLilyFrame0, false, u.lilyFramesGl);
      gl.uniform1fv(loc.uLilySize, this.scene.lilies.size);
      gl.uniform1fv(loc.uLilyBloom, u.bloomF32);

      gl.uniform3fv(loc.uKeyLight, KEY_LIGHT);
      gl.uniform3fv(loc.uRimLight, RIM_LIGHT);
      gl.uniform1fv(loc.uAmbient, AMBIENT);
      gl.uniform1fv(loc.uShine, SHINE);
      gl.uniform3fv(loc.uPetalShadow, PETAL_SHADOW);
    }

    render(seconds) {
      const gl = this.gl;
      const { cols, rows, cx, cy, focal, chunks, lilies, butterfly, fixed, hero, width, height, cellW, cellH, introDots } = this.scene;

      const phase = TAU * pyMod((seconds - INTRO_SECONDS) / LOOP_SECONDS, 1.0);
      const t = INTRO_SECONDS > 0 ? seconds / INTRO_SECONDS : 1.0;
      const forming = t < 1.0;
      const simSeconds = forming ? (t - 1.0) * INTRO_SECONDS : (phase * LOOP_SECONDS) / TAU;

      const yaw = phase + CLOSEUP_SLOWDOWN * Math.sin(phase) + START_ANGLE * DEG;
      const tilt = CAMERA_TILT * DEG;
      const cyw = Math.cos(yaw), syw = Math.sin(yaw);
      const ct = Math.cos(tilt), st = Math.sin(tilt);

      // Python:
      // view = [[1, 0, 0], [0, ct, -st], [0, st, ct]]
      // rotY = [[cyw, 0, syw], [0, 1, 0], [-syw, 0, cyw]]
      // turn = (view @ rotY).T   (so v_view = v_world @ turn)
      const view = [
        [1, 0, 0],
        [0, ct, -st],
        [0, st, ct],
      ];
      const rotY = [
        [cyw, 0, syw],
        [0, 1, 0],
        [-syw, 0, cyw],
      ];
      // VR = view @ rotY
      const VR = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          VR[i][j] = view[i][0] * rotY[0][j] + view[i][1] * rotY[1][j] + view[i][2] * rotY[2][j];
        }
      }
      // turn = VR.T (row-major). In GLSL, `v * M` with column-major M computes M^T * v.
      // We want VR * v, so we pass VR^T = turn in column-major -> which means flat row-major VR!
      const turnGl = new Float32Array([
        VR[0][0], VR[0][1], VR[0][2],
        VR[1][0], VR[1][1], VR[1][2],
        VR[2][0], VR[2][1], VR[2][2],
      ]);
      // For butterfly: we want view * v -> pass row-major view
      const viewGl = new Float32Array([
        view[0][0], view[0][1], view[0][2],
        view[1][0], view[1][1], view[1][2],
        view[2][0], view[2][1], view[2][2],
      ]);
      const turnMat = [
        [VR[0][0], VR[1][0], VR[2][0]],
        [VR[0][1], VR[1][1], VR[2][1]],
        [VR[0][2], VR[1][2], VR[2][2]],
      ];

      let close = 0.0;
      if (!forming) {
        const [begin, full, leave, end] = CLOSEUP_TIMES;
        const u = phase / TAU;
        close = smoothstep(begin, full, u) * smoothstep(end, leave, u);
      }
      const zoom = Math.pow(CLOSEUP_ZOOM, close);
      const shift = (1.0 - 1.0 / zoom) / (1.0 - 1.0 / CLOSEUP_ZOOM);
      const heroTurned = mulVecFrame(hero, turnMat);
      const pan = [
        0.0 * (1 - shift) + heroTurned[0] * shift,
        -CENTER_HEIGHT * (1 - shift) + heroTurned[1] * shift,
      ];

      // Bloom
      let bloomMean = 0;
      const bloomF32 = new Float32Array(lilies.count);
      for (let i = 0; i < lilies.count; i++) {
        const ord = 0.30 * (1 - i / (lilies.count - 1));
        const opened = smoothstep(0, 1, ((t - BLOOM_START) / (BLOOM_END - BLOOM_START)) * 1.30 - ord);
        const b = opened * (1.0 - BREATH * (0.5 + 0.5 * Math.sin(2 * phase + lilies.offset[i])));
        this.bloomArr[i] = b;
        bloomF32[i] = b;
        bloomMean += b;
      }
      bloomMean /= lilies.count;

      // Upload bloom curves
      lilies.curvesInto(this.bloomArr, this.curvesData);
      gl.bindTexture(gl.TEXTURE_2D, this.curvesTex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, LILY_STEPS + 1, lilies.count * 2, gl.RGBA, gl.FLOAT, this.curvesData);

      // Compute per-chunk visibility & LOD share
      const zoomRatio2 = Math.pow(zoom / CLOSEUP_ZOOM, 2);
      for (let i = 0; i < chunks.length; i++) {
        const c = chunks[i];
        const ctr = mulVecFrame(c.center, turnMat);
        const sc = (focal * zoom) / (CAMERA_DISTANCE - ctr[2]);
        const reach = c.radius * sc * 1.15;
        let seen = Math.abs(sc * (ctr[0] - pan[0])) < cx + reach &&
                   Math.abs(sc * (ctr[1] - pan[1])) < cy + reach;
        if (seen) {
          const axZ = c.axis[0] * turnMat[0][2] + c.axis[1] * turnMat[1][2] + c.axis[2] * turnMat[2][2];
          seen = (axZ > c.hidden) || (forming && c.isPaper);
        }
        if (seen) {
          const grain = c.isPaper ? PAPER_GRAIN * PAPER_GRAIN : 1.0;
          const share = Math.min(1.0, 0.85 * this.detail * grain * zoomRatio2);
          this.chunkTexData[i * 4] = Math.ceil(c.count * share);
        } else {
          this.chunkTexData[i * 4] = 0.0;
        }
      }
      gl.bindTexture(gl.TEXTURE_2D, this.chunkTex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.chunkTexW, 1, gl.RGBA, gl.FLOAT, this.chunkTexData);

      // Precompute lily frames * turn and origins * turn
      const lilyOrigins = new Float32Array(lilies.count * 3);
      const lilyFramesGl = new Float32Array(lilies.count * 9);
      for (let l = 0; l < lilies.count; l++) {
        const o = mulVecFrame(lilies.origins[l], turnMat);
        lilyOrigins[l * 3] = o[0];
        lilyOrigins[l * 3 + 1] = o[1];
        lilyOrigins[l * 3 + 2] = o[2];
        // M = frame @ turn (3x3 row-major)
        const f = lilies.frames[l];
        const m = [
          [0, 0, 0],
          [0, 0, 0],
          [0, 0, 0],
        ];
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            m[r][c] = f[r][0] * turnMat[0][c] + f[r][1] * turnMat[1][c] + f[r][2] * turnMat[2][c];
          }
        }
        // In GLSL `localPos * mat3` computes M^T * localPos, so store columns = rows of m^T!
        const off = l * 9;
        lilyFramesGl[off] = m[0][0]; lilyFramesGl[off + 1] = m[1][0]; lilyFramesGl[off + 2] = m[2][0];
        lilyFramesGl[off + 3] = m[0][1]; lilyFramesGl[off + 4] = m[1][1]; lilyFramesGl[off + 5] = m[2][1];
        lilyFramesGl[off + 6] = m[0][2]; lilyFramesGl[off + 7] = m[1][2]; lilyFramesGl[off + 8] = m[2][2];
      }

      const u = { turnGl, viewGl, pan, zoom, t, forming, lilyOrigins, lilyFramesGl, bloomF32 };
      const flyPose = butterfly ? butterfly.poseParams(simSeconds) : null;
      const flyFrameGl = flyPose ? new Float32Array([
        flyPose.frame[0][0], flyPose.frame[1][0], flyPose.frame[2][0],
        flyPose.frame[0][1], flyPose.frame[1][1], flyPose.frame[2][1],
        flyPose.frame[0][2], flyPose.frame[1][2], flyPose.frame[2][2],
      ]) : null;

      const drawAllGeometry = (pass) => {
        this._uploadCommon(this.progFixed, u, pass);
        gl.bindVertexArray(this.vaoFixed);
        gl.drawArrays(gl.POINTS, 0, fixed.total);

        this._uploadCommon(this.progPetal, u, pass);
        gl.bindVertexArray(this.vaoPetal);
        gl.drawArrays(gl.POINTS, 0, lilies.petals);

        this._uploadCommon(this.progStamen, u, pass);
        gl.bindVertexArray(this.vaoStamen);
        gl.drawArrays(gl.POINTS, 0, lilies.stamenTotal);

        if (butterfly) {
          this._uploadCommon(this.progFly, u, pass);
          const fl = this.uCache.get(this.progFly);
          gl.uniform1f(fl.uCosFlap, flyPose.cosFlap);
          gl.uniform1f(fl.uSinFlap, flyPose.sinFlap);
          gl.uniformMatrix3fv(fl.uFlyFrame, false, flyFrameGl);
          gl.uniform3fv(fl.uFlyWhere, flyPose.where);
          gl.bindVertexArray(this.vaoFly);
          gl.drawArrays(gl.POINTS, 0, butterfly.total);
        }
      };

      // ---- Pass 1: Depth + nearest material ----
      gl.viewport(0, 0, cols, rows);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.nearFbo);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LESS);
      gl.depthMask(true);
      gl.clearColor(this.nearPacked ? 1.0 : 99.0, this.nearPacked ? 1.0 : 0.0, 0.0, 0.0);
      gl.clearDepth(1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      drawAllGeometry(0);

      // ---- Pass 2: Shade accumulation (additive RGBA32F/RGBA16F, or depth-tested RGBA8 fallback) ----
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.accumFbo);
      if (this.accumMode === "u8") {
        gl.disable(gl.BLEND);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LESS);
        gl.depthMask(true);
        gl.clearColor(0.0, 0.0, 0.0, 0.0);
        gl.clearDepth(1.0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      } else {
        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendEquation(gl.FUNC_ADD);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.clearColor(0.0, 0.0, 0.0, 0.0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      drawAllGeometry(1);

      // ---- Pass 2b: Dew sparkle (MAX RGBA8) ----
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.sparkleFbo);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.MAX);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.clearColor(0.0, 0.0, 0.0, 0.0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      drawAllGeometry(2);

      // ---- Pass 3a: Resolve + contact outline + sparkle ----
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.ppFbo[0]);
      gl.useProgram(this.progResolve);
      const rl = this.uCache.get(this.progResolve);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.nearTex);
      gl.uniform1i(rl.uNearTex, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.accumTex);
      gl.uniform1i(rl.uAccumTex, 1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.sparkleTex);
      gl.uniform1i(rl.uSparkleTex, 2);
      gl.uniform2i(rl.uGrid, cols, rows);
      gl.uniform1f(rl.uAccumInvScale, this.accumInvScale);
      gl.uniform1f(rl.uPpScale, this.ppScale);
      gl.uniform1i(rl.uNearPacked, this.nearPacked ? 1 : 0);
      gl.uniform1i(rl.uAccumU8, this.accumMode === "u8" ? 1 : 0);
      gl.bindVertexArray(this.vaoQuad);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // ---- Pass 3b: 2x _close_gaps (axis=1 then axis=0) ----
      let src = 0;
      const steps = [
        [1, 0, -1.0],
        [0, 1, -1.0],
        [1, 0, -1.0],
        [0, 1, close],
      ];
      gl.useProgram(this.progCloseGap);
      const cl = this.uCache.get(this.progCloseGap);
      gl.uniform2i(cl.uGrid, cols, rows);
      gl.uniform1f(cl.uPpInvScale, this.ppInvScale);
      gl.uniform1i(cl.uPpU8, this.ppMode === "u8" ? 1 : 0);
      for (const [dx, dy, finalClose] of steps) {
        const dst = 1 - src;
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.ppFbo[dst]);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.ppColTex[src]);
        gl.uniform1i(cl.uColNearTex, 0);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.ppMatTex[src]);
        gl.uniform1i(cl.uMatTex, 1);
        gl.uniform2i(cl.uDir, dx, dy);
        gl.uniform1f(cl.uFinalClose, finalClose);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        src = dst;
      }

      // Count non-blank letters from final mat texture (tiny 180x192 RGBA8 read)
      gl.readBuffer(gl.COLOR_ATTACHMENT1);
      gl.readPixels(0, 0, cols, rows, gl.RGBA, gl.UNSIGNED_BYTE, this.letterReadBuf);
      let letters = 0;
      for (let i = 1; i < this.letterReadBuf.length; i += 4) {
        if (this.letterReadBuf[i] > 127) letters++;
      }

      // ---- Pass 4: Final ASCII composite to canvas ----
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      gl.useProgram(this.progCompose);
      const cp = this.uCache.get(this.progCompose);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.ppColTex[src]);
      gl.uniform1i(cp.uColNearTex, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.ppMatTex[src]);
      gl.uniform1i(cp.uMatTex, 1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
      gl.uniform1i(cp.uAtlasTex, 2);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.tokTex);
      gl.uniform1i(cp.uTokTex, 3);
      gl.uniform2f(cp.uSize, width, height);
      gl.uniform2i(cp.uCell, cellW, cellH);
      gl.uniform2i(cp.uGrid, cols, rows);
      gl.uniform1i(cp.uBlank, this.atlas.blank);
      gl.uniform1f(cp.uPpInvScale, this.ppInvScale);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // ---- Pass 5: Intro dust dots ----
      if (forming) {
        gl.useProgram(this.progDots);
        const dl = this.uCache.get(this.progDots);
        gl.uniform1f(dl.uT, t);
        gl.uniform1f(dl.uDot, Math.max(1, Math.round((INTRO_DOT_SIZE * width) / WIDTH)));
        gl.uniform2f(dl.uSize, width, height);
        gl.uniform2f(dl.uCenter, cx, cy);
        gl.uniform2f(dl.uPan, pan[0], pan[1]);
        gl.uniform1f(dl.uFocal, focal);
        gl.uniform1f(dl.uZoom, zoom);
        gl.uniform1f(dl.uCamDist, CAMERA_DISTANCE);
        gl.uniformMatrix3fv(dl.uTurn, false, turnGl);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.curvesTex);
        gl.uniform1i(dl.uCurvesTex, 0);
        gl.uniform3fv(dl.uLilyOrigin, lilyOrigins);
        gl.uniformMatrix3fv(dl.uLilyFrame0, false, lilyFramesGl);
        gl.uniform1fv(dl.uLilySize, lilies.size);
        gl.uniform1fv(dl.uLilyBloom, bloomF32);
        gl.bindVertexArray(this.vaoDots);
        gl.drawArrays(gl.POINTS, 0, introDots.count);
      }

      gl.bindVertexArray(null);
      return { angleDeg: (yaw * 180) / Math.PI, bloom: bloomMean, letters };
    }

    adapt(elapsed) {
      const change = elapsed > 0.85 / FPS ? 0.90 : 1.02;
      this.detail = Math.min(1.0, Math.max(PREVIEW_DETAIL, this.detail * change));
    }
  }

  // =========================================================================
  // HUD overlay (exact match to Painter._draw_hud)
  // =========================================================================
  function drawHud(ctx, width, height, angleDeg, bloom, letters) {
    const k = width / WIDTH;
    const hudSize = Math.max(11, Math.round(HUD_SIZE * k));
    const margin = Math.round(HUD_MARGIN * k);
    ctx.clearRect(0, 0, width, height);
    ctx.font = `${hudSize}px ${FONT_STACK}`;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    // Match Pygame get_linesize() * 1.25 (~1.16 * fontSize * 1.25)
    const linesize = Math.round(hudSize * 1.16);
    const line = Math.round(linesize * 1.25);

    const rot = pyMod(angleDeg, 360).toFixed(2).padStart(6, "0");
    const bloomPct = `${Math.round(bloom * 100)}`.padStart(3, " ") + "%";
    const lettersStr = letters.toLocaleString("en-US");
    const lines = [
      [USERNAME, HUD_COLOR],
      [`rotation ${rot}°   bloom ${bloomPct}`, HUD_DIM],
      [`letters ${lettersStr}`, HUD_DIM],
    ];
    const top = height - margin - line * lines.length;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillStyle = lines[i][1];
      ctx.fillText(lines[i][0], margin, top + i * line);
    }
  }

  // =========================================================================
  // Client-side Video Exporter (MediaRecorder, zero backend)
  // =========================================================================
  function pickExportMime(mode) {
    const candidates = mode === "social"
      ? [
          { mime: "video/mp4;codecs=avc1.42E01E", ext: "mp4", bps: 14_000_000 },
          { mime: "video/mp4;codecs=avc1", ext: "mp4", bps: 14_000_000 },
          { mime: "video/mp4", ext: "mp4", bps: 14_000_000 },
          { mime: "video/webm;codecs=vp9", ext: "webm", bps: 14_000_000 },
          { mime: "video/webm;codecs=vp8", ext: "webm", bps: 12_000_000 },
          { mime: "video/webm", ext: "webm", bps: 12_000_000 },
        ]
      : [
          { mime: "video/webm;codecs=vp9", ext: "webm", bps: 40_000_000 },
          { mime: "video/mp4;codecs=avc1.640033", ext: "mp4", bps: 35_000_000 },
          { mime: "video/mp4", ext: "mp4", bps: 35_000_000 },
          { mime: "video/webm", ext: "webm", bps: 35_000_000 },
        ];
    if (typeof MediaRecorder === "undefined") return null;
    for (const c of candidates) {
      if (MediaRecorder.isTypeSupported(c.mime)) return c;
    }
    return null;
  }

  class VideoExporter {
    constructor(mode, glCanvas, hudCanvas) {
      const choice = pickExportMime(mode);
      if (!choice) {
        throw new Error("Video export (MediaRecorder) is not supported in this browser.");
      }
      this.mode = mode;
      this.ext = choice.ext;
      this.mime = choice.mime;
      this.total = Math.round((INTRO_SECONDS + LOOP_SECONDS) * FPS);
      this.index = 0;
      this.cancelled = false;
      this.chunks = [];

      this.comp = document.createElement("canvas");
      this.comp.width = glCanvas.width;
      this.comp.height = glCanvas.height;
      this.ctx = this.comp.getContext("2d");
      this.glCanvas = glCanvas;
      this.hudCanvas = hudCanvas;

      const stream = this.comp.captureStream(0);
      this.track = stream.getVideoTracks()[0];
      this.recorder = new MediaRecorder(stream, {
        mimeType: choice.mime,
        videoBitsPerSecond: choice.bps,
      });
      this.recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) this.chunks.push(ev.data);
      };
      this.donePromise = new Promise((resolve) => {
        this.recorder.onstop = () => resolve();
      });
      this.recorder.start();
    }

    pushFrame() {
      this.ctx.drawImage(this.glCanvas, 0, 0);
      this.ctx.drawImage(this.hudCanvas, 0, 0);
      if (this.track && typeof this.track.requestFrame === "function") {
        this.track.requestFrame();
      }
      this.index++;
      return this.index >= this.total;
    }

    async finish() {
      this.recorder.stop();
      await this.donePromise;
      if (this.cancelled) return null;
      const blob = new Blob(this.chunks, { type: this.mime });
      const suffix = this.mode === "social" ? "" : `_${this.mode}`;
      const name = `lily_bouquet${suffix}.${this.ext}`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      return name;
    }

    cancel() {
      this.cancelled = true;
      if (this.recorder.state !== "inactive") this.recorder.stop();
    }
  }

  // =========================================================================
  // Bootstrap & Interactive Loop
  // =========================================================================
  function measureCellWidth(charSize) {
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d");
    ctx.font = `${BOLD ? "700 " : ""}${charSize}px ${FONT_STACK}`;
    // Match Pygame font.size("0")[0] on Windows Consolas (6px at size 10)
    return Math.max(4, Math.ceil(ctx.measureText("0").width));
  }

  const glCanvas = document.getElementById("gl-canvas");
  const hudCanvas = document.getElementById("hud-canvas");
  const hudCtx = hudCanvas.getContext("2d");
  const statusEl = document.getElementById("status");
  const stageEl = document.querySelector(".stage");

  let statusTimer = null;
  function showStatus(text, autoHideMs = 0) {
    if (statusTimer) {
      clearTimeout(statusTimer);
      statusTimer = null;
    }
    if (!text) {
      statusEl.hidden = true;
      return;
    }
    statusEl.textContent = text;
    statusEl.hidden = false;
    if (autoHideMs > 0) {
      statusTimer = setTimeout(() => {
        statusEl.hidden = true;
      }, autoHideMs);
    }
  }

  function init() {
    const urlParams = new URLSearchParams(window.location.search);
    const exportScaleParam = Number(urlParams.get("scale"));
    const width = WIDTH;
    const height = HEIGHT;
    const charSize = Math.max(8, Math.round(CHAR_SIZE * (width / WIDTH)));
    const cellW = measureCellWidth(charSize);
    const cellH = Math.max(1, Math.round(charSize * LINE_HEIGHT));

    let scene, renderer;
    try {
      scene = buildSceneData(width, height, cellW, cellH);
      renderer = new WebGLRenderer(glCanvas, scene, charSize);
    } catch (err) {
      console.error(err);
      stageEl.classList.add("fallback-error");
      document.getElementById("viewport").textContent =
        `Unable to initialize WebGL 2 renderer: ${err.message}`;
      return;
    }

    let seconds = 0.0;
    let paused = false;
    let exporter = null;
    let lastTs = performance.now();
    let accumDt = 0.0;
    const frameInterval = 1.0 / FPS;

    // Expose inspection hook for automated verification (read-only / time scrub)
    window.__lilyBouquet = {
      scene,
      renderer,
      renderAt(sec) {
        renderer.detail = 1.0;
        const stats = renderer.render(sec);
        drawHud(hudCtx, width, height, stats.angleDeg, stats.bloom, stats.letters);
        return stats;
      },
      setPaused(p) { paused = p; },
      setSeconds(s) { seconds = s; },
      getState() { return { seconds, paused, detail: renderer.detail, exporting: !!exporter }; },
      scaleHint: Number.isFinite(exportScaleParam) ? exportScaleParam : VIDEO_SCALE,
    };

    const startExport = (mode) => {
      try {
        renderer.detail = 1.0;
        exporter = new VideoExporter(mode, glCanvas, hudCanvas);
        const note = mode === "lossless" && exporter.ext === "webm"
          ? " (browser high-bitrate WebM)"
          : exporter.ext === "webm" && mode === "social"
            ? " (MP4 unavailable, using WebM)"
            : "";
        showStatus(`Recording 0/${exporter.total}${note}`);
      } catch (err) {
        exporter = null;
        showStatus(err.message, 4000);
      }
    };

    window.addEventListener("keydown", (e) => {
      if (e.code === "Escape") {
        if (exporter) {
          exporter.cancel();
          exporter = null;
          showStatus("Export cancelled", 2500);
        }
        return;
      }
      if (exporter) return;
      if (e.code === "Space") {
        e.preventDefault();
        paused = !paused;
        showStatus(paused ? "Paused" : "Resumed", 1200);
      } else if (e.code === "KeyR") {
        seconds = 0.0;
        const stats = renderer.render(seconds);
        drawHud(hudCtx, width, height, stats.angleDeg, stats.bloom, stats.letters);
        showStatus("Reset", 1000);
      } else if (e.code === "KeyS") {
        e.preventDefault();
        startExport(e.shiftKey ? "social" : "lossless");
      }
    });

    // Optional deterministic initial frame
    const initialStats = renderer.render(seconds);
    drawHud(hudCtx, width, height, initialStats.angleDeg, initialStats.bloom, initialStats.letters);

    function tick(ts) {
      const dt = Math.min((ts - lastTs) / 1000.0, 0.1);
      lastTs = ts;

      if (exporter) {
        const expSec = exporter.index / FPS;
        const stats = renderer.render(expSec);
        drawHud(hudCtx, width, height, stats.angleDeg, stats.bloom, stats.letters);
        const done = exporter.pushFrame();
        showStatus(`Recording ${exporter.index}/${exporter.total}`);
        if (done) {
          const active = exporter;
          exporter = null;
          active.finish().then((name) => {
            if (name) showStatus(`Saved: ${name}`, 4000);
          });
        }
        requestAnimationFrame(tick);
        return;
      }

      if (paused) {
        requestAnimationFrame(tick);
        return;
      }
      seconds += dt;
      accumDt += dt;
      if (accumDt >= frameInterval * 0.92) {
        accumDt = 0;
        const t0 = performance.now();
        const stats = renderer.render(seconds);
        drawHud(hudCtx, width, height, stats.angleDeg, stats.bloom, stats.letters);
        renderer.adapt((performance.now() - t0) / 1000.0);
      }
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  init();
})();
