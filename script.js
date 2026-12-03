(function () {
  'use strict';

  const SESSION_KEY = 'taskflow_sessao_v1';
  
  const PERFIS = [
    { valor: 'usuario', rotulo: 'Usuário' },
    { valor: 'admin',   rotulo: 'Administrador' }
  ];

  const STATUS = [
    { valor: 'ativo',   rotulo: 'Ativo' },
    { valor: 'inativo', rotulo: 'Inativo' }
  ];

  let usuarios = [];
  let tarefas = [];
  let categorias = [];
  let sessao = null;
  let idEmEdicao = null;
  let idParaExcluir = null;
  let idDetalheAtual = null;
  let idTarefaEmEdicao = null;
  let tipoExclusao = null;

  const filtros = { busca: '', perfil: 'todos', status: 'todos', ordem: 'recentes' };
  const filtrosTarefas = { busca: '', status: 'todos', prioridade: 'todos' };

  const $  = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const formCadastroPublico = $('#form-cadastro-publico');
  const formCadastro        = $('#form-cadastro');
  const formEdicao          = $('#form-edicao');
  const formLogin           = $('#form-login');
  const formMeusDados       = $('#form-meus-dados');
  const formAlterarSenha    = $('#form-alterar-senha');
  const formTarefa          = $('#form-tarefa');
  const formCategoria       = $('#form-categoria');

  const tbodyUsuarios = $('#tbody-usuarios');
  const tbodyTarefas = $('#tbody-tarefas');
  const estadoVazio   = $('#estado-vazio');
  const estadoVazioTarefas = $('#estado-vazio-tarefas');
  const contador      = $('#contador');
  const toastArea     = $('#toast-area');

  const selectCadPerfil    = $('#cad-perfil');
  const selectCadStatus    = $('#cad-status');
  const selectEdiPerfil    = $('#edi-perfil');
  const selectEdiStatus    = $('#edi-status');
  const selectFiltroPerfil = $('#filtro-perfil');
  const selectFiltroStatus = $('#filtro-status');
  const selectTarCategoria = $('#tar-categoria');
  const inputBusca         = $('#busca');
  const selectOrdenacao    = $('#ordenacao');
  const inputBuscaTarefa   = $('#busca-tarefa');
  const selectFiltroStatusTarefa = $('#filtro-status-tarefa');
  const selectFiltroPrioridadeTarefa = $('#filtro-prioridade-tarefa');

  let modalEdicao, modalDetalhe, modalConfirmar, modalTarefa, modalCategoria;

  function iniciais(nome) {
    const partes = nome.trim().split(/\s+/).filter(Boolean);
    if (!partes.length) return '?';
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
  }

  function formatarData(iso) {
    if (!iso) return '—';
    const d = new Date(iso.length <= 10 ? iso + 'T00:00:00' : iso);
    return isNaN(d) ? '—' : d.toLocaleDateString('pt-BR');
  }

  function formatarDataHora(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    return isNaN(d) ? '—' : d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  }

  function formatarTempoMinutos(minutos) {
    if (!minutos || minutos === 0) return '0h 0m';
    const h = Math.floor(minutos / 60);
    const m = minutos % 60;
    return `${h}h ${m}m`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }

  const rotuloPerfil = (v) => (PERFIS.find(x => x.valor === v) || {}).rotulo || v;
  const rotuloStatus = (v) => (STATUS.find(x => x.valor === v) || {}).rotulo || v;
  const rotuloPrioridade = (v) => ({ baixa: 'Baixa', media: 'Média', alta: 'Alta' }[v] || v);
  const rotuloStatusTarefa = (v) => ({ pendente: 'Pendente', em_andamento: 'Em Andamento', concluida: 'Concluída' }[v] || v);

  function carregarSessao() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      sessao = raw ? JSON.parse(raw) : null;
    } catch {
      sessao = null;
    }
  }

  function salvarSessao() {
    if (sessao) sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessao));
    else        sessionStorage.removeItem(SESSION_KEY);
  }

  function toast(tipo, mensagem, detalhe) {
    const cores  = { sucesso: 'text-bg-success', erro: 'text-bg-danger', aviso: 'text-bg-warning', info: 'text-bg-info' };
    const icones = { sucesso: '✅', erro: '⛔', aviso: '⚠️', info: 'ℹ️' };

    const el = document.createElement('div');
    el.className = 'toast align-items-center border-0 ' + (cores[tipo] || cores.info);
    el.setAttribute('role', 'alert');
    el.innerHTML =
      '<div class="d-flex">' +
        '<div class="toast-body">' +
          '<span class="me-2">' + (icones[tipo] || icones.info) + '</span>' +
          '<strong>' + escapeHtml(mensagem) + '</strong>' +
          (detalhe ? '<div class="small opacity-75">' + escapeHtml(detalhe) + '</div>' : '') +
        '</div>' +
        '<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Fechar"></button>' +
      '</div>';

    toastArea.appendChild(el);
    const t = new bootstrap.Toast(el, { delay: 3400 });
    t.show();
    el.addEventListener('hidden.bs.toast', () => el.remove());
  }

  function popularSelect(select, opcoes, incluirTodos, placeholder) {
    if (!select) return;
    const valorAtual = select.value;
    select.innerHTML = '';
    if (placeholder) {
      const opt = document.createElement('option');
      opt.value = ''; opt.textContent = placeholder; opt.disabled = true; opt.selected = true;
      select.appendChild(opt);
    }
    if (incluirTodos) {
      const opt = document.createElement('option');
      opt.value = 'todos'; opt.textContent = 'Todos';
      select.appendChild(opt);
    }
    opcoes.forEach(op => {
      const opt = document.createElement('option');
      opt.value = op.valor; opt.textContent = op.rotulo;
      select.appendChild(opt);
    });
    if (valorAtual) select.value = valorAtual;
  }

  function inicializarSelects() {
    popularSelect(selectCadPerfil, PERFIS, false, 'Selecione um perfil');
    popularSelect(selectCadStatus, STATUS, false, 'Selecione um status');
    popularSelect(selectEdiPerfil, PERFIS, false, null);
    popularSelect(selectEdiStatus, STATUS, false, null);
    popularSelect(selectFiltroPerfil, PERFIS, true, null);
    popularSelect(selectFiltroStatus, STATUS, true, null);
    selectFiltroPerfil.value = 'todos';
    selectFiltroStatus.value = 'todos';
  }

  const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const REGEX_NOME  = /^[A-Za-zÀ-ÖØ-öø-ÿ' ]+$/;

  function limparErros(form) {
    if (!form) return;
    form.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
    form.querySelectorAll('.invalid-feedback').forEach(el => (el.textContent = ''));
  }

  function exibirErro(form, campo, mensagem) {
    const input = form.querySelector('[name="' + campo + '"]');
    if (!input) return false;
    input.classList.add('is-invalid');
    const erro = form.querySelector('.invalid-feedback[data-error-for="' + campo + '"]');
    if (erro) erro.textContent = mensagem;
    return false;
  }

  function validarNome(valor, form) {
    const v = valor.trim();
    if (!v) return exibirErro(form, 'nome', 'Informe o nome completo.');
    if (v.length < 3) return exibirErro(form, 'nome', 'O nome deve ter ao menos 3 caracteres.');
    if (!REGEX_NOME.test(v)) return exibirErro(form, 'nome', 'O nome deve conter apenas letras e espaços.');
    return true;
  }

  function validarEmail(valor, form, idIgnorado) {
    const v = valor.trim().toLowerCase();
    if (!v) return exibirErro(form, 'email', 'Informe o e-mail.');
    if (!REGEX_EMAIL.test(v)) return exibirErro(form, 'email', 'Informe um e-mail válido.');
    if (usuarios.some(u => u.email.toLowerCase() === v && u.id !== idIgnorado))
      return exibirErro(form, 'email', 'Este e-mail já está cadastrado.');
    return true;
  }

  function validarNascimento(valor, form) {
    if (!valor) return true;
    const d = new Date(valor + 'T00:00:00');
    if (isNaN(d)) return exibirErro(form, 'dataNascimento', 'Data inválida.');
    const hoje = new Date();
    if (d > hoje) return exibirErro(form, 'dataNascimento', 'A data não pode ser futura.');
    return true;
  }

  function validarSenha(valor, form, obrigatoria) {
    if (!valor) return obrigatoria ? exibirErro(form, 'senha', 'Informe uma senha.') : true;
    if (valor.length < 8) return exibirErro(form, 'senha', 'A senha deve ter no mínimo 8 caracteres.');
    if (!/[A-Za-zÀ-ÿ]/.test(valor)) return exibirErro(form, 'senha', 'A senha deve conter ao menos uma letra.');
    if (!/\d/.test(valor)) return exibirErro(form, 'senha', 'A senha deve conter ao menos um número.');
    return true;
  }

  function validarConfirmacao(valor, senha, form) {
    if (!valor) return exibirErro(form, 'confirmacaoSenha', 'Confirme a senha.');
    if (valor !== senha) return exibirErro(form, 'confirmacaoSenha', 'As senhas não coincidem.');
    return true;
  }

  function renderizarHome() {
    const titulo = $('#home-titulo');
    const sub    = $('#home-subtitulo');
    const acoes  = $('#home-acoes');
    if (!titulo || !sub || !acoes) return;

    if (!sessao) {
      titulo.textContent = 'Bem-vindo ao TaskFlow';
      sub.textContent    = 'Organize suas tarefas de forma simples, clara e produtiva.';
      acoes.innerHTML =
        '<button type="button" class="btn btn-primary btn-lg px-4" data-view="cadastro-publico">Cadastrar</button>' +
        '<button type="button" class="btn btn-outline-primary btn-lg px-4" data-view="login">Entrar</button>';
      return;
    }

    const primeiroNome = sessao.nome.split(' ')[0];

    if (sessao.perfil === 'admin') {
      titulo.textContent = 'Bem-vindo(a), ' + primeiroNome + '!';
      sub.textContent    = 'Acesse os módulos administrativos abaixo.';
      acoes.innerHTML =
        '<button type="button" class="btn btn-primary btn-lg px-4" data-view="gerenciamento">Gerenciar Usuários</button>' +
        '<button type="button" class="btn btn-outline-primary btn-lg px-4" data-view="cadastro">Cadastrar Usuário</button>';
    } else {
      titulo.textContent = 'Bem-vindo(a), ' + primeiroNome + '!';
      sub.textContent    = 'Acesse sua área pessoal para gerenciar suas informações e tarefas.';
      acoes.innerHTML =
        '<button type="button" class="btn btn-primary btn-lg px-4" data-view="tarefas">Minhas Tarefas</button>' +
        '<button type="button" class="btn btn-outline-primary btn-lg px-4" data-view="relatorios">Ver Relatórios</button>';
    }
  }

  function atualizarNav() {
    const logado  = !!sessao;
    const isAdmin = logado && sessao.perfil === 'admin';

    $$('[data-nav]').forEach(el => {
      const nav = el.dataset.nav;
      let visivel = false;

      if (!logado) {
        visivel = ['home', 'cadastro-publico', 'login'].includes(nav);
      } else if (isAdmin) {
        visivel = ['home', 'cadastro', 'gerenciamento'].includes(nav);
      } else {
        visivel = ['home', 'area-usuario', 'tarefas', 'relatorios', 'meus-dados'].includes(nav);
      }
      el.classList.toggle('d-none', !visivel);
    });

    const navSessao = $('#nav-sessao');
    if (logado) {
      navSessao.classList.remove('d-none');
      navSessao.classList.add('d-flex');
      $('#nav-username').textContent = sessao.nome;
    } else {
      navSessao.classList.add('d-none');
      navSessao.classList.remove('d-flex');
      $('#nav-username').textContent = '';
    }

    renderizarHome();

    $$('.nav-link').forEach(b => b.classList.remove('active'));
    const atual = document.querySelector('.view:not([hidden])');
    if (atual) {
      const navAtual = document.querySelector('[data-view="' + atual.id.replace('view-', '') + '"]');
      if (navAtual) navAtual.classList.add('active');
    }
  }

  async function trocarView(nome) {
    if (sessao && ['login', 'cadastro-publico'].includes(nome)) {
      nome = sessao.perfil === 'admin' ? 'gerenciamento' : 'area-usuario';
    }

    if (['cadastro', 'gerenciamento'].includes(nome)) {
      if (!sessao || sessao.perfil !== 'admin') {
        toast('erro', 'Acesso restrito a administradores.');
        nome = sessao ? 'area-usuario' : 'home';
      }
    }

    if (['area-usuario', 'meus-dados', 'tarefas', 'relatorios'].includes(nome) && !sessao) {
      nome = 'login';
    }

    if (['meus-dados', 'tarefas', 'area-usuario', 'relatorios'].includes(nome) && sessao && sessao.perfil === 'admin') {
      nome = 'gerenciamento';
    }

    $$('.view').forEach(v => {
      const ativa = v.id === 'view-' + nome;
      v.hidden = !ativa;
    });

    if (nome === 'meus-dados') await carregarMeusDados();
    if (nome === 'gerenciamento') {
      await carregarUsuarios();
      renderizarTabela();
    }
    if (nome === 'area-usuario') {
      await carregarDashboard();
    }
    if (nome === 'tarefas') {
      await carregarTarefasECategorias();
      renderizarTabelaTarefas();
    }
    if (nome === 'relatorios') {
      await carregarTarefasECategorias();
      renderizarRelatorios();
    }

    atualizarNav();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function abrirSessao(usuario) {
    sessao = { id: usuario.id, nome: usuario.nome, perfil: usuario.perfil };
    salvarSessao();
    atualizarNav();

    if (usuario.perfil === 'admin') {
      trocarView('gerenciamento');
    } else {
      $('#area-nome').textContent = usuario.nome.split(' ')[0];
      trocarView('area-usuario');
    }
  }

  function encerrarSessao() {
    sessao = null;
    salvarSessao();
    trocarView('home');
    atualizarNav();
    toast('info', 'Você saiu da sua conta.');
  }

  async function submeterCadastroPublico(e) {
    e.preventDefault();
    limparErros(formCadastroPublico);
    const { nome, email, dataNascimento, senha, confirmacaoSenha } = formCadastroPublico;

    let valido = true;
    valido = validarNome(nome.value, formCadastroPublico) && valido;
    valido = validarEmail(email.value, formCadastroPublico, null) && valido;
    valido = validarNascimento(dataNascimento.value, formCadastroPublico) && valido;
    valido = validarSenha(senha.value, formCadastroPublico, true) && valido;
    valido = validarConfirmacao(confirmacaoSenha.value, senha.value, formCadastroPublico) && valido;

    if (!valido) return toast('erro', 'Verifique os campos destacados.');

    try {
      const resposta = await fetch('/api/registrar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: nome.value.trim(),
          email: email.value.trim().toLowerCase(),
          dataNascimento: dataNascimento.value,
          senha: senha.value
        })
      });
      const dados = await resposta.json();
      if (!resposta.ok) return toast('erro', dados.erro || 'Erro ao cadastrar.');

      formCadastroPublico.reset();
      limparErros(formCadastroPublico);
      toast('sucesso', 'Cadastro realizado!', 'Agora faça login.');
      trocarView('login');
      $('#login-email').value = email.value.trim().toLowerCase();
    } catch (erro) {
      toast('erro', 'Erro de conexão.');
    }
  }

  async function submeterCadastroAdmin(e) {
    e.preventDefault();
    limparErros(formCadastro);
    const { nome, email, dataNascimento, senha, confirmacaoSenha, perfil, status } = formCadastro;

    let valido = true;
    valido = validarNome(nome.value, formCadastro) && valido;
    valido = validarEmail(email.value, formCadastro, null) && valido;
    valido = validarNascimento(dataNascimento.value, formCadastro) && valido;
    valido = validarSenha(senha.value, formCadastro, true) && valido;
    valido = validarConfirmacao(confirmacaoSenha.value, senha.value, formCadastro) && valido;

    if (!valido) return toast('erro', 'Verifique os campos.');

    try {
      const resposta = await fetch('/api/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: nome.value.trim(),
          email: email.value.trim().toLowerCase(),
          dataNascimento: dataNascimento.value,
          senha: senha.value,
          perfil: perfil.value,
          status: status.value
        })
      });
      const dados = await resposta.json();
      if (!resposta.ok) return toast('erro', dados.erro || 'Erro ao cadastrar.');

      formCadastro.reset();
      limparErros(formCadastro);
      toast('sucesso', 'Usuário cadastrado!');
      await carregarUsuarios();
      renderizarTabela();
    } catch (erro) {
      toast('erro', 'Erro de conexão.');
    }
  }

  async function submeterLogin(e) {
    e.preventDefault();
    limparErros(formLogin);
    const email = formLogin.email.value.trim().toLowerCase();
    const senha = formLogin.senha.value;

    let valido = true;
    if (!email) { exibirErro(formLogin, 'email', 'Informe o e-mail.'); valido = false; }
    else if (!REGEX_EMAIL.test(email)) { exibirErro(formLogin, 'email', 'E-mail inválido.'); valido = false; }
    if (!senha) { exibirErro(formLogin, 'senha', 'Informe a senha.'); valido = false; }
    if (!valido) return;

    try {
      const resposta = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha })
      });
      const dados = await resposta.json();
      if (!resposta.ok) {
        exibirErro(formLogin, 'senha', dados.erro);
        return toast('erro', 'Falha ao entrar.');
      }
      formLogin.reset();
      limparErros(formLogin);
      abrirSessao(dados.usuario);
      toast('sucesso', 'Bem-vindo(a), ' + dados.usuario.nome.split(' ')[0] + '!');
    } catch (erro) {
      toast('erro', 'Erro de conexão.');
    }
  }

  async function carregarMeusDados() {
    if (!sessao) return;
    try {
      const resposta = await fetch('/api/usuarios/' + sessao.id);
      if (!resposta.ok) return;
      const dados = await resposta.json();
      const u = dados.usuario;
      limparErros(formMeusDados);
      limparErros(formAlterarSenha);
      formMeusDados.nome.value           = u.nome;
      formMeusDados.email.value          = u.email;
      formMeusDados.dataNascimento.value = u.dataNascimento || '';
      formAlterarSenha.reset();
    } catch (erro) {
      toast('erro', 'Erro ao carregar dados.');
    }
  }

  async function submeterMeusDados(e) {
    e.preventDefault();
    if (!sessao) return;
    limparErros(formMeusDados);
    const { nome, email, dataNascimento } = formMeusDados;

    let valido = true;
    valido = validarNome(nome.value, formMeusDados) && valido;
    valido = validarEmail(email.value, formMeusDados, sessao.id) && valido;
    valido = validarNascimento(dataNascimento.value, formMeusDados) && valido;
    if (!valido) return toast('erro', 'Verifique os campos.');

    try {
      const resposta = await fetch('/api/usuarios/' + sessao.id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: nome.value.trim(),
          email: email.value.trim().toLowerCase(),
          dataNascimento: dataNascimento.value,
          perfil: sessao.perfil,
          status: 'ativo'
        })
      });
      if (!resposta.ok) return toast('erro', 'Erro ao salvar.');
      sessao.nome = nome.value.trim();
      salvarSessao();
      $('#area-nome').textContent = sessao.nome.split(' ')[0];
      atualizarNav();
      toast('sucesso', 'Dados atualizados!');
    } catch (erro) {
      toast('erro', 'Erro de conexão.');
    }
  }

  async function submeterAlterarSenha(e) {
    e.preventDefault();
    if (!sessao) return;
    limparErros(formAlterarSenha);
    const { senhaAtual, senhaNova, confirmacaoNova } = formAlterarSenha;

    let valido = true;
    if (!senhaAtual.value) { exibirErro(formAlterarSenha, 'senhaAtual', 'Informe a senha atual.'); valido = false; }
    const sn = senhaNova.value;
    if (!sn) { exibirErro(formAlterarSenha, 'senhaNova', 'Informe a nova senha.'); valido = false; }
    else if (sn.length < 8) { exibirErro(formAlterarSenha, 'senhaNova', 'Mínimo 8 caracteres.'); valido = false; }
    else if (!/[A-Za-zÀ-ÿ]/.test(sn) || !/\d/.test(sn)) { exibirErro(formAlterarSenha, 'senhaNova', 'Use letras e números.'); valido = false; }
    if (!confirmacaoNova.value || confirmacaoNova.value !== sn) { exibirErro(formAlterarSenha, 'confirmacaoNova', 'Senhas não coincidem.'); valido = false; }
    if (!valido) return toast('erro', 'Verifique os campos.');

    try {
      const resposta = await fetch('/api/usuarios/' + sessao.id + '/senha', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senhaAtual: senhaAtual.value, senhaNova: sn })
      });
      const dados = await resposta.json();
      if (!resposta.ok) { exibirErro(formAlterarSenha, 'senhaAtual', dados.erro); return; }
      formAlterarSenha.reset();
      toast('sucesso', 'Senha alterada!');
    } catch (erro) {
      toast('erro', 'Erro de conexão.');
    }
  }

  async function carregarUsuarios() {
    try {
      const resposta = await fetch('/api/usuarios');
      if (resposta.ok) {
        const dados = await resposta.json();
        usuarios = dados.usuarios;
      }
    } catch (erro) {
      toast('erro', 'Erro ao listar usuários.');
    }
  }

  function obterUsuariosFiltrados() {
    const termo = filtros.busca.trim().toLowerCase();
    let lista = usuarios.filter(u => {
      const okBusca  = !termo || u.nome.toLowerCase().includes(termo) || u.email.toLowerCase().includes(termo);
      const okPerfil = filtros.perfil === 'todos' || u.perfil === filtros.perfil;
      const okStatus = filtros.status === 'todos' || u.status === filtros.status;
      return okBusca && okPerfil && okStatus;
    });
    switch (filtros.ordem) {
      case 'antigos':   lista.sort((a, b) => new Date(a.criadoEm) - new Date(b.criadoEm)); break;
      case 'nome-asc':  lista.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')); break;
      case 'nome-desc': lista.sort((a, b) => b.nome.localeCompare(a.nome, 'pt-BR')); break;
      default:          lista.sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm));
    }
    return lista;
  }

  function renderizarTabela() {
    const lista = obterUsuariosFiltrados();
    contador.textContent = lista.length === 1 ? '1 usuário' : lista.length + ' usuários';
    if (!lista.length) {
      tbodyUsuarios.innerHTML = '';
      estadoVazio.hidden = false;
      return;
    }
    estadoVazio.hidden = true;
    const sessaoId = sessao ? sessao.id : null;

    tbodyUsuarios.innerHTML = lista.map(u => {
      const ehProprio = u.id === sessaoId;
      return `
        <tr data-id="${escapeHtml(u.id)}">
          <td class="mono">${escapeHtml(u.id)}</td>
          <td>
            <div class="d-flex align-items-center gap-2">
              <div class="avatar">${escapeHtml(iniciais(u.nome))}</div>
              <div>
                <div class="fw-semibold">${escapeHtml(u.nome)}${ehProprio ? ' <span class="badge text-bg-primary ms-1">você</span>' : ''}</div>
              </div>
            </div>
          </td>
          <td>${escapeHtml(u.email)}</td>
          <td><span class="badge text-bg-light border">${escapeHtml(rotuloPerfil(u.perfil))}</span></td>
          <td><span class="badge text-bg-${u.status === 'ativo' ? 'success' : 'secondary'}">${escapeHtml(rotuloStatus(u.status))}</span></td>
          <td class="text-body-secondary small">${escapeHtml(formatarDataHora(u.criadoEm))}</td>
          <td class="text-end">
            <div class="btn-group btn-group-sm">
              <button type="button" class="btn btn-outline-secondary" data-acao="ver" data-id="${escapeHtml(u.id)}">Ver</button>
              <button type="button" class="btn btn-outline-primary" data-acao="editar" data-id="${escapeHtml(u.id)}">Editar</button>
              <button type="button" class="btn btn-outline-danger" data-acao="excluir" data-id="${escapeHtml(u.id)}" ${ehProprio ? 'disabled' : ''}>Excluir</button>
            </div>
          </td>
        </tr>`;
    }).join('');
  }

  function abrirDetalhe(id) {
    const u = usuarios.find(x => x.id === id);
    if (!u) return;
    idDetalheAtual = id;
    $('#detalhe-corpo').innerHTML = `
      <dl class="detalhe-lista">
        <dt>ID</dt><dd class="mono">${escapeHtml(u.id)}</dd>
        <dt>Nome</dt><dd>${escapeHtml(u.nome)}</dd>
        <dt>E-mail</dt><dd>${escapeHtml(u.email)}</dd>
        <dt>Nascimento</dt><dd>${escapeHtml(u.dataNascimento ? formatarData(u.dataNascimento) : '—')}</dd>
        <dt>Perfil</dt><dd>${escapeHtml(rotuloPerfil(u.perfil))}</dd>
        <dt>Status</dt><dd>${escapeHtml(rotuloStatus(u.status))}</dd>
        <dt>Cadastro</dt><dd>${escapeHtml(formatarDataHora(u.criadoEm))}</dd>
      </dl>`;
    modalDetalhe.show();
  }

  function abrirEdicao(id) {
    const u = usuarios.find(x => x.id === id);
    if (!u) return;
    idEmEdicao = id;
    limparErros(formEdicao);
    $('#edicao-identificador').textContent = 'ID: ' + u.id;
    formEdicao.nome.value = u.nome;
    formEdicao.email.value = u.email;
    formEdicao.dataNascimento.value = u.dataNascimento || '';
    formEdicao.perfil.value = u.perfil;
    formEdicao.status.value = u.status;
    formEdicao.senha.value = '';
    modalEdicao.show();
  }

  async function submeterEdicao(e) {
    e.preventDefault();
    if (!idEmEdicao) return;
    limparErros(formEdicao);
    const { nome, email, dataNascimento, senha, perfil, status } = formEdicao;

    let valido = true;
    valido = validarNome(nome.value, formEdicao) && valido;
    valido = validarEmail(email.value, formEdicao, idEmEdicao) && valido;
    valido = validarNascimento(dataNascimento.value, formEdicao) && valido;
    valido = validarSenha(senha.value, formEdicao, false) && valido;
    if (!valido) return toast('erro', 'Verifique os campos.');

    const ehProprio = sessao && sessao.id === idEmEdicao;
    if (ehProprio && status.value === 'inativo') return toast('erro', 'Você não pode inativar a própria conta.');

    try {
      const resposta = await fetch('/api/usuarios/' + idEmEdicao, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: nome.value.trim(),
          email: email.value.trim().toLowerCase(),
          dataNascimento: dataNascimento.value,
          perfil: perfil.value,
          status: status.value,
          senha: senha.value || undefined
        })
      });
      if (!resposta.ok) return toast('erro', 'Erro ao atualizar.');
      if (ehProprio) {
        sessao.nome = nome.value.trim();
        sessao.perfil = perfil.value;
        salvarSessao();
        atualizarNav();
      }
      modalEdicao.hide();
      toast('sucesso', 'Dados atualizados!');
      await carregarUsuarios();
      renderizarTabela();
    } catch (erro) {
      toast('erro', 'Erro de conexão.');
    }
  }

  function abrirConfirmacaoExclusao(id, tipo = 'usuario') {
    tipoExclusao = tipo;
    if (sessao && sessao.id === id) return toast('aviso', 'Você não pode excluir a própria conta.');
    idParaExcluir = id;
    
    if (tipo === 'tarefa') {
      const t = tarefas.find(x => x.id === id);
      $('#confirmar-texto').innerHTML = 'Excluir a tarefa <strong>' + escapeHtml(t.titulo) + '</strong>?';
    } else {
      const u = usuarios.find(x => x.id === id);
      $('#confirmar-texto').innerHTML = 'Excluir o usuário <strong>' + escapeHtml(u.nome) + '</strong>?';
    }
    modalConfirmar.show();
  }

  async function confirmarExclusao() {
    if (!idParaExcluir) return;
    
    const url = tipoExclusao === 'tarefa' ? '/api/tarefas/' + idParaExcluir : '/api/usuarios/' + idParaExcluir;
    
    try {
      const resposta = await fetch(url, { method: 'DELETE' });
      if (!resposta.ok) return toast('erro', 'Erro ao excluir.');
      
      modalConfirmar.hide();
      toast('sucesso', 'Excluído com sucesso!');
      
      if (tipoExclusao === 'tarefa') {
        await carregarTarefasECategorias();
        renderizarTabelaTarefas();
        if ($('#view-relatorios').hidden === false) renderizarRelatorios();
        if ($('#view-area-usuario').hidden === false) await carregarDashboard();
      } else {
        await carregarUsuarios();
        renderizarTabela();
      }
    } catch (erro) {
      toast('erro', 'Erro de conexão.');
    }
  }

  async function carregarTarefasECategorias() {
    if (!sessao) return;
    try {
      const [resCat, resTar] = await Promise.all([
        fetch('/api/categorias?usuario_id=' + sessao.id),
        fetch('/api/tarefas?usuario_id=' + sessao.id)
      ]);
      if (resCat.ok) categorias = (await resCat.json()).categorias;
      if (resTar.ok) tarefas = (await resTar.json()).tarefas;
      
      popularSelect(selectTarCategoria, categorias.map(c => ({ valor: c.id, rotulo: c.nome })), false, 'Sem categoria');
    } catch (erro) {
      toast('erro', 'Erro ao carregar tarefas.');
    }
  }

  async function carregarDashboard() {
    if (!sessao) return;
    await carregarTarefasECategorias();
    
    const pendentes = tarefas.filter(t => t.status !== 'concluida').length;
    const concluidas = tarefas.filter(t => t.status === 'concluida').length;
    
    $('#dash-total').textContent = tarefas.length;
    $('#dash-pendentes').textContent = pendentes;
    $('#dash-concluidas').textContent = concluidas;

    const hoje = new Date();
    hoje.setHours(0,0,0,0);
    const limite = new Date(hoje);
    limite.setDate(limite.getDate() + 3);

    const aVencer = tarefas.filter(t => {
      if (t.status === 'concluida' || !t.prazo) return false;
      const prazo = new Date(t.prazo + 'T00:00:00');
      return prazo >= hoje && prazo <= limite;
    });

    const lista = $('#lista-a-vencer');
    if (aVencer.length === 0) {
      lista.innerHTML = `<div class="list-group-item text-center text-success py-4">✅ Nenhuma tarefa urgente nos próximos dias.</div>`;
    } else {
      lista.innerHTML = aVencer.map(t => `
        <div class="list-group-item d-flex justify-content-between align-items-center">
          <div>
            <h6 class="mb-1 fw-bold">${escapeHtml(t.titulo)}</h6>
            <small class="text-danger fw-semibold">Prazo: ${formatarData(t.prazo)}</small>
          </div>
          <button class="btn btn-sm btn-outline-primary" data-view="tarefas">Ver Tarefas</button>
        </div>
      `).join('');
    }
  }

  function renderizarRelatorios() {
    let tempoTotal = 0;
    let concluidas = 0;
    let noPrazo = 0;
    let comAtraso = 0;
    let totalConcluidasComTempo = 0;
    let somaTempoConcluidas = 0;

    const contarStatus = { pendente: 0, em_andamento: 0, concluida: 0 };
    const contarPrioridade = { baixa: 0, media: 0, alta: 0 };

    tarefas.forEach(t => {
      tempoTotal += (t.tempo_minutos || 0);
      contarStatus[t.status]++;
      contarPrioridade[t.prioridade]++;

      if (t.status === 'concluida') {
        concluidas++;
        if (t.concluidoEm && t.prazo) {
          const dConcluido = new Date(t.concluidoEm);
          const dPrazo = new Date(t.prazo + 'T23:59:59');
          if (dConcluido <= dPrazo) noPrazo++;
          else comAtraso++;
        }
        if (t.tempo_minutos > 0) {
          somaTempoConcluidas += t.tempo_minutos;
          totalConcluidasComTempo++;
        }
      }
    });

    const tempoMedio = totalConcluidasComTempo > 0 ? Math.round(somaTempoConcluidas / totalConcluidasComTempo) : 0;

    $('#rel-tempo-total').textContent = formatarTempoMinutos(tempoTotal);
    $('#rel-prazo-ok').textContent = noPrazo;
    $('#rel-prazo-atraso').textContent = comAtraso;
    $('#rel-tempo-medio').textContent = formatarTempoMinutos(tempoMedio);

    const tarefasComTempo = tarefas.filter(t => t.tempo_minutos > 0).sort((a,b) => b.tempo_minutos - a.tempo_minutos);
    const tbodyTempo = $('#tbody-tempo-tarefas');
    
    if (tarefasComTempo.length === 0) {
      tbodyTempo.innerHTML = `<tr><td colspan="3" class="text-center text-muted py-3">Nenhum tempo registrado.</td></tr>`;
    } else {
      const badgeStatus = { pendente: 'secondary', em_andamento: 'warning text-dark', concluida: 'success' };
      tbodyTempo.innerHTML = tarefasComTempo.map(t => `
        <tr>
          <td class="fw-semibold text-truncate" style="max-width: 200px;">${escapeHtml(t.titulo)}</td>
          <td><span class="badge text-bg-${badgeStatus[t.status]}">${escapeHtml(rotuloStatusTarefa(t.status))}</span></td>
          <td class="text-end fw-bold text-primary">${formatarTempoMinutos(t.tempo_minutos)}</td>
        </tr>
      `).join('');
    }

    const totalTarefas = tarefas.length;
    const calcPorcentagem = (qtd) => totalTarefas === 0 ? 0 : Math.round((qtd / totalTarefas) * 100);

    $('#stats-status').innerHTML = `
      <div class="mb-3">
        <div class="d-flex justify-content-between mb-1">
          <span class="small fw-semibold text-secondary">Pendentes</span>
          <span class="small fw-bold">${contarStatus.pendente} (${calcPorcentagem(contarStatus.pendente)}%)</span>
        </div>
        <div class="progress" style="height: 6px;"><div class="progress-bar bg-secondary" style="width: ${calcPorcentagem(contarStatus.pendente)}%"></div></div>
      </div>
      <div class="mb-3">
        <div class="d-flex justify-content-between mb-1">
          <span class="small fw-semibold text-secondary">Em Andamento</span>
          <span class="small fw-bold">${contarStatus.em_andamento} (${calcPorcentagem(contarStatus.em_andamento)}%)</span>
        </div>
        <div class="progress" style="height: 6px;"><div class="progress-bar bg-warning" style="width: ${calcPorcentagem(contarStatus.em_andamento)}%"></div></div>
      </div>
      <div>
        <div class="d-flex justify-content-between mb-1">
          <span class="small fw-semibold text-secondary">Concluídas</span>
          <span class="small fw-bold">${contarStatus.concluida} (${calcPorcentagem(contarStatus.concluida)}%)</span>
        </div>
        <div class="progress" style="height: 6px;"><div class="progress-bar bg-success" style="width: ${calcPorcentagem(contarStatus.concluida)}%"></div></div>
      </div>
    `;

    $('#stats-prioridade').innerHTML = `
      <div class="mb-3">
        <div class="d-flex justify-content-between mb-1">
          <span class="small fw-semibold text-secondary">Baixa</span>
          <span class="small fw-bold">${contarPrioridade.baixa} (${calcPorcentagem(contarPrioridade.baixa)}%)</span>
        </div>
        <div class="progress" style="height: 6px;"><div class="progress-bar bg-info" style="width: ${calcPorcentagem(contarPrioridade.baixa)}%"></div></div>
      </div>
      <div class="mb-3">
        <div class="d-flex justify-content-between mb-1">
          <span class="small fw-semibold text-secondary">Média</span>
          <span class="small fw-bold">${contarPrioridade.media} (${calcPorcentagem(contarPrioridade.media)}%)</span>
        </div>
        <div class="progress" style="height: 6px;"><div class="progress-bar bg-primary" style="width: ${calcPorcentagem(contarPrioridade.media)}%"></div></div>
      </div>
      <div>
        <div class="d-flex justify-content-between mb-1">
          <span class="small fw-semibold text-secondary">Alta</span>
          <span class="small fw-bold">${contarPrioridade.alta} (${calcPorcentagem(contarPrioridade.alta)}%)</span>
        </div>
        <div class="progress" style="height: 6px;"><div class="progress-bar bg-danger" style="width: ${calcPorcentagem(contarPrioridade.alta)}%"></div></div>
      </div>
    `;
  }

  function renderizarTabelaTarefas() {
    const termo = filtrosTarefas.busca.trim().toLowerCase();
    let lista = tarefas.filter(t => {
      const okBusca = !termo || t.titulo.toLowerCase().includes(termo);
      const okStatus = filtrosTarefas.status === 'todos' || t.status === filtrosTarefas.status;
      const okPrioridade = filtrosTarefas.prioridade === 'todos' || t.prioridade === filtrosTarefas.prioridade;
      return okBusca && okStatus && okPrioridade;
    });

    if (!lista.length) {
      tbodyTarefas.innerHTML = '';
      estadoVazioTarefas.hidden = false;
      return;
    }
    estadoVazioTarefas.hidden = true;

    const badgeStatus = { pendente: 'secondary', em_andamento: 'warning text-dark', concluida: 'success' };
    const badgePrioridade = { baixa: 'info text-dark', media: 'primary', alta: 'danger' };

    tbodyTarefas.innerHTML = lista.map(t => `
      <tr>
        <td><span class="badge text-bg-${badgeStatus[t.status]}">${escapeHtml(rotuloStatusTarefa(t.status))}</span></td>
        <td>
          <div class="fw-semibold ${t.status === 'concluida' ? 'text-decoration-line-through text-muted' : ''}">${escapeHtml(t.titulo)}</div>
          ${t.descricao ? `<div class="small text-muted text-truncate" style="max-width: 250px;">${escapeHtml(t.descricao)}</div>` : ''}
        </td>
        <td>
          ${t.categoria_nome ? `<span class="badge border" style="color: ${t.categoria_cor}; border-color: ${t.categoria_cor} !important;">${escapeHtml(t.categoria_nome)}</span>` : '<span class="text-muted small">—</span>'}
        </td>
        <td><span class="badge text-bg-${badgePrioridade[t.prioridade]}">${escapeHtml(rotuloPrioridade(t.prioridade))}</span></td>
        <td class="${new Date(t.prazo) < new Date() && t.status !== 'concluida' ? 'text-danger fw-bold' : ''}">${formatarData(t.prazo)}</td>
        <td class="text-end">
          <div class="btn-group btn-group-sm">
            <button type="button" class="btn btn-outline-primary" data-acao-tar="editar" data-id="${escapeHtml(t.id)}">Editar</button>
            <button type="button" class="btn btn-outline-danger" data-acao-tar="excluir" data-id="${escapeHtml(t.id)}">Excluir</button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  function abrirModalTarefa(id = null) {
    idTarefaEmEdicao = id;
    limparErros(formTarefa);
    formTarefa.reset();
    
    if (id) {
      const t = tarefas.find(x => x.id === id);
      if (!t) return;
      $('#tarefa-titulo').textContent = 'Editar Tarefa';
      formTarefa.titulo.value = t.titulo;
      formTarefa.descricao.value = t.descricao || '';
      formTarefa.categoria_id.value = t.categoria_id || '';
      formTarefa.prioridade.value = t.prioridade;
      formTarefa.prazo.value = t.prazo || '';
      formTarefa.status.value = t.status;
      formTarefa.tempo_minutos.value = t.tempo_minutos || 0;
    } else {
      $('#tarefa-titulo').textContent = 'Nova Tarefa';
      formTarefa.status.value = 'pendente';
      formTarefa.prioridade.value = 'media';
    }
    modalTarefa.show();
  }

  async function submeterTarefa(e) {
    e.preventDefault();
    if (!sessao) return;
    limparErros(formTarefa);
    
    const titulo = formTarefa.titulo.value.trim();
    if (!titulo) return exibirErro(formTarefa, 'titulo', 'O título é obrigatório.');

    const payload = {
      usuario_id: sessao.id,
      titulo,
      descricao: formTarefa.descricao.value.trim(),
      categoria_id: formTarefa.categoria_id.value || null,
      prioridade: formTarefa.prioridade.value,
      prazo: formTarefa.prazo.value || null,
      status: formTarefa.status.value,
      tempo_minutos: parseInt(formTarefa.tempo_minutos.value) || 0
    };

    try {
      const url = idTarefaEmEdicao ? '/api/tarefas/' + idTarefaEmEdicao : '/api/tarefas';
      const method = idTarefaEmEdicao ? 'PUT' : 'POST';
      
      const resposta = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!resposta.ok) return toast('erro', 'Erro ao salvar tarefa.');
      
      modalTarefa.hide();
      toast('sucesso', 'Tarefa salva!');
      await carregarTarefasECategorias();
      renderizarTabelaTarefas();
      if ($('#view-area-usuario').hidden === false) await carregarDashboard();
      if ($('#view-relatorios').hidden === false) renderizarRelatorios();
    } catch (erro) {
      toast('erro', 'Erro de conexão.');
    }
  }

  function abrirModalCategoria() {
    formCategoria.reset();
    modalCategoria.show();
  }

  async function submeterCategoria(e) {
    e.preventDefault();
    if (!sessao) return;
    const nome = $('#cat-nome').value.trim();
    if (!nome) return;

    try {
      const resposta = await fetch('/api/categorias', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario_id: sessao.id, nome, cor: $('#cat-cor').value })
      });
      if (!resposta.ok) return toast('erro', 'Erro ao criar categoria.');
      
      modalCategoria.hide();
      toast('sucesso', 'Categoria criada!');
      await carregarTarefasECategorias();
    } catch (erro) {
      toast('erro', 'Erro de conexão.');
    }
  }

  function vincularEventos() {
    document.addEventListener('click', (e) => {
      const alvo = e.target.closest('[data-view]');
      if (!alvo) return;
      e.preventDefault();
      trocarView(alvo.dataset.view);
    });

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-toggle-senha]');
      if (!btn) return;
      const input = document.getElementById(btn.dataset.toggleSenha);
      if (input) {
        input.type = input.type === 'text' ? 'password' : 'text';
        btn.textContent = input.type === 'text' ? '🙈' : '👁';
      }
    });

    $('#btn-logout').addEventListener('click', encerrarSessao);

    formCadastroPublico.addEventListener('submit', submeterCadastroPublico);
    formCadastro.addEventListener('submit', submeterCadastroAdmin);
    formLogin.addEventListener('submit', submeterLogin);
    formEdicao.addEventListener('submit', submeterEdicao);
    formMeusDados.addEventListener('submit', submeterMeusDados);
    formAlterarSenha.addEventListener('submit', submeterAlterarSenha);
    formTarefa.addEventListener('submit', submeterTarefa);
    formCategoria.addEventListener('submit', submeterCategoria);

    [formCadastroPublico, formCadastro, formLogin, formEdicao, formMeusDados, formAlterarSenha, formTarefa].forEach(form => {
      form.addEventListener('input', (e) => {
        e.target.classList.remove('is-invalid');
        const erro = form.querySelector('.invalid-feedback[data-error-for="' + e.target.name + '"]');
        if (erro) erro.textContent = '';
      });
    });

    tbodyUsuarios.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-acao]');
      if (!btn || btn.disabled) return;
      const { acao, id } = btn.dataset;
      if (acao === 'ver') abrirDetalhe(id);
      if (acao === 'editar') abrirEdicao(id);
      if (acao === 'excluir') abrirConfirmacaoExclusao(id, 'usuario');
    });

    tbodyTarefas.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-acao-tar]');
      if (!btn) return;
      const { acaoTar, id } = btn.dataset;
      if (acaoTar === 'editar') abrirModalTarefa(id);
      if (acaoTar === 'excluir') abrirConfirmacaoExclusao(id, 'tarefa');
    });

    $('#btn-nova-tarefa').addEventListener('click', () => abrirModalTarefa(null));
    $('#btn-nova-categoria').addEventListener('click', abrirModalCategoria);

    inputBusca.addEventListener('input', (e) => { filtros.busca = e.target.value; renderizarTabela(); });
    selectFiltroPerfil.addEventListener('change', (e) => { filtros.perfil = e.target.value; renderizarTabela(); });
    selectFiltroStatus.addEventListener('change', (e) => { filtros.status = e.target.value; renderizarTabela(); });
    selectOrdenacao.addEventListener('change', (e) => { filtros.ordem = e.target.value; renderizarTabela(); });

    inputBuscaTarefa.addEventListener('input', (e) => { filtrosTarefas.busca = e.target.value; renderizarTabelaTarefas(); });
    selectFiltroStatusTarefa.addEventListener('change', (e) => { filtrosTarefas.status = e.target.value; renderizarTabelaTarefas(); });
    selectFiltroPrioridadeTarefa.addEventListener('change', (e) => { filtrosTarefas.prioridade = e.target.value; renderizarTabelaTarefas(); });

    $('#btn-confirmar-exclusao').addEventListener('click', confirmarExclusao);
    $('#btn-editar-do-detalhe').addEventListener('click', () => {
      const id = idDetalheAtual;
      modalDetalhe.hide();
      setTimeout(() => { if (id) abrirEdicao(id); }, 220);
    });
  }

  async function init() {
    modalEdicao    = new bootstrap.Modal(document.getElementById('modal-edicao'));
    modalDetalhe   = new bootstrap.Modal(document.getElementById('modal-detalhe'));
    modalConfirmar = new bootstrap.Modal(document.getElementById('modal-confirmar'));
    modalTarefa    = new bootstrap.Modal(document.getElementById('modal-tarefa'));
    modalCategoria = new bootstrap.Modal(document.getElementById('modal-categoria'));

    inicializarSelects();
    carregarSessao();
    vincularEventos();

    if (sessao) {
      if (sessao.perfil === 'admin') {
        await trocarView('gerenciamento');
      } else {
        $('#area-nome').textContent = sessao.nome.split(' ')[0];
        await trocarView('area-usuario');
      }
    } else {
      await trocarView('home');
    }
    atualizarNav();
  }

  document.addEventListener('DOMContentLoaded', init);
})();