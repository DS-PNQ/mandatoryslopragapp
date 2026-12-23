// Downloads the question encoder (lib/rag/encoder.ts) into generated/encoder,
// pinned to one revision and checked by SHA-256. Runs before dev and build and
// does nothing when the files are already there. A failed download is only a
// warning: search then uses the sparse index alone.

import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync, renameSync, writeFileSync} from 'node:fs';
import path from 'node:path';

const BASE = 'https://huggingface.co/MongoDB/mdbr-leaf-ir/resolve/4262131b32c3182bd06e67e92ae69d7bd66e0c5c/onnx'; // Apache-2.0
const FILES = {
  'model_quantized.onnx': '8c08cb4ecc00bad721b117a85738c537ceb9b85b3eedc52d9c6906fddaa55718',
  'model_quantized.onnx_data': 'e77ea96a124230e23e5bac8e26c3ffe5410154973d8635673fa0220b06c13f8b',
};
const TIMEOUT_MS = 120_000;
const dir = path.join(process.cwd(), 'generated', 'encoder');
const sha256 = (data: Uint8Array) => createHash('sha256').update(data).digest('hex');

async function fetchFile(name: string, hash: string): Promise<void> {
  const target = path.join(dir, name);
  if (existsSync(target) && sha256(readFileSync(target)) === hash) return;
  const res = await fetch(`${BASE}/${name}`, {signal: AbortSignal.timeout(TIMEOUT_MS)});
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  const data = new Uint8Array(await res.arrayBuffer());
  if (sha256(data) !== hash) throw new Error(`${name}: checksum does not match`);
  writeFileSync(`${target}.part`, data);
  renameSync(`${target}.part`, target);
}

if (/^(off|0|false|no)$/i.test(process.env.LEMMA_ENCODER ?? '')) {
  console.log('encoder: off (LEMMA_ENCODER)');
} else {
  try {
    mkdirSync(dir, {recursive: true});
    await Promise.all(Object.entries(FILES).map(([name, hash]) => fetchFile(name, hash)));
    console.log('encoder: ready');
  } catch (error) {
    const {message, cause} = error as Error;
    const reason = cause instanceof Error ? cause.message : message;
    console.warn(`encoder: not available, search will use the sparse index alone (${reason})`);
  }
}
