import assert from 'node:assert/strict';
import test from 'node:test';
import { auditPdfBoxRotate } from './index.js';

test('detects duplex upside-down /Rotate 180 and mixed MediaBox dimensions', () => {
  const pdf = Buffer.from('%PDF-1.7\n1 0 obj << /Type /Page /MediaBox [0 0 612 792] /Rotate 0 >> endobj\n2 0 obj << /Type /Page /MediaBox [0 0 792 612] /Rotate 180 /CropBox [18 18 774 594] >> endobj\n%%EOF\n');
  const r = auditPdfBoxRotate(pdf);
  assert.equal(r.mediaBoxCount, 2);
  assert.equal(r.cropBoxCount, 1);
  assert.equal(r.upsideDownCount, 1);
  assert.equal(r.mixedDimensions, true);
  assert.equal(r.needsNormalization, true);
});
