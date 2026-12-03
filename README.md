# 📋 TaskFlow — Sistema de Gestão de Tarefas

O **TaskFlow** é um sistema web completo para organização de tarefas e gestão de usuários. Desenvolvido como projeto acadêmico, o sistema evoluiu de um protótipo front-end para uma aplicação full-stack com banco de dados relacional e criptografia real de senhas.

**Tecnologias:** HTML5 · CSS3 · JavaScript (ES6+) · Bootstrap 5.3 · Node.js · SQLite · Bcrypt
**Licença:** MIT

---

## 📸 Visão Geral

O sistema possui dois perfis de acesso com regras bem definidas:

| Perfil | Permissões |
| :--- | :--- |
| 👤 **Usuário** | Gerencia suas próprias tarefas, categorias, prazos e tempo. Acessa seu dashboard de lembretes, relatórios de produtividade e edita seus dados. |
| 🛠️ **Administrador** | Possui controle total sobre a gestão de usuários do sistema (criar, consultar, editar, excluir e inativar contas). |

---

## ✨ Funcionalidades

### 🌐 Área Pública (sem login)
- **Tela Inicial:** Apresentação do sistema com botões de ação dinâmicos.
- **Cadastro Público:** Criação de conta com validação de e-mail único e senha forte. A senha é criptografada antes de ser salva no banco.
- **Login:** Autenticação segura com bloqueio de contas inativas.

### 👤 Área do Usuário
- **Dashboard (Tarefas a Vencer):** Painel com contadores de tarefas e uma seção de "Lembretes" que lista automaticamente as tarefas com prazo para os próximos 3 dias.
- **Minhas Tarefas (CRUD):**
  - Criação de tarefas com Título, Descrição, Prazo e Tempo Dedicado.
  - Organização por **Categorias** (com cores personalizadas).
  - Definição de **Prioridade** (Baixa, Média, Alta).
  - Gerenciamento de **Status** (Pendente, Em Andamento, Concluída).
- **Relatórios e Produtividade:**
  - Cálculo do Tempo Total e Tempo Médio dedicado às tarefas.
  - Relatório de Cumprimento de Prazos (tarefas entregues no prazo vs. atrasadas).
  - Estatísticas visuais da distribuição de tarefas por status e prioridade.
- **Meus Dados:** Edição de perfil e alteração de senha (exige a senha antiga).

### 🛠️ Área Administrativa
- **Cadastro de Usuários:** Criação de contas definindo perfil e status.
- **Gerenciamento de Usuários:**
  - Listagem com avatar, busca por nome/e-mail, filtros (perfil/status) e ordenação.
  - Consulta detalhada e edição de qualquer usuário.
  - Exclusão segura com modal de confirmação (impede a auto-exclusão).

---

## 🔐 Arquitetura e Segurança

O projeto utiliza uma arquitetura cliente-servidor real, substituindo o armazenamento local do navegador por um banco de dados relacional:

1. **Front-end:** Consome uma API RESTful construída com Node.js.
2. **Banco de Dados:** Utiliza SQLite para persistência de dados estruturados (usuários, tarefas, categorias).
3. **Senhas:** Nunca são salvas em texto puro. O backend utiliza **Bcrypt** para gerar hashes seguros e irreversíveis.
4. **Isolamento de Dados:** As consultas de tarefas e categorias filtram obrigatoriamente pelo `usuario_id`, garantindo que um usuário não acesse dados de outro.

---

## 🚀 Como Executar Localmente

### Pré-requisitos
- Node.js (versão 20 ou superior)
- Git

### Passos para rodar

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/matheusqrm-ifsp/TaskFlow.git
   cd TaskFlow
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente (`.env`):**
   Crie um arquivo `.env` na raiz do projeto para apontar para o banco de dados local:
   ```env
   TURSO_DATABASE_URL="file:local.db"
   TURSO_AUTH_TOKEN=""
   ```

4. **Crie o banco e o usuário Admin (Seed):**
   O script abaixo cria as tabelas no arquivo `local.db` e insere o administrador padrão.
   ```bash
   node --env-file=.env seed.js
   ```
   *(Credenciais geradas: `admin@taskflow.com` / `Admin123!`)*

5. **Inicie o servidor local:**
   ```bash
   npm run dev
   ```
   *(ou utilize o comando de execução de ambiente de desenvolvimento configurado no seu `package.json`)*

6. **Acesse no navegador:**
   Abra `http://localhost:3000`.

---

## 📁 Estrutura do Projeto

```text
TaskFlow/
├── api/                    # Backend (Controladores e Rotas)
│   ├── categorias/         # CRUD de categorias
│   ├── tarefas/            # CRUD de tarefas e cálculo de tempo
│   ├── usuarios/           # Gestão de usuários e perfil
│   ├── db.js               # Conexão com SQLite e criação de tabelas
│   ├── login.js            # Rota de autenticação (Bcrypt)
│   └── registrar.js        # Rota de cadastro público
├── .env                    # Variáveis locais (ignorado no Git)
├── index.html              # SPA (Estrutura de todas as telas)
├── style.css               # Estilos customizados (complemento ao Bootstrap)
├── script.js               # Lógica do Frontend (Fetch API, DOM, cálculos)
├── seed.js                 # Script para popular o Admin inicial
├── package.json            # Dependências do projeto
└── README.md               # Documentação
```

---

## 🗺️ Status do Cronograma (EAP)

Conforme o documento de Gerenciamento do Cronograma do projeto:

- ✅ **1.2.x a 1.3.x:** Requisitos, Arquitetura e Modelagem de Dados.
- ✅ **1.4.x:** Cadastro e Gerenciamento de Usuários.
- ✅ **1.5.x:** Cadastro de Tarefas, Categorias, Prioridades, Prazos e Status.
- ✅ **1.6.x:** Controle de Prazos e Lembretes (Implementados via Dashboard).
- ✅ **1.7.x:** Registro de Tempo e Indicadores de Produtividade.
- ✅ **1.8.x:** Relatórios de Cumprimento de Prazos e Estatísticas.
- 🕒 **Próximos passos:** Testes de aceitação (1.9.x), Manual do Usuário (1.11.x).

---

## 👥 Autores

| Nome | Função | Contato |
| :--- | :--- | :--- |
| **Hugo Renato Alonso Camargo Penteado** | Desenvolvimento | hugo.camargo@aluno.ifsp.edu.br |
| **José Gabriel Secundino Branco** | Líder Técnico e Desenvolvimento | josesantistabranco@gmail.com |
| **Matheus Queiroz Ribeiro Moraes** | Gestor e Desenvolvimento | queiroz.matheus@aluno.ifsp.edu.br |

<p align="center">Feito com 💙 para organizar o seu dia a dia.</p>
