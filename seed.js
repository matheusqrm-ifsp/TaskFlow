import { db } from './api/db.js';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

async function seed() {
  const email = 'admin@taskflow.com';
  const senhaPura = 'Admin123!';
  
  try {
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
      console.log(`Admin criado com sucesso!\nLogin: ${email}\nSenha: ${senhaPura}`);
    } else {
      console.log('Admin já existe no banco de dados.');
    }
  } catch (erro) {
    console.error('Erro ao criar admin:', erro);
  }
}

seed();