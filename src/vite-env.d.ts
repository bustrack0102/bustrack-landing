/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_GENAI_BASE_URL?: string;
  readonly VITE_ENABLE_DEMO_AUTH?: string;
  readonly VITE_ADMIN_USERNAMES?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
