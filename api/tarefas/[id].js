import { db } from '../db.js';

export default async function handler(req, res) {
  const { id } = req.query;

  if (req.method === 'PUT') {
    const { categoria_id, titulo, descricao, prioridade, status, prazo, tempo_minutos } = req.body;
    try {
      const atual = await db.execute({
        sql: 'SELECT status, concluidoEm FROM tarefas WHERE id = ?',
        args: [id]
      });
      const tarefaAtual = atual.rows[0];
      
      if (!tarefaAtual) {
        return res.status(404).json({ erro: 'Tarefa não encontrada.' });
      }
      
      let novoConcluidoEm = tarefaAtual.concluidoEm;
      
      if (status === 'concluida' && tarefaAtual.status !== 'concluida') {
        novoConcluidoEm = new Date().toISOString();
      } else if (status !== 'concluida') {
        novoConcluidoEm = null;
      }

      await db.execute({
        sql: `UPDATE tarefas SET categoria_id = ?, titulo = ?, descricao = ?, prioridade = ?, status = ?, prazo = ?, tempo_minutos = ?, concluidoEm = ? WHERE id = ?`,
        args: [categoria_id || null, titulo, descricao || '', prioridade, status, prazo || null, tempo_minutos || 0, novoConcluidoEm, id]
      });
      res.json({ mensagem: 'Tarefa atualizada!' });
    } catch (erro) {
      res.status(500).json({ erro: 'Erro ao atualizar tarefa.' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      await db.execute({ sql: 'DELETE FROM tarefas WHERE id = ?', args: [id] });
      res.json({ mensagem: 'Tarefa excluída!' });
    } catch (erro) {
      res.status(500).json({ erro: 'Erro ao excluir tarefa.' });
    }
  }
}