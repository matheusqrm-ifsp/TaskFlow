import { createClient } from "@libsql/client";

const db = createClient({
  url: process.env.TURSO_DATABASE_URL || "file:local.db",
  authToken: process.env.TURSO_AUTH_TOKEN,
});

db.execute(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    dataNascimento TEXT,
    senhaHash TEXT NOT NULL,
    perfil TEXT NOT NULL DEFAULT 'usuario',
    status TEXT NOT NULL DEFAULT 'ativo',
    criadoEm TEXT DEFAULT CURRENT_TIMESTAMP,
    atualizadoEm TEXT DEFAULT CURRENT_TIMESTAMP
  )
`).catch(console.error);

export { db };