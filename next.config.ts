import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  agentRules: false,
  // Native module used to render scanned PDF pages for transcription.
  serverExternalPackages: ['@napi-rs/canvas'],
  // The Rust text core and the question encoder are read from disk at run time
  // (lib/native/core.ts, lib/rag/encoder.ts), so serverless bundles must include
  // them explicitly. So must the ONNX runtime's shared library, which its addon
  // opens by itself: only this platform's copy, since each is 25 to 50 MB.
  outputFileTracingIncludes: {
    '/api/ask': [
      './generated/encoder/*',
      `./node_modules/onnxruntime-node/bin/napi-v6/${process.platform}/${process.arch}/*`,
    ],
    '/api/**': ['./lib/native/lemmaslop_core.wasm'],
  },
};

export default nextConfig;
