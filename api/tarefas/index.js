import { db } from '../db.js';
import { v4 as uuidv4 } from 'uuid';

export default async function handler(req, res) {
  const usuario_id = req.query.usuario_id;

  if (req.method === 'GET') {
    if (!usuario_id) return res.status(400).json({ erro: 'ID do usuário é obrigatório.' });
    const result = await db.execute({
      sql: `SELECT t.*, c.nome as categoria_nome, c.cor as categoria_cor 
            FROM tarefas t 
            LEFT JOIN categorias c ON t.categoria_id = c.id 
            WHERE t.usuario_id = ? 
            ORDER BY t.criadoEm DESC`,
      args: [usuario_id]
    });
    return res.json({ tarefas: result.rows });
  }

  if (req.method === 'POST') {
    const { usuario_id, categoria_id, titulo, descricao, prioridade, status, prazo, tempo_minutos } = req.body;
    try {
      const id = uuidv4();
      await db.execute({
        sql: `INSERT INTO tarefas (id, usuario_id, categoria_id, titulo, descricao, prioridade, status, prazo, tempo_minutos) 
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [id, usuario_id, categoria_id || null, titulo, descricao || '', prioridade, status, prazo || null, tempo_minutos || 0]
      });
      res.status(201).json({ mensagem: 'Tarefa criada!', id });
    } catch (erro) {
      res.status(500).json({ erro: 'Erro ao criar tarefa.' });
    }
  }
}