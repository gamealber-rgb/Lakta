/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_APP_NAME: string;
  readonly VITE_USE_ADMIN_API?: string;
  readonly VITE_REQUIRE_HTTPS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
