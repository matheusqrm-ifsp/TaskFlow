import { db } from './db.js';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { nome, email, dataNascimento, senha } = req.body;

  try {
    const check = await db.execute({
      sql: 'SELECT id FROM usuarios WHERE email = ?',
      args: [email]
    });
    
    if (check.rows.length > 0) {
      return res.status(400).json({ erro: 'Este e-mail já está cadastrado.' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);
    const id = uuidv4();

    await db.execute({
      sql: `INSERT INTO usuarios (id, nome, email, dataNascimento, senhaHash, perfil, status) 
            VALUES (?, ?, ?, ?, ?, 'usuario', 'ativo')`,
      args: [id, nome, email, dataNascimento || '', senhaHash]
    });

    res.status(201).json({ mensagem: 'Cadastro realizado com sucesso!' });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao cadastrar usuário.' });
  }
}