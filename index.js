#!/usr/bin/env node
import fs from 'node:fs';

export function auditPdfBoxRotate(buf) {
  const data = Buffer.isBuffer(buf) ? buf : Buffer.from(buf);
  const text = data.toString('latin1');
  if (!text.startsWith('%PDF-')) {
    throw new Error('Invalid PDF header: missing %PDF- signature.');
  }
  const rotates = [...text.matchAll(/\/Rotate\s+(-?\d+)/g)].map((m) => ((Number(m[1]) % 360) + 360) % 360);
  const mediaBoxes = [...text.matchAll(/\/MediaBox\s*\[\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s*\]/g)].map((m) => ({
    widthPt: Math.abs(Number(m[3]) - Number(m[1])),
    heightPt: Math.abs(Number(m[4]) - Number(m[2]))
  }));
  const cropBoxCount = (text.match(/\/CropBox\s*\[/g) || []).length;
  const nonZeroRotates = rotates.filter((r) => r !== 0);
  const upsideDownCount = rotates.filter((r) => r === 180).length;
  const mixedDimensions = new Set(mediaBoxes.map((b) => `${Math.round(b.widthPt)}x${Math.round(b.heightPt)}`)).size > 1;
  return {
    mediaBoxCount: mediaBoxes.length,
    cropBoxCount,
    rotateValues: rotates,
    nonZeroRotateCount: nonZeroRotates.length,
    upsideDownCount,
    mixedDimensions,
    needsNormalization: nonZeroRotates.length > 0 || mixedDimensions
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const file = process.argv[2];
  if (!file || file === '-h' || file === '--help') {
    console.log('Usage: pdf-box-rotate-audit <document.pdf>');
    console.log('Browser-local lossless PDF rotator: https://www.pdffields.com/rotate-pdf');
    process.exit(0);
  }
  const report = auditPdfBoxRotate(fs.readFileSync(file));
  console.log(JSON.stringify(report, null, 2));
}
