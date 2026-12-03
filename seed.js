import { db } from './api/db.js';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

async function seed() {
  console.log('Conectando ao banco:', process.env.TURSO_DATABASE_URL ? 'Turso Cloud' : 'Local.db');
  
  try {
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

    const email = 'admin@taskflow.com';
    const senhaPura = 'Admin123!';
    
    const check = await db.execute({
      sql: 'SELECT id FROM usuarios WHERE email = ?',
      args: [email]
    });

    if (check.rows.length === 0) {
      const senhaHash = await bcrypt.hash(senhaPura, 10);
      await db.execute({
        sql: `INSERT INTO usuarios (id, nome, email, senhaHash, perfil, status) 
              VALUES (?, ?, ?, ?, 'admin', 'ativo')`,
        args: [uuidv4(), 'Administrador', email, senhaHash]
      });
      console.log(`✅ Admin criado com sucesso!\nLogin: ${email}\nSenha: ${senhaPura}`);
    } else {
      console.log('ℹ️ Admin já existe neste banco de dados.');
    }
  } catch (erro) {
    console.error('❌ Erro ao rodar o seed:', erro);
  }
}

seed();