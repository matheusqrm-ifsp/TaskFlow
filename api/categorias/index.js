import { db } from '../db.js';
import { v4 as uuidv4 } from 'uuid';

export default async function handler(req, res) {
  const usuario_id = req.query.usuario_id;

  if (req.method === 'GET') {
    if (!usuario_id) return res.status(400).json({ erro: 'ID do usuário é obrigatório.' });
    const result = await db.execute({
      sql: 'SELECT * FROM categorias WHERE usuario_id = ? ORDER BY nome ASC',
      args: [usuario_id]
    });
    return res.json({ categorias: result.rows });
  }

  if (req.method === 'POST') {
    const { usuario_id, nome, cor } = req.body;
    try {
      const id = uuidv4();
      await db.execute({
        sql: 'INSERT INTO categorias (id, usuario_id, nome, cor) VALUES (?, ?, ?, ?)',
        args: [id, usuario_id, nome, cor || '#0d6efd']
      });
      res.status(201).json({ mensagem: 'Categoria criada!', id });
    } catch (erro) {
      res.status(500).json({ erro: 'Erro ao criar categoria.' });
    }
  }
}