import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Creates a real tiny PDF-like buffer for upload tests
export function getDummyPDFBuffer() {
  return Buffer.from('%PDF-1.4 test content for YARI unit test');
}

// Creates a dummy text file buffer
export function getDummyTextBuffer() {
  return Buffer.from('This is a test document for YARI upload testing.');
}

// Path helper for attach() calls
export const DUMMY_PDF_NAME = 'test_answer_script.pdf';
export const DUMMY_DOC_NAME = 'test_crt_material.pdf';
