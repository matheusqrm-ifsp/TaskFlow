import { db } from './db.js';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  
  const { email, senha } = req.body;
  
  try {
    const result = await db.execute({
      sql: 'SELECT * FROM usuarios WHERE email = ?',
      args: [email]
    });
    const usuario = result.rows[0];
    
    if (!usuario) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    }
    
    if (usuario.status === 'inativo') {
      return res.status(403).json({ erro: 'Conta inativa. Contate o administrador.' });
    }
    
    const senhaValida = await bcrypt.compare(senha, usuario.senhaHash);
    if (!senhaValida) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    }
    
    res.json({ 
      usuario: { id: usuario.id, nome: usuario.nome, perfil: usuario.perfil } 
    });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro interno no servidor.' });
  }
}