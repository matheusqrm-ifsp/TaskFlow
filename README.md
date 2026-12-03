Aqui está o `README.md` completamente atualizado para refletir a nova arquitetura full-stack (Vercel + Turso + SQLite), a implementação dos módulos de tarefas, relatórios, o uso do Bcrypt e as instruções corretas para rodar e fazer o deploy do projeto.

***

# 📋 TaskFlow — Sistema de Gestão de Tarefas

O **TaskFlow** é um sistema web completo para organização de tarefas e gestão de usuários. Desenvolvido como projeto acadêmico, o sistema evoluiu de um protótipo front-end para uma aplicação full-stack com banco de dados relacional em nuvem e criptografia real de senhas.

**Tecnologias:** HTML5 · CSS3 · JavaScript (ES6+) · Bootstrap 5.3 · Node.js · SQLite (Turso) · Bcrypt
**Hospedagem:** Vercel (Frontend + Serverless Functions)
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
- **Cadastro Público:** Criação de conta com validação de e-mail único e senha forte. A senha é criptografada no servidor via `bcrypt` antes de ser salva.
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
  - Estatísticas visuais (gráficos de barra) da distribuição por status e prioridade.
- **Meus Dados:** Edição de perfil e alteração de senha (exige a senha antiga).

### 🛠️ Área Administrativa
- **Cadastro de Usuários:** Criação de contas definindo perfil e status.
- **Gerenciamento de Usuários:**
  - Listagem com avatar, busca por nome/e-mail, filtros (perfil/status) e ordenação.
  - Consulta detalhada e edição de qualquer usuário.
  - Exclusão segura com modal de confirmação (impede a auto-exclusão).

---

## 🔐 Arquitetura e Segurança

O projeto abandonou o `localStorage` e agora utiliza uma arquitetura cliente-servidor real:

1. **Front-end:** Consome a API RESTful construída com Vercel Serverless Functions.
2. **Banco de Dados:** SQLite distribuído na nuvem via **Turso**, garantindo persistência e baixa latência.
3. **Senhas:** Nunca são salvas em texto puro. O backend utiliza **Bcrypt** (com salt) para gerar hashes irreversíveis.
4. **Isolamento de Dados:** As queries de tarefas e categorias filtram obrigatoriamente pelo `usuario_id`, garantindo que um usuário não acesse dados de outro.

---

## 🚀 Como Executar Localmente

O projeto é dividido entre o front-end e funções serverless simuladas localmente.

### Pré-requisitos
- Node.js (versão 20 ou superior)
- Vercel CLI (`npm i -g vercel`)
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
   Crie um arquivo `.env` na raiz do projeto. Para rodar localmente usando um banco de dados em arquivo, preencha assim:
   ```env
   TURSO_DATABASE_URL="file:local.db"
   TURSO_AUTH_TOKEN=""
   ```

4. **Crie o banco e o usuário Admin (Seed):**
   O script abaixo cria as tabelas e o administrador padrão.
   ```bash
   node --env-file=.env seed.js
   ```
   *(Credenciais geradas: `admin@taskflow.com` / `Admin123!`)*

5. **Inicie o servidor local:**
   ```bash
   npx vercel dev
   ```

6. **Acesse no navegador:**
   Abra `http://localhost:3000`.

---

## ☁️ Como Fazer o Deploy em Produção (Vercel + Turso)

O projeto foi desenhado para ser hospedado na Vercel, utilizando o Turso como banco de dados.

1. **Crie o banco no Turso:**
   Instale a integração do Turso no painel da Vercel (*Marketplace > Storage*). Isso criará o banco e injetará automaticamente as variáveis `TURSO_DATABASE_URL` e `TURSO_AUTH_TOKEN` no seu projeto.

2. **Popule o banco em produção:**
   Para criar as tabelas e o admin na nuvem, altere temporariamente o seu `.env` local com as credenciais do Turso Cloud (obtidas no painel da Vercel) e rode:
   ```bash
   node --env-file=.env seed.js
   ```
   Após rodar, volte o `.env` para `file:local.db` para continuar testando localmente.

3. **Faça o Deploy:**
   Envie o código para o GitHub e conecte o repositório na Vercel, ou rode:
   ```bash
   npx vercel --prod
   ```

---

## 📁 Estrutura do Projeto

```text
TaskFlow/
├── api/                    # Backend (Vercel Serverless Functions)
│   ├── categorias/         # CRUD de categorias
│   ├── tarefas/            # CRUD de tarefas e cálculo de tempo
│   ├── usuarios/           # Gestão de usuários e perfil
│   ├── db.js               # Conexão com SQLite/Turso e criação de tabelas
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
