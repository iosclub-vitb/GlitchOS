/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_APP_MODE: 'admin' | 'participant'
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}
