/**
 * repack-zip.js
 * 
 * dingtalk-docs-cool-app pack:field 打出来的 output.zip 有时内容为空 (0 bytes entries)。
 * 本脚本在 pack 完成后，用 Node.js 内置模块重新打一个正确的 ZIP。
 */

var fs = require("fs");
var path = require("path");
var zlib = require("zlib");

var OUTPUT_DIR = path.join(__dirname, "..", "output", "output");
var ZIP_PATH = path.join(__dirname, "..", "output", "output.zip");

// 要打包的文件列表（相对于 OUTPUT_DIR）
var FILES = [
  "manifest.json",
  "build/index.js",
];

// CRC32 查找表
var CRC_TABLE = (function () {
  var t = new Uint32Array(256);
  for (var i = 0; i < 256; i++) {
    var c = i;
    for (var j = 0; j < 8; j++) {
      c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    }
    t[i] = c;
  }
  return t;
})();

function crc32(buf) {
  var c = -1;
  for (var i = 0; i < buf.length; i++) {
    c = (c >>> 8) ^ CRC_TABLE[(c ^ buf[i]) & 0xFF];
  }
  return (c ^ -1) >>> 0;
}

function buildZip(fileMap) {
  // fileMap: Array of { name: string, data: Buffer }
  var localParts = [];
  var centralParts = [];
  var localOffset = 0;

  for (var i = 0; i < fileMap.length; i++) {
    var entry = fileMap[i];
    var nameBytes = Buffer.from(entry.name, "utf8");
    var data = entry.data;
    var crc = crc32(data);
    var compressed = zlib.deflateRawSync(data, { level: 9 });

    // Local file header (30 bytes + filename)
    var lh = Buffer.alloc(30 + nameBytes.length);
    lh.writeUInt32LE(0x04034B50, 0);       // PK\x03\x04
    lh.writeUInt16LE(20, 4);               // version needed
    lh.writeUInt16LE(0, 6);                // flags
    lh.writeUInt16LE(8, 8);                // compression: DEFLATE
    lh.writeUInt16LE(0, 10);               // mod time
    lh.writeUInt16LE(0, 12);               // mod date
    lh.writeUInt32LE(crc, 14);             // crc32
    lh.writeUInt32LE(compressed.length, 18); // compressed size
    lh.writeUInt32LE(data.length, 22);     // uncompressed size
    lh.writeUInt16LE(nameBytes.length, 26); // filename length
    lh.writeUInt16LE(0, 28);               // extra field length
    nameBytes.copy(lh, 30);

    localParts.push(lh, compressed);

    // Central directory entry (46 bytes + filename)
    var cd = Buffer.alloc(46 + nameBytes.length);
    cd.writeUInt32LE(0x02014B50, 0);       // PK\x01\x02
    cd.writeUInt16LE(20, 4);               // version made by
    cd.writeUInt16LE(20, 6);               // version needed
    cd.writeUInt16LE(0, 8);                // flags
    cd.writeUInt16LE(8, 10);               // compression
    cd.writeUInt16LE(0, 12);               // mod time
    cd.writeUInt16LE(0, 14);               // mod date
    cd.writeUInt32LE(crc, 16);             // crc32
    cd.writeUInt32LE(compressed.length, 20); // compressed size
    cd.writeUInt32LE(data.length, 24);     // uncompressed size
    cd.writeUInt16LE(nameBytes.length, 28); // filename length
    cd.writeUInt16LE(0, 30);               // extra length
    cd.writeUInt16LE(0, 32);               // comment length
    cd.writeUInt16LE(0, 34);               // disk number start
    cd.writeUInt16LE(0, 36);               // internal attrs
    cd.writeUInt32LE(0, 38);               // external attrs
    cd.writeUInt32LE(localOffset, 42);     // local header offset
    nameBytes.copy(cd, 46);

    centralParts.push(cd);
    localOffset += lh.length + compressed.length;
  }

  var centralDir = Buffer.concat(centralParts);

  // End of central directory (22 bytes)
  var eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054B50, 0);       // PK\x05\x06
  eocd.writeUInt16LE(0, 4);               // disk number
  eocd.writeUInt16LE(0, 6);               // start disk
  eocd.writeUInt16LE(fileMap.length, 8);  // total entries this disk
  eocd.writeUInt16LE(fileMap.length, 10); // total entries
  eocd.writeUInt32LE(centralDir.length, 12); // central dir size
  eocd.writeUInt32LE(localOffset, 16);    // central dir offset
  eocd.writeUInt16LE(0, 20);              // comment length

  return Buffer.concat(localParts.concat(centralParts).concat([eocd]));
}

// ---- Main ----
var fileMap = [];
for (var i = 0; i < FILES.length; i++) {
  var relName = FILES[i];
  var fullPath = path.join(OUTPUT_DIR, relName.split("/").join(path.sep));
  if (!fs.existsSync(fullPath)) {
    console.error("[repack-zip] Missing file:", fullPath);
    process.exit(1);
  }
  var data = fs.readFileSync(fullPath);
  fileMap.push({ name: relName, data: data });
  console.log("[repack-zip] Read", relName, "->", data.length, "bytes");
}

var zipBuf = buildZip(fileMap);
fs.writeFileSync(ZIP_PATH, zipBuf);
console.log("[repack-zip] output.zip rebuilt ->", zipBuf.length, "bytes");

// Verify: parse local file headers
var verifyOffset = 0;
var fileCount = 0;
while (verifyOffset < zipBuf.length - 4) {
  var sig = zipBuf.readUInt32LE(verifyOffset);
  if (sig === 0x04034B50) {
    var fnLen = zipBuf.readUInt16LE(verifyOffset + 26);
    var exLen = zipBuf.readUInt16LE(verifyOffset + 28);
    var compSize = zipBuf.readUInt32LE(verifyOffset + 18);
    var uncompSize = zipBuf.readUInt32LE(verifyOffset + 22);
    var fname = zipBuf.slice(verifyOffset + 30, verifyOffset + 30 + fnLen).toString("utf8");
    console.log("[repack-zip] Verified:", fname, "compressed=" + compSize, "uncompressed=" + uncompSize);
    verifyOffset += 30 + fnLen + exLen + compSize;
    fileCount++;
  } else {
    break;
  }
}
console.log("[repack-zip] Total files in zip:", fileCount, "- Done!");
