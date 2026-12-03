import { createClient } from "@libsql/client";
import { createClient as createWebClient } from "@libsql/client/web";

const url = process.env.TURSO_DATABASE_URL || "file:local.db";
const authToken = process.env.TURSO_AUTH_TOKEN;

const db = url.startsWith("file:") 
  ? createClient({ url, authToken }) 
  : createWebClient({ url, authToken });

async function initDB() {
  await db.execute(`PRAGMA foreign_keys = ON;`);
  await db.execute(`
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
  `);
  await db.execute(`
    CREATE TABLE IF NOT EXISTS categorias (
      id TEXT PRIMARY KEY,
      usuario_id TEXT NOT NULL,
      nome TEXT NOT NULL,
      cor TEXT DEFAULT '#0d6efd',
      criadoEm TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
    )
  `);
  await db.execute(`
    CREATE TABLE IF NOT EXISTS tarefas (
      id TEXT PRIMARY KEY,
      usuario_id TEXT NOT NULL,
      categoria_id TEXT,
      titulo TEXT NOT NULL,
      descricao TEXT,
      prioridade TEXT NOT NULL DEFAULT 'media',
      status TEXT NOT NULL DEFAULT 'pendente',
      prazo TEXT,
      tempo_minutos INTEGER DEFAULT 0,
      criadoEm TEXT DEFAULT CURRENT_TIMESTAMP,
      concluidoEm TEXT,
      FOREIGN KEY(usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
      FOREIGN KEY(categoria_id) REFERENCES categorias(id) ON DELETE SET NULL
    )
  `);
}

initDB().catch(console.error);

export { db };