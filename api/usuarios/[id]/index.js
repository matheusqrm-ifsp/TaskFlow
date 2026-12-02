import { db } from '../../db.js';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  const { id } = req.query;

  if (req.method === 'GET') {
    const result = await db.execute({
      sql: 'SELECT id, nome, email, dataNascimento, perfil, status FROM usuarios WHERE id = ?',
      args: [id]
    });
    if (result.rows.length === 0) return res.status(404).json({ erro: 'Usuário não encontrado.' });
    return res.json({ usuario: result.rows[0] });
  }

  if (req.method === 'PUT') {
    const { nome, email, dataNascimento, perfil, status, senha } = req.body;

    try {
      let sql = `UPDATE usuarios SET nome = ?, email = ?, dataNascimento = ?, perfil = ?, status = ?, atualizadoEm = CURRENT_TIMESTAMP`;
      let args = [nome, email, dataNascimento || '', perfil, status];

      if (senha) {
        const senhaHash = await bcrypt.hash(senha, 10);
        sql += `, senhaHash = ?`;
        args.push(senhaHash);
      }

      sql += ` WHERE id = ?`;
      args.push(id);

      await db.execute({ sql, args });
      res.json({ mensagem: 'Usuário atualizado com sucesso!' });
    } catch (erro) {
      res.status(500).json({ erro: 'Erro ao atualizar usuário.' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      await db.execute({ sql: 'DELETE FROM usuarios WHERE id = ?', args: [id] });
      res.json({ mensagem: 'Usuário excluído com sucesso!' });
    } catch (erro) {
      res.status(500).json({ erro: 'Erro ao excluir usuário.' });
    }
  }
}