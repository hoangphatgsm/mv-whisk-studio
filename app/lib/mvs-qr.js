/* MV Whisk Studio QR encoder — original compact implementation.
   Byte mode, error-correction level M, versions 1-10, fixed mask 0.
   Used only to render the local LAN pairing URL offline in the browser.
   No network calls. Returns {size, modules:Uint8Array row-major 0/1}. */
(function (global) {
  "use strict";
  var ECC_PER_BLOCK_M = [10,16,26,18,24,16,18,22,22,26];
  var NUM_BLOCKS_M = [1,1,1,2,2,4,4,4,5,5];
  var ALIGN = [[],[6,18],[6,22],[6,26],[6,30],[6,34],
               [6,22,38],[6,24,42],[6,26,46],[6,28,50]];

  function rawDataModules(ver) {
    var result = (16 * ver + 128) * ver + 64;
    if (ver >= 2) {
      var numAlign = Math.floor(ver / 7) + 2;
      result -= (25 * numAlign - 10) * numAlign - 55;
      if (ver >= 7) result -= 36;
    }
    return result;
  }
  function dataCodewords(ver) {
    return Math.floor(rawDataModules(ver) / 8) -
      ECC_PER_BLOCK_M[ver - 1] * NUM_BLOCKS_M[ver - 1];
  }
  function utf8Bytes(text) {
    var out = [], encoded = unescape(encodeURIComponent(String(text)));
    for (var i = 0; i < encoded.length; i++) out.push(encoded.charCodeAt(i) & 255);
    return out;
  }
  function BitBuffer() { this.bits = []; }
  BitBuffer.prototype.push = function (value, length) {
    for (var i = length - 1; i >= 0; i--) this.bits.push((value >>> i) & 1);
  };
  function makeDataCodewords(bytes, ver) {
    var capacityBits = dataCodewords(ver) * 8;
    var bb = new BitBuffer();
    bb.push(0x4, 4);                       // byte mode
    bb.push(bytes.length, ver <= 9 ? 8 : 16);
    bytes.forEach(function (b) { bb.push(b, 8); });
    if (bb.bits.length > capacityBits) throw new Error("QR payload too long");
    bb.push(0, Math.min(4, capacityBits - bb.bits.length));
    while (bb.bits.length % 8) bb.bits.push(0);
    var pads = [0xec, 0x11], i = 0;
    while (bb.bits.length < capacityBits) bb.push(pads[i++ % 2], 8);
    var out = [];
    for (i = 0; i < bb.bits.length; i += 8) {
      var byte = 0;
      for (var j = 0; j < 8; j++) byte = (byte << 1) | bb.bits[i + j];
      out.push(byte);
    }
    return out;
  }
  /* Galois field GF(256), primitive polynomial x^8+x^4+x^3+x^2+1 (0x11d). */
  var EXP = new Array(512), LOG = new Array(256);
  (function () {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      EXP[i] = x; LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();
  function gfMul(a, b) { return a && b ? EXP[LOG[a] + LOG[b]] : 0; }
  function rsDivisor(degree) {
    var result = new Array(degree).fill(0);
    result[degree - 1] = 1;
    var root = 1;
    for (var i = 0; i < degree; i++) {
      for (var j = 0; j < result.length; j++) {
        result[j] = gfMul(result[j], root);
        if (j + 1 < result.length) result[j] ^= result[j + 1];
      }
      root = gfMul(root, 0x02);
    }
    return result;
  }
  function rsRemainder(data, divisor) {
    var result = new Array(divisor.length).fill(0);
    data.forEach(function (byte) {
      var factor = byte ^ result.shift();
      result.push(0);
      divisor.forEach(function (coef, i) {
        result[i] ^= gfMul(coef, factor);
      });
    });
    return result;
  }
  function interleaveWithEcc(data, ver) {
    var numBlocks = NUM_BLOCKS_M[ver - 1];
    var eccLen = ECC_PER_BLOCK_M[ver - 1];
    var total = Math.floor(rawDataModules(ver) / 8);
    var shortBlockLen = Math.floor(total / numBlocks);
    var longBlocks = total % numBlocks;
    var blocks = [], k = 0, i, j;
    for (i = 0; i < numBlocks; i++) {
      var dataLen = shortBlockLen - eccLen + (i >= numBlocks - longBlocks ? 1 : 0);
      var block = data.slice(k, k + dataLen); k += dataLen;
      var ecc = rsRemainder(block, rsDivisor(eccLen));
      if (i < numBlocks - longBlocks) block.push(0); // short-block pad slot
      blocks.push(block.concat(ecc));
    }
    var out = [];
    for (i = 0; i < blocks[0].length; i++) {
      for (j = 0; j < blocks.length; j++) {
        // Skip the pad slot in short blocks during data interleaving.
        if (!(i === shortBlockLen - eccLen && j < numBlocks - longBlocks))
          out.push(blocks[j][i]);
      }
    }
    return out;
  }
  function encode(text) {
    var bytes = utf8Bytes(text), ver = 0, i;
    for (i = 1; i <= 10; i++) {
      var needed = 4 + (i <= 9 ? 8 : 16) + bytes.length * 8;
      if (needed <= dataCodewords(i) * 8) { ver = i; break; }
    }
    if (!ver) throw new Error("QR payload too long");
    var size = ver * 4 + 17;
    var modules = new Int8Array(size * size).fill(-1);
    function set(x, y, dark) {
      if (x >= 0 && x < size && y >= 0 && y < size) modules[y * size + x] = dark ? 1 : 0;
    }
    function get(x, y) { return modules[y * size + x]; }
    // Timing patterns.
    for (i = 0; i < size; i++) {
      set(6, i, i % 2 === 0);
      set(i, 6, i % 2 === 0);
    }
    // Finder patterns with separators.
    [[3,3],[size - 4,3],[3,size - 4]].forEach(function (c) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var dist = Math.max(Math.abs(dx), Math.abs(dy));
        set(c[0] + dx, c[1] + dy, dist !== 2 && dist !== 4);
      }
    });
    // Alignment patterns.
    var align = ALIGN[ver - 1];
    align.forEach(function (y) {
      align.forEach(function (x) {
        if (get(x, y) !== -1) return;
        for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++)
          set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      });
    });
    // Reserve format information areas (filled after data placement).
    function reserveFormat() {
      var j;
      for (j = 0; j <= 5; j++) set(8, j, 0);
      set(8, 7, 0); set(8, 8, 0); set(7, 8, 0);
      for (j = 9; j < 15; j++) set(14 - j, 8, 0);
      for (j = 0; j < 8; j++) set(size - 1 - j, 8, 0);
      for (j = 8; j < 15; j++) set(8, size - 15 + j, 0);
      set(8, size - 8, 1); // dark module
    }
    reserveFormat();
    // Version information for versions >= 7.
    if (ver >= 7) {
      var rem = ver;
      for (i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
      var bits = (ver << 12) | rem;
      for (i = 0; i < 18; i++) {
        var dark = ((bits >>> i) & 1) !== 0;
        set(Math.floor(i / 3), i % 3 + size - 11, dark);
        set(i % 3 + size - 11, Math.floor(i / 3), dark);
      }
    }
    // Place data bits in the standard zigzag, applying mask 0 ((x+y)%2==0).
    var codewords = interleaveWithEcc(makeDataCodewords(bytes, ver), ver);
    var bitIndex = 0, totalBits = codewords.length * 8;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) {
        for (var j = 0; j < 2; j++) {
          var x = right - j;
          var upward = ((right + 1) & 2) === 0;
          var y = upward ? size - 1 - vert : vert;
          if (get(x, y) === -1) {
            var dark = false;
            if (bitIndex < totalBits)
              dark = ((codewords[bitIndex >>> 3] >>> (7 - (bitIndex & 7))) & 1) !== 0;
            if ((x + y) % 2 === 0) dark = !dark; // mask 0
            set(x, y, dark);
            bitIndex++;
          }
        }
      }
    }
    // Format information: EC level M = 0, mask 0, BCH + fixed XOR mask.
    var data = (0 << 3) | 0, rem2 = data;
    for (i = 0; i < 10; i++) rem2 = (rem2 << 1) ^ ((rem2 >>> 9) * 0x537);
    var formatBits = ((data << 10) | rem2) ^ 0x5412;
    function formatBit(idx) { return ((formatBits >>> idx) & 1) !== 0; }
    for (i = 0; i <= 5; i++) set(8, i, formatBit(i));
    set(8, 7, formatBit(6));
    set(8, 8, formatBit(7));
    set(7, 8, formatBit(8));
    for (i = 9; i < 15; i++) set(14 - i, 8, formatBit(i));
    for (i = 0; i < 8; i++) set(size - 1 - i, 8, formatBit(i));
    for (i = 8; i < 15; i++) set(8, size - 15 + i, formatBit(i));
    set(8, size - 8, 1);
    return { version: ver, size: size, modules: modules };
  }
  function toSvg(text, cell) {
    var qr = encode(text), quiet = 4, dim = qr.size + quiet * 2;
    var px = (cell || 6) * dim, path = "";
    for (var y = 0; y < qr.size; y++) for (var x = 0; x < qr.size; x++) {
      if (qr.modules[y * qr.size + x] === 1)
        path += "M" + (x + quiet) + " " + (y + quiet) + "h1v1h-1z";
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + px +
      '" height="' + px + '" viewBox="0 0 ' + dim + " " + dim +
      '" role="img" aria-label="Mã QR ghép nối iPhone">' +
      '<rect width="100%" height="100%" fill="#ffffff"/>' +
      '<path d="' + path + '" fill="#111111"/></svg>';
  }
  var api = { encode: encode, toSvg: toSvg };
  global.MvsQr = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
