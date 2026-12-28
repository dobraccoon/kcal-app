/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_SINGLE_USER?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
