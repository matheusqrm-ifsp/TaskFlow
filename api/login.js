import { db } from './db.js';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch (e) {
      return res.status(400).json({ erro: 'Formato de dados inválido.' });
    }
  }

  if (!body) {
    return res.status(400).json({ erro: 'Dados não enviados.' });
  }
  
  const { email, senha } = body;
  
  if (!email || !senha) {
    return res.status(400).json({ erro: 'E-mail e senha são obrigatórios.' });
  }
  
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
    console.error('Erro detalhado no login:', erro);
    res.status(500).json({ erro: 'Erro interno no servidor.', detalhe: erro.message });
  }
}