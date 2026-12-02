import { db } from '../../db.js';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  if (req.method !== 'PUT') return res.status(405).end();
  
  const { id } = req.query;
  const { senhaAtual, senhaNova } = req.body;

  try {
    const result = await db.execute({
      sql: 'SELECT senhaHash FROM usuarios WHERE id = ?',
      args: [id]
    });
    
    const usuario = result.rows[0];
    if (!usuario) return res.status(404).json({ erro: 'Usuário não encontrado.' });

    const valido = await bcrypt.compare(senhaAtual, usuario.senhaHash);
    if (!valido) return res.status(401).json({ erro: 'Senha atual incorreta.' });

    const novoHash = await bcrypt.hash(senhaNova, 10);
    
    await db.execute({
      sql: 'UPDATE usuarios SET senhaHash = ?, atualizadoEm = CURRENT_TIMESTAMP WHERE id = ?',
      args: [novoHash, id]
    });

    res.json({ mensagem: 'Senha alterada com sucesso!' });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao alterar a senha.' });
  }
}