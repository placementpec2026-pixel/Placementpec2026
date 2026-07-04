import type { VercelRequest, VercelResponse } from '@vercel/node';
import formidable from 'formidable';
import { Readable } from 'stream';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const form = formidable({
    maxFileSize: 10 * 1024 * 1024,
    allowEmptyFiles: false,
  });

  form.parse(req, async (err, _fields, files) => {
    if (err) {
      return res.status(400).json({ error: 'UPLOAD_FAILED', details: err.message });
    }

    const uploadedFile = Array.isArray(files.file) ? files.file[0] : files.file;
    if (!uploadedFile) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    try {
      const buffer = await readFileBuffer(uploadedFile.filepath);
      const data = await pdfParse(buffer);
      return res.json({ text: data.text || '' });
    } catch (error) {
      console.error('PDF parse error:', error);
      return res.status(500).json({ error: 'Failed to parse PDF file', details: error instanceof Error ? error.message : 'Unknown error' });
    }
  });
}

async function readFileBuffer(filePath: string): Promise<Buffer> {
  const fs = await import('fs/promises');
  return fs.readFile(filePath);
}
