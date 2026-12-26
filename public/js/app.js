let currentUser = null;
let currentPage = 'dashboard';
let pageState = {};

const PAGES = {
  dashboard: { title: 'Dashboard', breadcrumb: 'Dashboard' },
  vendas: { title: 'Realizar vendas', breadcrumb: 'Dashboard / Realizar vendas' },
  caixa: { title: 'Gerenciar caixa', breadcrumb: 'Dashboard / Gerenciar caixa' },
  financeiro: { title: 'Financeiro', breadcrumb: 'Dashboard / Financeiro' },
  clientes: { title: 'Clientes', breadcrumb: 'Dashboard / Clientes' },
  crm: { title: 'CRM', breadcrumb: 'Dashboard / CRM' },
  contratos: { title: 'Contratos', breadcrumb: 'Dashboard / Contratos' },
  nfe: { title: 'NF-e', breadcrumb: 'Dashboard / NF-e' },
  nfse: { title: 'NFS-e', breadcrumb: 'Dashboard / NFS-e' },
  producao: { title: 'Produção', breadcrumb: 'Dashboard / Produção' },
  produtos: { title: 'Produtos', breadcrumb: 'Dashboard / Produtos' },
  categorias: { title: 'Categorias de estoque', breadcrumb: 'Dashboard / Categorias' },
  estoque: { title: 'Estoque', breadcrumb: 'Dashboard / Estoque' },
  compras: { title: 'Pedidos de compras', breadcrumb: 'Dashboard / Pedidos de compras' },
  ecommerce: { title: 'Loja online / API', breadcrumb: 'Dashboard / Loja online' },
  'rh-funcionarios': { title: 'Funcionários', breadcrumb: 'Dashboard / R.H. / Funcionários' },
  'rh-pontos': { title: 'Folhas de ponto', breadcrumb: 'Dashboard / R.H. / Folhas de ponto' },
  'rh-grades': { title: 'Grades horárias', breadcrumb: 'Dashboard / R.H. / Grades horárias' },
  'gerencia-aprovacao-vendas': { title: 'Aprovação Vendas', breadcrumb: 'Dashboard / Gerência / Aprovação Vendas' },
  'gerencia-compras': { title: 'Compras', breadcrumb: 'Dashboard / Gerência / Compras' },
  'gerencia-fechamento-caixas': { title: 'Fechamento Caixas', breadcrumb: 'Dashboard / Gerência / Fechamento Caixas' },
  'gerencia-inventario': { title: 'Inventário', breadcrumb: 'Dashboard / Gerência / Inventário' },
  'gerencia-consulta-estoque': { title: 'Consulta Estoque', breadcrumb: 'Dashboard / Gerência / Consulta Estoque' },
  'ordens-servico': { title: 'Ordens de serviço', breadcrumb: 'Dashboard / Ordens de serviço' },
  usuarios: { title: 'Usuários', breadcrumb: 'Dashboard / Usuários' },
  fornecedores: { title: 'Fornecedores', breadcrumb: 'Dashboard / Fornecedores' },
  'historico-vendas': { title: 'Histórico de vendas', breadcrumb: 'Dashboard / Histórico de vendas' },
  relatorio: { title: 'Relatório geral', breadcrumb: 'Dashboard / Relatório geral' },
  'contador-nfe': { title: 'Listar NFC-e emitidas', breadcrumb: 'Dashboard / Contador / Listar NFC-e emitidas' },
  'contador-compras': { title: 'Relatório de Compras', breadcrumb: 'Dashboard / Contador / Relatório de Compras' },
  'contador-xml': { title: 'Pacote XML fiscal', breadcrumb: 'Dashboard / Contador / Pacote XML fiscal' },
  'contador-extrato': { title: 'Download extrato', breadcrumb: 'Dashboard / Contador / Download extrato' },
  'contador-sped': { title: 'SPED Fiscal', breadcrumb: 'Dashboard / Contador / SPED Fiscal' },
  'contador-pacote': { title: 'Pacote completo para o contador', breadcrumb: 'Dashboard / Contador / Pacote completo' },
  backup: { title: 'Gerenciar Backup', breadcrumb: 'Dashboard / Gerenciar Backup' },
  impressoras: { title: 'Impressoras adicionadas', breadcrumb: 'Dashboard / Impressoras adicionadas' },
  configuracoes: { title: 'Configurações', breadcrumb: 'Dashboard / Configurações' },
  'implantacao-guiada': { title: 'Implantação guiada', breadcrumb: 'Dashboard / Implantação guiada' },
  manual: { title: 'Manual', breadcrumb: 'Dashboard / Manual' }
};

function isMobileNav() {
  return window.matchMedia('(max-width: 768px)').matches;
}

function setSidebarOpen(open) {
  const side = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  if (!side) return;
  if (isMobileNav()) {
    side.classList.toggle('collapsed', !open);
    overlay?.classList.toggle('hidden', !open);
    document.body.classList.toggle('nav-open', !!open);
  } else {
    side.classList.toggle('collapsed', !open);
    overlay?.classList.add('hidden');
    document.body.classList.remove('nav-open');
  }
}

function syncSidebarForViewport() {
  setSidebarOpen(!isMobileNav());
}

function irParaLogin() {
  currentUser = null;
  localStorage.removeItem('erp_user');
  document.body.classList.remove('nav-open');
  document.getElementById('sidebar-overlay')?.classList.add('hidden');
  document.getElementById('app')?.classList.add('hidden');
  document.getElementById('login-screen')?.classList.remove('hidden');
  document.getElementById('ai-chat')?.classList.add('hidden');
  document.getElementById('ai-chat-panel')?.classList.add('hidden');
}

window.erpSessaoExpirada = () => {
  if (!currentUser) return;
  irParaLogin();
  if (typeof showToast === 'function') showToast('Sessão expirada. Faça login novamente.', 'error');
};

document.addEventListener('DOMContentLoaded', async () => {
  bindGlobalEvents();
  aplicarEmpresa();
  try {
    const setup = await API.setupStatus();
    if (setup.required) {
      document.getElementById('login-form').classList.add('hidden');
      document.getElementById('first-admin-form').classList.remove('hidden');
      return;
    }
    const saved = localStorage.getItem('erp_user');
    if (saved) {
      const salvo = JSON.parse(saved);
      if (salvo && salvo.id) {
        currentUser = await API.me();
        localStorage.setItem('erp_user', JSON.stringify(currentUser));
        await showApp();
      }
    }
  } catch {
    irParaLogin();
  }
});

function bindGlobalEvents() {
  document.getElementById('first-admin-form').onsubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const error = document.getElementById('first-admin-error');
    if (data.senha !== data.senha_confirmacao) {
      error.textContent = 'As senhas nao conferem.';
      return;
    }
    delete data.senha_confirmacao;
    try {
      await API.setupAdmin(data);
      location.reload();
    } catch (err) {
      error.textContent = err.message;
    }
  };

  document.getElementById('login-form').onsubmit = async (e) => {
    e.preventDefault();
    try {
      currentUser = await API.login(
        document.getElementById('login-email').value,
        document.getElementById('login-senha').value
      );
      delete currentUser.token;
      delete currentUser.expira_em;
      try { currentUser = await API.me(); } catch {}
      localStorage.setItem('erp_user', JSON.stringify(currentUser));
      await showApp();
    } catch (err) { showToast(err.message, 'error'); }
  };

  document.getElementById('logout-btn').onclick = async (e) => {
    e.preventDefault();
    try { await API.logout(); } catch {}
    irParaLogin();
  };

  document.getElementById('sidebar-toggle').onclick = () => {
    const side = document.getElementById('sidebar');
    setSidebarOpen(side.classList.contains('collapsed'));
  };
  document.getElementById('sidebar-overlay')?.addEventListener('click', () => setSidebarOpen(false));
  window.addEventListener('resize', () => {
    clearTimeout(window.__erpNavResize);
    window.__erpNavResize = setTimeout(syncSidebarForViewport, 150);
  });
  syncSidebarForViewport();

  document.querySelectorAll('.nav-item').forEach(el => {
    el.onclick = (e) => {
      e.preventDefault();
      if (el.dataset.groupToggle) {
        el.closest('.nav-group')?.classList.toggle('open');
        return;
      }
      if (el.dataset.page) {
        navigate(el.dataset.page);
        if (isMobileNav()) setSidebarOpen(false);
      }
    };
  });

  document.querySelector('.modal-close').onclick = closeModal;
  document.querySelector('.modal-overlay').onclick = closeModal;

  document.getElementById('theme-switch').onchange = (e) => {
    document.documentElement.setAttribute('data-theme', e.target.checked ? 'dark' : '');
    localStorage.setItem('erp_theme', e.target.checked ? 'dark' : 'light');
  };
  if (localStorage.getItem('erp_theme') === 'dark') {
    document.getElementById('theme-switch').checked = true;
    document.documentElement.setAttribute('data-theme', 'dark');
  }

  document.getElementById('settings-btn').onclick = () => navigate('configuracoes');

  document.getElementById('notif-btn').onclick = async (e) => {
    e.stopPropagation();
    const panel = document.getElementById('notif-panel');
    panel.classList.toggle('hidden');
    if (!panel.classList.contains('hidden')) await refreshNotificacoes(true);
  };
  document.getElementById('notif-panel').onclick = (e) => e.stopPropagation();
  document.addEventListener('click', () => {
    document.getElementById('notif-panel')?.classList.add('hidden');
    closeProdutoMenus();
    fecharPosBusca();
  });

  document.getElementById('fullscreen-btn').onclick = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen();
    else document.exitFullscreen();
  };

  bindProdutoFotoZoom();

  document.getElementById('calc-btn').onclick = () =>
    document.getElementById('calculator').classList.toggle('hidden');
  document.getElementById('calc-close').onclick = () =>
    document.getElementById('calculator').classList.add('hidden');

  const calcDisplay = document.getElementById('calc-display');
  document.querySelectorAll('.calc-buttons button').forEach(btn => {
    btn.onclick = () => {
      const v = btn.dataset.val;
      if (v === 'C') calcDisplay.value = '0';
      else if (v === '=') {
        try { calcDisplay.value = eval(calcDisplay.value); }
        catch { calcDisplay.value = 'Erro'; }
      } else {
        calcDisplay.value = calcDisplay.value === '0' ? v : calcDisplay.value + v;
      }
    };
  });

  initAssistenteChat();

  document.addEventListener('keydown', (e) => {
    if (currentPage !== 'vendas') return;
    if (e.key === 'F7') { e.preventDefault(); posFinalizarVenda(); return; }
    if (e.key === 'F8') { e.preventDefault(); posProdutoServico(); return; }
    if (e.key === 'F6') { e.preventDefault(); posHistoricoPedido(); return; }
    if (e.key === 'F3') { e.preventDefault(); posCancelarVenda(); return; }
    if (e.ctrlKey && (e.key === 't' || e.key === 'T')) { e.preventDefault(); posNovaAba(); return; }
    if (e.ctrlKey && (e.key === 'w' || e.key === 'W')) { e.preventDefault(); posFecharAba(); return; }
    if (e.ctrlKey && e.key === 'ArrowRight') { e.preventDefault(); posIrAba(1); return; }
    if (e.ctrlKey && e.key === 'ArrowLeft') { e.preventDefault(); posIrAba(-1); return; }
  });
}

const CONTADOR_PAGES = ['contador-nfe', 'contador-compras', 'contador-xml', 'contador-extrato', 'contador-sped', 'contador-pacote'];
const RH_PAGES = ['rh-funcionarios', 'rh-pontos', 'rh-grades'];
const GERENCIA_PAGES = [
  'gerencia-aprovacao-vendas',
  'gerencia-compras',
  'gerencia-fechamento-caixas',
  'gerencia-inventario',
  'gerencia-consulta-estoque'
];
const OMIE_PAGES = ['crm', 'contratos', 'nfe', 'nfse', 'producao'];

function userPermissoes() {
  const list = currentUser?.permissoes;
  let allowed;
  if (Array.isArray(list) && list.length) allowed = [...list];
  else if (currentUser?.cargo === 'Administrador') {
    allowed = ['dashboard', 'vendas', 'caixa', 'financeiro', 'clientes', 'produtos', 'categorias', 'estoque', 'compras', 'ecommerce', 'ordens-servico', 'usuarios', 'fornecedores', 'historico-vendas', 'relatorio', ...CONTADOR_PAGES, ...RH_PAGES, ...GERENCIA_PAGES, ...OMIE_PAGES, 'backup', 'impressoras', 'configuracoes', 'implantacao-guiada', 'manual'];
  } else {
    allowed = ['dashboard', 'manual'];
  }
  if (currentUser?.cargo === 'Administrador' || currentUser?.cargo === 'Gerente') {
    for (const k of CONTADOR_PAGES) {
      if (!allowed.includes(k)) allowed.push(k);
    }
    for (const k of RH_PAGES) {
      if (!allowed.includes(k)) allowed.push(k);
    }
    for (const k of GERENCIA_PAGES) {
      if (!allowed.includes(k)) allowed.push(k);
    }
    for (const k of OMIE_PAGES) {
      if (!allowed.includes(k)) allowed.push(k);
    }
    if (!allowed.includes('ecommerce')) allowed.push('ecommerce');
  }
  return allowed;
}

function canAccess(page) {
  return userPermissoes().includes(page);
}

function applyMenuPermissions() {
  const allowed = userPermissoes();
  document.querySelectorAll('.nav-item').forEach(el => {
    const page = el.dataset.page;
    el.classList.toggle('hidden', !!(page && !allowed.includes(page)));
  });
  document.querySelectorAll('.nav-group').forEach(group => {
    const any = [...group.querySelectorAll('[data-page]')].some(el => allowed.includes(el.dataset.page));
    group.classList.toggle('hidden', !any);
  });
  document.getElementById('settings-btn')?.classList.toggle('hidden', !allowed.includes('configuracoes'));
}

async function showApp() {
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  if (typeof syncSidebarForViewport === 'function') syncSidebarForViewport();
  document.getElementById('user-name').textContent = currentUser.nome;
  document.getElementById('ai-chat')?.classList.remove('hidden');
  applyMenuPermissions();
  requestAnimationFrame(() => applyMenuPermissions());
  refreshNotificacoes();
  aplicarEmpresa();
  carregarImpressoraAtiva();
  const start = canAccess('dashboard') ? 'dashboard' : (userPermissoes()[0] || 'manual');
  navigate(start);
}

let dadosEmpresa = {};

function aplicarEmpresa(emp) {
  const run = async () => {
    const e = emp || (dadosEmpresa.nome ? dadosEmpresa : await API.empresa.get().catch(() => ({})));
    dadosEmpresa = e || {};
    const nome = dadosEmpresa.nome || 'ERP ISAC';
    const logo = dadosEmpresa.logo || '';
    document.title = nome;
    const loginH1 = document.querySelector('.login-logo h1');
    const loginP = document.querySelector('.login-logo p');
    const loginIco = document.querySelector('.login-logo i');
    let loginImg = document.getElementById('login-logo-img');
    if (!loginImg) {
      loginImg = document.createElement('img');
      loginImg.id = 'login-logo-img';
      loginImg.className = 'login-logo-img hidden';
      loginImg.alt = '';
      document.querySelector('.login-logo')?.prepend(loginImg);
    }
    if (logo) {
      loginImg.src = logo;
      loginImg.classList.remove('hidden');
      if (loginIco) loginIco.classList.add('hidden');
    } else {
      loginImg.classList.add('hidden');
      if (loginIco) loginIco.classList.remove('hidden');
    }
    if (loginH1) loginH1.textContent = nome;
    if (loginP) loginP.textContent = [dadosEmpresa.cidade, dadosEmpresa.estado].filter(Boolean).join(' / ') || 'Sistema de gestão empresarial';
    const brandTitle = document.querySelector('.brand-title');
    const brandSub = document.querySelector('.brand-sub');
    if (brandTitle) brandTitle.textContent = nome;
    if (brandSub) brandSub.textContent = dadosEmpresa.cidade || 'Sistema de gestão empresarial';
    const sideIco = document.querySelector('.sidebar-logo i');
    let sideImg = document.getElementById('sidebar-logo-img');
    if (!sideImg) {
      sideImg = document.createElement('img');
      sideImg.id = 'sidebar-logo-img';
      sideImg.className = 'sidebar-logo-img hidden';
      sideImg.alt = '';
      document.querySelector('.sidebar-logo')?.prepend(sideImg);
    }
    if (logo) {
      sideImg.src = logo;
      sideImg.classList.remove('hidden');
      if (sideIco) sideIco.classList.add('hidden');
    } else {
      sideImg.classList.add('hidden');
      if (sideIco) sideIco.classList.remove('hidden');
    }
  };
  run().catch(() => {});
}

async function refreshNotificacoes(fillPanel) {
  try {
    const n = await API.notificacoes();
    const badge = document.getElementById('notif-badge');
    if (n.count) {
      badge.textContent = n.count;
      badge.classList.remove('hidden');
    } else badge.classList.add('hidden');
    if (fillPanel) {
      document.getElementById('notif-panel').innerHTML = n.itens.length
        ? n.itens.map(i => `<div class="notif-item">${escapeHtml(i.texto)}</div>`).join('')
        : '<div class="notif-item">Nenhuma notificação</div>';
    }
  } catch {}
}

function navigate(page) {
  if (!canAccess(page)) {
    showToast('Sem permissão para esta página', 'error');
    return Promise.resolve();
  }
  currentPage = page;
  document.querySelectorAll('.nav-item').forEach(el =>
    el.classList.toggle('active', el.dataset.page === page));
  document.querySelectorAll('.nav-group').forEach(group => {
    const inside = [...group.querySelectorAll('[data-page]')].some(el => el.dataset.page === page);
    group.classList.toggle('open', inside);
    group.querySelector('.nav-group-toggle')?.classList.toggle('active', inside);
  });
  pageState[page] = pageState[page] || { page: 1, limit: 15, search: '' };
  return renderPage();
}

async function renderPage() {
  const content = document.getElementById('content');
  content.innerHTML = '<div style="padding:40px;text-align:center"><i class="fas fa-spinner fa-spin fa-2x"></i></div>';
  const renderers = {
    dashboard: renderDashboard,
    vendas: renderVendas,
    caixa: renderCaixa,
    financeiro: () => { pageState.financeiro.tab = pageState.financeiro.tab || 'pagar'; return renderFinanceiro(); },
    clientes: renderClientes,
    crm: renderCrm,
    contratos: renderContratos,
    nfe: () => renderNotasFiscais('nfe'),
    nfse: () => renderNotasFiscais('nfse'),
    producao: renderProducao,
    produtos: renderProdutos,
    categorias: renderCategorias,
    estoque: renderEstoque,
    compras: renderCompras,
    ecommerce: renderEcommerce,
    'rh-funcionarios': renderRhFuncionarios,
    'rh-pontos': renderRhPontos,
    'rh-grades': renderRhGrades,
    'gerencia-aprovacao-vendas': renderGerenciaAprovacaoVendas,
    'gerencia-compras': renderGerenciaCompras,
    'gerencia-fechamento-caixas': renderGerenciaFechamentoCaixas,
    'gerencia-inventario': renderGerenciaInventario,
    'gerencia-consulta-estoque': renderGerenciaConsultaEstoque,
    'ordens-servico': renderOrdensServico,
    usuarios: renderUsuarios,
    fornecedores: renderFornecedores,
    'historico-vendas': renderHistoricoVendas,
    relatorio: () => {
      const st = pageState.relatorio;
      st.periodo = st.periodo || 'mes';
      return renderRelatorio();
    },
    'contador-nfe': renderContadorNfe,
    'contador-compras': renderContadorCompras,
    'contador-xml': renderContadorXml,
    'contador-extrato': renderContadorExtrato,
    'contador-sped': renderContadorSped,
    'contador-pacote': renderContadorPacote,
    backup: renderBackup,
    impressoras: renderImpressoras,
    configuracoes: renderConfiguracoes,
    'implantacao-guiada': renderImplantacaoGuiada,
    manual: renderManual
  };
  const renderer = renderers[currentPage];
  if (!renderer) {
    content.innerHTML = `<div class="card"><p>Página não encontrada.</p></div>`;
    return;
  }
  try { await renderer(); }
  catch (err) { content.innerHTML = `<div class="card"><p style="color:red">Erro: ${escapeHtml(err.message)}</p></div>`; }
}

function pageHeader(title, breadcrumb) {
  return `<div class="page-header"><h2>${title}</h2><div class="breadcrumb">${breadcrumb}</div></div>`;
}

// ===================== DASHBOARD =====================
function dashChartTitulo(periodo) {
  if (periodo === 'mes') return 'Receita do mes';
  if (periodo === 'ano') return 'Receita do ano';
  return 'Receita da semana';
}

async function renderDashboard() {
  const st = pageState.dashboard;
  st.periodo = st.periodo || 'semana';
  const [d, charts] = await Promise.all([API.dashboard(), API.charts(st.periodo)]);
  const maxReceita = Math.max(...(charts.receita || []).map(r => r.receita || 0), 1);
  const cc = charts.contasClientes || {};
  const saldo = Number(d.saldoLiquido != null ? d.saldoLiquido : (d.contasReceber || 0) - (d.contasPagar || 0));
  const atrasadas = d.atrasadas || [];
  const osProntas = d.osProntasLista || [];
  document.getElementById('content').innerHTML = `
    ${pageHeader('Dashboard', 'Dashboard')}
    <div class="dash-quick">
      ${canAccess('vendas') ? `<button type="button" class="btn btn-primary" onclick="navigate('vendas')"><i class="fas fa-cash-register"></i> Nova venda</button>` : ''}
      ${canAccess('clientes') ? `<button type="button" class="btn btn-outline" onclick="navigate('clientes').then(() => showClienteForm())"><i class="fas fa-user-plus"></i> Cadastrar cliente</button>` : ''}
      ${canAccess('ordens-servico') ? `<button type="button" class="btn btn-outline" onclick="navigate('ordens-servico').then(() => showOSForm())"><i class="fas fa-tools"></i> Nova OS</button>` : ''}
      ${canAccess('financeiro') ? `<button type="button" class="btn btn-outline" onclick="pageState.financeiro=pageState.financeiro||{page:1,limit:15,search:''}; pageState.financeiro.tab='receber'; navigate('financeiro')"><i class="fas fa-hand-holding-usd"></i> Contas a receber</button>` : ''}
      ${canAccess('implantacao-guiada') ? `<button type="button" class="btn btn-outline" onclick="navigate('implantacao-guiada')"><i class="fas fa-route"></i> Implantação guiada</button>` : ''}
    </div>
    <div class="stats-row">
      <div class="stat-card blue"><h4>Vendas hoje</h4><div class="stat-value">${formatCurrency(d.vendasHoje)}</div></div>
      <div class="stat-card green"><h4>Vendas do mes</h4><div class="stat-value">${formatCurrency(d.vendasMes)}</div></div>
      <div class="stat-card teal"><h4>Valor previsto (OS)</h4><div class="stat-value">${formatCurrency(d.valorPrevisto)}</div></div>
    </div>
    <div class="stats-row">
      <div class="stat-card blue"><h4>Clientes</h4><div class="stat-value">${d.totalClientes}</div></div>
      <div class="stat-card green"><h4>Produtos</h4><div class="stat-value">${d.totalProdutos}</div></div>
      <div class="stat-card orange"><h4>Estoque baixo</h4><div class="stat-value">${d.estoqueBaixo}</div></div>
    </div>
    <div class="stats-row">
      <div class="stat-card blue"><h4>Ordens abertas</h4><div class="stat-value">${d.ordensAbertas}</div></div>
      <div class="stat-card green"><h4>Prontas p/ entrega</h4><div class="stat-value">${d.ordensProntas}</div></div>
      <div class="stat-card ${d.caixaAberto ? 'green' : 'red'}"><h4>Caixa</h4><div class="stat-value">${d.caixaAberto ? 'Aberto' : 'Fechado'}</div></div>
    </div>
    <div class="dashboard-grid">
      <div class="card">
        <div class="card-head">
          <h3 id="dash-chart-title">${dashChartTitulo(st.periodo)}</h3>
          <select id="chart-periodo" aria-label="Periodo do grafico">
            <option value="semana" ${st.periodo === 'semana' ? 'selected' : ''}>Semana</option>
            <option value="mes" ${st.periodo === 'mes' ? 'selected' : ''}>Mes</option>
            <option value="ano" ${st.periodo === 'ano' ? 'selected' : ''}>Ano</option>
          </select>
        </div>
        <div class="chart-placeholder" id="dash-chart">
          ${renderChartBars(charts.receita, maxReceita)}
        </div>
      </div>
      <div class="card">
        <h3>Contas de clientes</h3>
        <div class="contas-resumo">
          <div><span>Vence hoje</span><strong>${cc.venceHoje?.qtd || 0} · ${formatCurrency(cc.venceHoje?.total)}</strong></div>
          <div><span>Atrasado</span><strong class="text-danger">${cc.atrasado?.qtd || 0} · ${formatCurrency(cc.atrasado?.total)}</strong></div>
          <div><span>Pendente</span><strong>${cc.pendente?.qtd || 0} · ${formatCurrency(cc.pendente?.total)}</strong></div>
        </div>
        <div class="dashboard-grid" style="margin-top:16px">
          <div>
            <h4 class="muted">A receber</h4>
            <div class="stat-value" style="color:var(--success);font-size:22px">${formatCurrency(d.contasReceber)}</div>
          </div>
          <div>
            <h4 class="muted">A pagar</h4>
            <div class="stat-value" style="color:var(--danger);font-size:22px">${formatCurrency(d.contasPagar)}</div>
          </div>
        </div>
        <div class="dash-saldo">
          <h4 class="muted">Saldo liquido (receber - pagar)</h4>
          <div class="stat-value" style="color:${saldo >= 0 ? 'var(--success)' : 'var(--danger)'};font-size:22px">${formatCurrency(saldo)}</div>
        </div>
      </div>
    </div>
    <div class="dashboard-grid">
      <div class="card">
        <div class="card-head">
          <h3>Contas atrasadas</h3>
          ${canAccess('financeiro') ? `<button type="button" class="btn btn-outline btn-sm" onclick="pageState.financeiro=pageState.financeiro||{page:1,limit:15,search:''}; pageState.financeiro.tab='receber'; navigate('financeiro')">Ver todas</button>` : ''}
        </div>
        <table class="data-table">
          <thead><tr><th>Cliente</th><th>Venc.</th><th>Valor</th><th></th></tr></thead>
          <tbody>${atrasadas.length ? atrasadas.map(f => `
            <tr>
              <td>${escapeHtml(f.cliente_nome || f.descricao || '-')}</td>
              <td>${formatDate(f.data_vencimento)}</td>
              <td class="text-danger">${formatCurrency(f.valor)}</td>
              <td>${f.cliente_telefone ? `<button type="button" class="btn-icon" title="Cobrar no WhatsApp" onclick="abrirWhatsappCliente(${JSON.stringify(String(f.cliente_telefone))}, ${JSON.stringify('Ola! Identificamos um titulo em atraso no valor de ' + formatCurrency(f.valor) + '.')})"><i class="fab fa-whatsapp"></i></button>` : ''}</td>
            </tr>`).join('') : '<tr class="empty-row"><td colspan="4">Nenhuma conta atrasada</td></tr>'}
          </tbody>
        </table>
      </div>
      <div class="card">
        <div class="card-head">
          <h3>OS prontas para entrega</h3>
          ${canAccess('ordens-servico') ? `<button type="button" class="btn btn-outline btn-sm" onclick="navigate('ordens-servico')">Ver OS</button>` : ''}
        </div>
        <table class="data-table">
          <thead><tr><th>#</th><th>Cliente</th><th>Servico</th><th>Valor</th><th></th></tr></thead>
          <tbody>${osProntas.length ? osProntas.map(o => `
            <tr>
              <td>${o.id}</td>
              <td>${escapeHtml(o.cliente_nome || '-')}</td>
              <td>${escapeHtml(o.placa || [o.marca, o.modelo || o.equipamento].filter(Boolean).join(' ') || o.solicitacao || '-')}</td>
              <td>${formatCurrency(o.valor_venda || o.valor_previsto)}</td>
              <td>${o.cliente_telefone ? `<button type="button" class="btn-icon" title="Notificar cliente" onclick="abrirWhatsappCliente(${JSON.stringify(String(o.cliente_telefone))}, ${JSON.stringify('Ola! Sua ordem de servico #' + o.id + (o.placa ? ' da placa ' + o.placa : '') + ' esta pronta para entrega.')})"><i class="fab fa-whatsapp"></i></button>` : ''}</td>
            </tr>`).join('') : '<tr class="empty-row"><td colspan="5">Nenhuma OS pronta</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
    <div class="card">
      <h3>Vendas recentes</h3>
      <table class="data-table">
        <thead><tr><th>#</th><th>Cliente</th><th>Total</th><th>Pagamento</th><th>Data</th></tr></thead>
        <tbody>${(d.vendasRecentes || []).length ? d.vendasRecentes.map(v => `
          <tr><td>${v.id}</td><td>${escapeHtml(v.cliente_nome || 'Avulso')}</td><td>${formatCurrency(v.total)}</td><td>${escapeHtml(v.forma_pagamento || '-')}</td><td>${formatDateTime(v.criado_em)}</td></tr>
        `).join('') : '<tr class="empty-row"><td colspan="5">Nenhuma venda recente</td></tr>'}
        </tbody>
      </table>
    </div>`;
  document.getElementById('chart-periodo').onchange = async (e) => {
    st.periodo = e.target.value;
    const c = await API.charts(st.periodo);
    const max = Math.max(...(c.receita || []).map(r => r.receita || 0), 1);
    document.getElementById('dash-chart-title').textContent = dashChartTitulo(st.periodo);
    document.getElementById('dash-chart').innerHTML = renderChartBars(c.receita, max);
  };
}

function renderChartBars(rows, max) {
  if (!rows || !rows.length) return '<p class="muted">Sem dados no periodo</p>';
  const teto = Number(max) || 1;
  const temValor = rows.some(v => Number(v.receita) > 0);
  if (!temValor) {
    return rows.map(v => `
      <div class="chart-bar chart-bar-empty" style="height:8px" title="${escapeHtml(v.label)} ${formatCurrency(0)}">
        <span>${escapeHtml(v.label)}</span>
      </div>`).join('');
  }
  return rows.map(v => `
    <div class="chart-bar" style="height:${Math.max(6, (Number(v.receita) || 0) / teto * 160)}px" title="${escapeHtml(v.label)} ${formatCurrency(v.receita)}">
      <span>${escapeHtml(v.label)}</span>
    </div>`).join('');
}

// ===================== ORDENS DE SERVIÇO =====================
async function renderOrdensServico() {
  const st = pageState['ordens-servico'];
  const [stats, result] = await Promise.all([
    API.ordensServico.stats(),
    API.ordensServico.list({ search: st.search, page: st.page, limit: st.limit })
  ]);

  const content = document.getElementById('content');
  content.innerHTML = `
    <div class="stats-row">
      <div class="stat-card blue"><h4>Ordens abertas</h4><div class="stat-value">${stats.abertas}</div></div>
      <div class="stat-card green"><h4>Prontas para entrega</h4><div class="stat-value">${stats.prontas}</div></div>
      <div class="stat-card teal"><h4>Valor previsto</h4><div class="stat-value">${formatCurrency(stats.valorPrevisto)}</div></div>
    </div>
    ${pageHeader('Ordens de serviço', 'Dashboard / Ordens de serviço')}
    ${renderTableToolbar(st.search, `Total de ordens: ${result.total}`, 'Novo Serviço')}
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr>
          <th>#</th><th>Status</th><th>Cliente</th><th>Aparelho</th>
          <th>Solicitacao</th><th>Total</th><th>Lucro</th><th>Entrega</th><th>Acoes</th>
        </tr></thead>
        <tbody id="os-tbody">${renderOSTableRows(result.data)}</tbody>
      </table>
      <div id="os-pagination"></div>
    </div>`;

  bindTableEvents('ordens-servico', result, loadOrdensServico);
  document.getElementById('table-new').onclick = () => showOSForm();
}

const OS_TIPOS_APARELHO = ['Veiculo', 'Celular', 'Notebook', 'Tablet', 'TV', 'Console', 'Outro'];

function osTipoAparelho(o) {
  const s = String(o?.tipo_aparelho || '').trim();
  if (s && s !== 'Outro' && OS_TIPOS_APARELHO.includes(s)) return s;
  if (o?.placa) return 'Veiculo';
  const t = `${o?.modelo || ''} ${o?.equipamento || ''}`.toLowerCase();
  if (t.includes('celular') || t.includes('iphone')) return 'Celular';
  if (t.includes('notebook') || t.includes('laptop')) return 'Notebook';
  if (t.includes('tablet') || t.includes('ipad')) return 'Tablet';
  return s || 'Outro';
}

function osVeiculoLabel(o) {
  const tipo = osTipoAparelho(o);
  const nome = [o.marca, o.modelo || o.equipamento].filter(Boolean).join(' ') || o.modelo || o.equipamento || '';
  if (tipo === 'Veiculo') {
    const placa = o.placa ? String(o.placa) : '';
    if (placa && nome) return `${placa} · ${nome}`;
    return placa || nome || 'Veiculo';
  }
  if (tipo === 'Celular' && o.imei) return `${nome || 'Celular'} · IMEI ${o.imei}`;
  if (o.serial && nome) return `${nome} · ${o.serial}`;
  return nome || tipo || '-';
}

function renderOSTableRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="9">Nenhum registro encontrado</td></tr>';
  return data.map(o => {
    const total = Number(o.valor_venda) > 0 ? o.valor_venda : o.valor_previsto;
    const lucro = o.valor_lucro != null ? o.valor_lucro : (Number(total) || 0) - (Number(o.valor_custo) || 0);
    const wa = o.cliente_telefone && o.status === 'Pronta para entrega'
      ? `<button class="btn-icon" title="Notificar WhatsApp" onclick="abrirWhatsappCliente(${JSON.stringify(String(o.cliente_telefone))}, ${JSON.stringify(o.mensagem_whatsapp || ('Ola! Sua ordem de servico #' + o.id + ' esta pronta para entrega.'))})"><i class="fab fa-whatsapp"></i></button>`
      : '';
    return `
    <tr>
      <td>${o.id}</td>
      <td><span class="status-badge ${statusClass(o.status)}">${o.status}</span></td>
      <td>${escapeHtml(o.cliente_nome || '-')}</td>
      <td>${escapeHtml(osVeiculoLabel(o))}${osTipoAparelho(o) === 'Veiculo' && o.km != null ? ` <small class="muted">${o.km} km</small>` : ` <small class="muted">${escapeHtml(osTipoAparelho(o))}</small>`}</td>
      <td>${escapeHtml(o.solicitacao || '-')}</td>
      <td>${formatCurrency(total)}</td>
      <td class="${lucro < 0 ? 'neg' : ''}">${formatCurrency(lucro)}</td>
      <td>${formatDate(o.data_entrega)}</td>
      <td class="actions-cell">
        ${wa}
        <button class="btn-icon edit" onclick="showOSForm(${o.id})"><i class="fas fa-edit"></i></button>
        <button class="btn-icon delete" onclick="deleteOS(${o.id})"><i class="fas fa-trash"></i></button>
      </td>
    </tr>`;
  }).join('');
}

async function loadOrdensServico() {
  const st = pageState['ordens-servico'];
  const result = await API.ordensServico.list({ search: st.search, page: st.page, limit: st.limit });
  document.getElementById('os-tbody').innerHTML = renderOSTableRows(result.data);
  renderPagination(document.getElementById('os-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadOrdensServico();
  });
  document.querySelector('.toolbar-info').textContent = `Total de ordens: ${result.total}`;
}

function osTotaisHtml(data) {
  const t = data.totais || {};
  const venda = Number(t.valor_venda != null ? t.valor_venda : data.valor_venda) || Number(data.valor_previsto) || 0;
  const custo = Number(t.valor_custo != null ? t.valor_custo : data.valor_custo) || 0;
  const lucro = Number(t.valor_lucro != null ? t.valor_lucro : data.valor_lucro) || (venda - custo);
  const pct = venda > 0 ? ((lucro / venda) * 100) : 0;
  return `
    <div class="os-lucro-card">
      <div><span>Custo</span><strong>${formatCurrency(custo)}</strong></div>
      <div><span>Venda</span><strong>${formatCurrency(venda)}</strong></div>
      <div class="${lucro < 0 ? 'neg' : ''}"><span>Lucro</span><strong>${formatCurrency(lucro)} (${pct.toFixed(0)}%)</strong></div>
    </div>`;
}

function osItensHtml(itens) {
  if (!itens || !itens.length) return '<p class="muted">Nenhum item lancado. Peca baixa estoque ao incluir.</p>';
  return `<table class="data-table os-itens-table"><thead><tr>
    <th>Tipo</th><th>Descricao</th><th>Qtd</th><th>Custo</th><th>Venda</th><th></th>
  </tr></thead><tbody>${itens.map(it => `<tr>
    <td>${it.tipo === 'servico' ? 'Servico' : 'Peca'}</td>
    <td>${escapeHtml(it.descricao)}</td>
    <td>${it.quantidade}</td>
    <td>${formatCurrency(it.preco_custo)}</td>
    <td>${formatCurrency(it.preco_unitario)}</td>
    <td><button type="button" class="btn-icon delete" data-os-item="${it.id}" title="Remover (estorna estoque)"><i class="fas fa-times"></i></button></td>
  </tr>`).join('')}</tbody></table>`;
}

function osHistHtml(hist) {
  if (!hist || !hist.length) return '<p class="muted">Sem historico para este aparelho/cliente.</p>';
  return `<table class="data-table os-itens-table"><thead><tr>
    <th>#</th><th>Status</th><th>Aparelho</th><th>Identificacao</th><th>Total</th><th>Data</th>
  </tr></thead><tbody>${hist.map(h => `<tr>
    <td>${h.id}</td>
    <td>${escapeHtml(h.status)}</td>
    <td>${escapeHtml(osVeiculoLabel(h))}</td>
    <td>${escapeHtml(h.placa || h.imei || h.serial || (h.km != null ? h.km + ' km' : '-'))}</td>
    <td>${formatCurrency(h.valor_venda || h.valor_previsto)}</td>
    <td>${formatDate(h.criado_em)}</td>
  </tr>`).join('')}</tbody></table>`;
}

async function showOSForm(id) {
  let data = { status: 'Aberta', tipo_aparelho: 'Veiculo', itens: [], historico: [], totais: { valor_custo: 0, valor_venda: 0, valor_lucro: 0 } };
  if (id) data = await API.ordensServico.get(id);
  const clientes = await API.clientes.all();
  const fechada = ['Entregue', 'Cancelada'].includes(data.status);
  document.querySelector('.modal-box')?.classList.add('wide');
  openModal(id ? `OS #${id}` : 'Nova Ordem de Serviço', `
    <form id="os-form">
      <div class="form-row">
        <div class="form-group"><label>Status</label>
          <select name="status">
            ${['Aberta','Em andamento','Pronta para entrega','Entregue','Cancelada'].map(s =>
              `<option ${data.status === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select></div>
        <div class="form-group"><label>Cliente</label>
          <div class="input-with-action">
            <select name="cliente_id" id="os-cliente-id"><option value="">Selecione...</option>
              ${clientes.map(c => `<option value="${c.id}" ${data.cliente_id == c.id ? 'selected' : ''}>${escapeHtml(c.nome)}</option>`).join('')}
            </select>
            <button type="button" class="btn-icon-square" id="os-cliente-toggle" title="Cadastrar cliente"><i class="fas fa-user-plus"></i></button>
          </div></div>
      </div>
      <div id="os-cliente-novo" class="os-cliente-novo hidden">
        <div class="form-row">
          <div class="form-group"><label>Nome *</label><input id="os-cli-nome" placeholder="Nome do cliente"></div>
          <div class="form-group"><label>Telefone / WhatsApp</label><input id="os-cli-tel" placeholder="(00) 00000-0000"></div>
        </div>
        <div class="form-group">
          <label class="check-label"><input type="checkbox" id="os-cli-whatsapp-opt-in"> Cliente autorizou receber avisos pelo WhatsApp</label>
        </div>
        <div class="form-row">
          <div class="form-group"><label>CPF/CNPJ</label><input id="os-cli-doc"></div>
          <div class="form-group os-cli-salvar-wrap"><button type="button" class="btn btn-outline" id="os-cli-salvar">Salvar cliente</button></div>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Tipo de aparelho</label>
          <select name="tipo_aparelho" id="os-tipo-aparelho">
            ${OS_TIPOS_APARELHO.map(t => `<option ${osTipoAparelho(data) === t ? 'selected' : ''}>${t}</option>`).join('')}
          </select></div>
        <div class="form-group"><label>Marca</label><input name="marca" value="${escapeHtml(data.marca || '')}" placeholder="Samsung, Dell, Honda..."></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Modelo</label><input name="modelo" value="${escapeHtml(data.modelo || data.equipamento || '')}" placeholder="Galaxy S21, Inspiron, CG 160"></div>
        <div class="form-group"><label>Cor</label><input name="cor" value="${escapeHtml(data.cor || '')}" placeholder="Preto, prata..."></div>
      </div>
      <div class="os-campos-veiculo form-row">
        <div class="form-group"><label>Placa</label><input name="placa" value="${escapeHtml(data.placa || '')}" placeholder="ABC1D23" maxlength="8"></div>
        <div class="form-group"><label>KM</label><input name="km" type="number" min="0" value="${data.km != null ? data.km : ''}"></div>
      </div>
      <div class="os-campos-eletronico form-row-3">
        <div class="form-group os-campo-imei"><label>IMEI</label><input name="imei" value="${escapeHtml(data.imei || '')}" placeholder="15 digitos" maxlength="15"></div>
        <div class="form-group"><label>N. serie</label><input name="serial" value="${escapeHtml(data.serial || '')}" placeholder="Serial"></div>
        <div class="form-group"><label>Senha / padrao</label><input name="senha" value="${escapeHtml(data.senha || '')}" placeholder="Senha do aparelho"></div>
      </div>
      <div class="form-group"><label>Acessorios deixados</label><input name="acessorios" value="${escapeHtml(data.acessorios || '')}" placeholder="Carregador, capa, chave reserva..."></div>
      <div class="form-group"><label>Solicitação</label><textarea name="solicitacao" rows="2">${escapeHtml(data.solicitacao || '')}</textarea></div>
      <div class="form-row">
        <div class="form-group"><label>Data prevista</label><input name="data_prevista" type="date" value="${toInputDate(data.data_prevista)}"></div>
        <div class="form-group"><label>Data entrega</label><input name="data_entrega" type="date" value="${toInputDate(data.data_entrega)}"></div>
      </div>
      <div class="form-group"><label>Observações</label><textarea name="observacoes" rows="2">${escapeHtml(data.observacoes || '')}</textarea></div>
      ${(!data.itens || !data.itens.length) ? `<div class="form-group"><label>Valor previsto (sem itens)</label><input name="valor_previsto" type="number" step="0.01" min="0" value="${data.valor_previsto || 0}"></div>` : ''}
    </form>
    ${osTotaisHtml(data)}
    ${id ? `
      <h4 class="os-sec">Pecas e servicos</h4>
      <div id="os-itens-wrap">${osItensHtml(data.itens)}</div>
      ${fechada ? '' : `
      <div class="os-add-item">
        <input id="os-item-busca" placeholder="Buscar peca ou servico no estoque">
        <input id="os-item-desc" placeholder="Ou descricao avulsa">
        <input id="os-item-qtd" type="number" min="0.001" step="0.001" value="1" title="Qtd">
        <input id="os-item-preco" type="number" min="0" step="0.01" placeholder="Preco">
        <select id="os-item-tipo"><option value="peca">Peca</option><option value="servico">Servico</option></select>
        <button type="button" class="btn btn-outline" id="os-item-add">Incluir</button>
      </div>
      <div id="os-item-sug" class="os-item-sug hidden"></div>`}
      <h4 class="os-sec">Historico do aparelho / cliente</h4>
      <div id="os-hist-wrap">${osHistHtml(data.historico)}</div>
    ` : '<p class="muted">Salve a OS para lancar pecas (baixa estoque) e servicos.</p>'}`,
    `${data.cliente_telefone && data.status === 'Pronta para entrega' ? `<button class="btn btn-outline" id="os-wa"><i class="fab fa-whatsapp"></i> Abrir WhatsApp</button>` : ''}
     ${data.status === 'Pronta para entrega' && ['Falhou', 'Ignorada'].includes(data.whatsapp_notificacao?.status) ? `<button class="btn btn-outline" id="os-wa-retry"><i class="fas fa-redo"></i> Reenviar aviso automático</button>` : ''}
     <button class="btn btn-outline modal-close-btn">Cancelar</button>
     <button class="btn btn-primary" id="os-save">Salvar</button>`);

  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.getElementById('os-wa')?.addEventListener('click', () => {
    abrirWhatsappCliente(data.cliente_telefone, data.mensagem_whatsapp);
  });
  document.getElementById('os-wa-retry')?.addEventListener('click', async () => {
    try {
      const result = await API.ordensServico.notificarWhatsapp(id);
      const notificacao = result.whatsapp_notificacao || {};
      if (notificacao.status === 'Enviada') showToast('Aviso enviado pelo WhatsApp', 'success');
      else showToast(notificacao.erro || 'Não foi possível enviar o aviso', 'error');
      closeModal();
      await renderOrdensServico();
      await showOSForm(id);
    } catch (err) { showToast(err.message, 'error'); }
  });
  const tipoEl = document.getElementById('os-tipo-aparelho');
  const aplicarCamposAparelho = () => {
    const t = tipoEl?.value || 'Outro';
    document.querySelectorAll('.os-campos-veiculo').forEach(el => el.classList.toggle('hidden', t !== 'Veiculo'));
    document.querySelectorAll('.os-campos-eletronico').forEach(el => el.classList.toggle('hidden', t === 'Veiculo'));
    document.querySelectorAll('.os-campo-imei').forEach(el => el.classList.toggle('hidden', t !== 'Celular' && t !== 'Tablet'));
  };
  if (tipoEl) { tipoEl.onchange = aplicarCamposAparelho; aplicarCamposAparelho(); }
  const novoCli = document.getElementById('os-cliente-novo');
  document.getElementById('os-cliente-toggle')?.addEventListener('click', () => {
    novoCli?.classList.toggle('hidden');
    if (novoCli && !novoCli.classList.contains('hidden')) document.getElementById('os-cli-nome')?.focus();
  });
  document.getElementById('os-cli-salvar')?.addEventListener('click', async () => {
    const nome = String(document.getElementById('os-cli-nome')?.value || '').trim();
    if (!nome) { showToast('Informe o nome do cliente', 'error'); return; }
    try {
      const r = await API.clientes.create({
        nome,
        telefone: String(document.getElementById('os-cli-tel')?.value || '').trim(),
        cpf_cnpj: String(document.getElementById('os-cli-doc')?.value || '').trim(),
        whatsapp_opt_in: document.getElementById('os-cli-whatsapp-opt-in')?.checked ? 1 : 0
      });
      const sel = document.getElementById('os-cliente-id');
      const opt = document.createElement('option');
      opt.value = r.id;
      opt.textContent = nome;
      opt.selected = true;
      sel.appendChild(opt);
      novoCli.classList.add('hidden');
      document.getElementById('os-cli-nome').value = '';
      document.getElementById('os-cli-tel').value = '';
      document.getElementById('os-cli-doc').value = '';
      document.getElementById('os-cli-whatsapp-opt-in').checked = false;
      showToast('Cliente cadastrado', 'success');
    } catch (err) { showToast(err.message, 'error'); }
  });
  document.getElementById('os-save').onclick = async () => {
    const fd = new FormData(document.getElementById('os-form'));
    const body = Object.fromEntries(fd);
    body.cliente_id = body.cliente_id || null;
    body.km = body.km === '' ? null : body.km;
    if (body.tipo_aparelho !== 'Veiculo') { body.placa = ''; body.km = null; }
    if (body.tipo_aparelho === 'Veiculo') { body.imei = ''; body.serial = ''; body.senha = ''; }
    try {
      let saved;
      let mudouParaPronta = false;
      if (id) {
        mudouParaPronta = data.status !== 'Pronta para entrega' && body.status === 'Pronta para entrega';
        saved = await API.ordensServico.update(id, body);
      }
      else {
        saved = await API.ordensServico.create(body);
        mudouParaPronta = body.status === 'Pronta para entrega';
      }
      if (mudouParaPronta && saved.whatsapp_notificacao?.status === 'Enviada') {
        showToast('OS salva e aviso enviado pelo WhatsApp', 'success');
      } else if (mudouParaPronta && saved.whatsapp_notificacao?.status === 'Falhou') {
        showToast(`OS salva, mas o WhatsApp falhou: ${saved.whatsapp_notificacao.erro}`, 'error');
      } else if (mudouParaPronta && saved.whatsapp_notificacao?.status === 'Ignorada') {
        showToast(`OS salva; aviso não enviado: ${saved.whatsapp_notificacao.erro}`, 'error');
      } else {
        showToast('Ordem salva!', 'success');
      }
      if (!id) {
        closeModal();
        await renderOrdensServico();
        return showOSForm(saved.id);
      }
      closeModal(); renderOrdensServico();
    } catch (err) { showToast(err.message, 'error'); }
  };

  if (!id || fechada) return;

  let osItemProd = null;
  const buscaEl = document.getElementById('os-item-busca');
  const sugEl = document.getElementById('os-item-sug');
  const buscarProd = debounce(async () => {
    const q = (buscaEl.value || '').trim();
    osItemProd = null;
    if (q.length < 2) { sugEl.classList.add('hidden'); sugEl.innerHTML = ''; return; }
    try {
      const r = await API.produtos.list({ search: q, page: 1, limit: 8 });
      const rows = r.data || [];
      if (!rows.length) { sugEl.innerHTML = '<div class="muted">Nenhum produto</div>'; sugEl.classList.remove('hidden'); return; }
      sugEl.innerHTML = rows.map(p => `<button type="button" class="os-sug" data-pid="${p.id}">${escapeHtml(p.nome)} · ${formatCurrency(p.preco)} <small>${p.tipo === 'servico' ? 'servico' : 'estoque ' + (p.estoque_disponivel != null ? p.estoque_disponivel : p.estoque)}</small></button>`).join('');
      sugEl.classList.remove('hidden');
      sugEl.querySelectorAll('[data-pid]').forEach(btn => {
        btn.onclick = () => {
          const p = rows.find(x => x.id === +btn.dataset.pid);
          if (!p) return;
          osItemProd = p;
          buscaEl.value = p.nome;
          document.getElementById('os-item-desc').value = p.nome;
          document.getElementById('os-item-preco').value = p.preco || 0;
          document.getElementById('os-item-tipo').value = p.tipo === 'servico' ? 'servico' : 'peca';
          sugEl.classList.add('hidden');
        };
      });
    } catch { sugEl.classList.add('hidden'); }
  }, 250);
  buscaEl.oninput = buscarProd;

  document.getElementById('os-item-add').onclick = async () => {
    const body = {
      produto_id: osItemProd?.id || null,
      descricao: document.getElementById('os-item-desc').value,
      quantidade: parseFloat(document.getElementById('os-item-qtd').value) || 1,
      preco_unitario: parseFloat(document.getElementById('os-item-preco').value),
      tipo: document.getElementById('os-item-tipo').value
    };
    if (osItemProd && (body.preco_unitario == null || Number.isNaN(body.preco_unitario))) body.preco_unitario = osItemProd.preco;
    try {
      const updated = await API.ordensServico.addItem(id, body);
      showToast('Item lancado', 'success');
      closeModal();
      showOSForm(updated.id);
    } catch (err) { showToast(err.message, 'error'); }
  };

  document.querySelectorAll('[data-os-item]').forEach(btn => {
    btn.onclick = async () => {
      if (!confirm('Remover este item? Peca volta ao estoque.')) return;
      try {
        await API.ordensServico.removeItem(id, btn.dataset.osItem);
        showToast('Item removido', 'success');
        closeModal();
        showOSForm(id);
      } catch (err) { showToast(err.message, 'error'); }
    };
  });
}

async function deleteOS(id) {
  if (!confirm('Deseja excluir esta ordem?')) return;
  try {
    await API.ordensServico.delete(id);
    showToast('Ordem excluída', 'success');
    renderOrdensServico();
  } catch (err) { showToast(err.message, 'error'); }
}

// ===================== CLIENTES =====================
async function renderClientes() {
  const st = pageState.clientes;
  const result = await API.clientes.list({ search: st.search, page: st.page, limit: st.limit });
  document.getElementById('content').innerHTML = `
    ${pageHeader('Clientes', 'Dashboard / Clientes')}
    ${renderTableToolbar(st.search, `Total de clientes: ${result.total}`, 'Novo Cliente')}
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr><th>#</th><th>Nome</th><th>CPF/CNPJ</th><th>Telefone</th><th>Email</th><th>Cidade</th><th>Acoes</th></tr></thead>
        <tbody id="table-body">${renderClientesRows(result.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindTableEvents('clientes', result, loadClientes);
  document.getElementById('table-new').onclick = () => showClienteForm();
}

function renderClientesRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="7">Nenhum registro encontrado</td></tr>';
  return data.map(c => `<tr>
    <td>${c.id}</td><td>${escapeHtml(c.nome)}</td><td>${escapeHtml(c.cpf_cnpj || '-')}</td>
    <td>${escapeHtml(c.telefone || '-')}${c.telefone ? ` <button type="button" class="btn-icon" title="WhatsApp" onclick="abrirWhatsappCliente(${JSON.stringify(String(c.telefone))})"><i class="fab fa-whatsapp"></i></button>` : ''}</td>
    <td>${escapeHtml(c.email || '-')}</td><td>${escapeHtml(c.cidade || '-')}</td>
    <td class="actions-cell">
      <button class="btn-icon edit" onclick="showClienteForm(${c.id})"><i class="fas fa-edit"></i></button>
      <button class="btn-icon delete" onclick="deleteCliente(${c.id})"><i class="fas fa-trash"></i></button>
    </td></tr>`).join('');
}

async function loadClientes() {
  const st = pageState.clientes;
  const result = await API.clientes.list({ search: st.search, page: st.page, limit: st.limit });
  document.getElementById('table-body').innerHTML = renderClientesRows(result.data);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadClientes();
  });
  document.querySelector('.toolbar-info').textContent = `Total de clientes: ${result.total}`;
}

async function showClienteForm(id) {
  let data = {};
  if (id) data = await API.clientes.get(id);
  openModal(id ? 'Editar Cliente' : 'Novo Cliente', `
    <form id="entity-form">
      <div class="form-group"><label>Nome *</label><input name="nome" value="${escapeHtml(data.nome || '')}" required></div>
      <div class="form-row">
        <div class="form-group"><label>CPF/CNPJ</label><input name="cpf_cnpj" value="${escapeHtml(data.cpf_cnpj || '')}"></div>
        <div class="form-group"><label>Telefone / WhatsApp</label>
          <div class="input-with-action">
            <input name="telefone" id="cliente-telefone" value="${escapeHtml(data.telefone || '')}" placeholder="(00) 00000-0000">
            <button type="button" class="btn-icon-square" id="cliente-whatsapp" title="Abrir WhatsApp"><i class="fab fa-whatsapp"></i></button>
          </div>
        </div>
      </div>
      <div class="form-group">
        <label class="check-label"><input type="checkbox" name="whatsapp_opt_in" value="1" ${data.whatsapp_opt_in ? 'checked' : ''}> Cliente autorizou receber avisos pelo WhatsApp</label>
      </div>
      <div class="form-group"><label>Email</label><input name="email" type="email" value="${escapeHtml(data.email || '')}"></div>
      <div class="form-group"><label>Endereço</label><input name="endereco" value="${escapeHtml(data.endereco || '')}"></div>
      <div class="form-row">
        <div class="form-group"><label>Cidade</label><input name="cidade" value="${escapeHtml(data.cidade || '')}"></div>
        <div class="form-group"><label>Estado</label><input name="estado" value="${escapeHtml(data.estado || '')}"></div>
      </div>
    </form>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button><button class="btn btn-primary" id="entity-save">Salvar</button>`);
  bindEntitySave(id, 'clientes', renderClientes);
  document.getElementById('cliente-whatsapp').onclick = () => {
    const n = String(document.getElementById('cliente-telefone').value || '').replace(/\D/g, '');
    if (!n) { showToast('Informe o telefone do cliente', 'error'); return; }
    const full = n.startsWith('55') ? n : (n.length >= 10 && n.length <= 11 ? '55' + n : n);
    window.open('https://wa.me/' + full, '_blank');
  };
}

function abrirWhatsappCliente(telefone, texto) {
  const n = String(telefone || '').replace(/\D/g, '');
  if (!n) { showToast('Informe o telefone do cliente', 'error'); return; }
  const full = n.startsWith('55') ? n : (n.length >= 10 && n.length <= 11 ? '55' + n : n);
  const msg = String(texto || '').trim();
  window.open('https://wa.me/' + full + (msg ? '?text=' + encodeURIComponent(msg) : ''), '_blank');
}

function abrirEmailCliente(email) {
  const e = String(email || '').trim();
  if (!e) { showToast('Informe o e-mail do cliente', 'error'); return; }
  window.open('mailto:' + e, '_blank');
}

async function crmRegistrarContato(id, tipo, extra) {
  if (!id) return;
  try {
    await API.crm.addInteracao(id, { tipo, descricao: extra || `Contato via ${tipo}` });
  } catch {}
}

async function deleteCliente(id) {
  if (!confirm('Deseja excluir este cliente?')) return;
  try {
    await API.clientes.delete(id);
    showToast('Cliente excluído', 'success'); renderClientes();
  } catch (err) { showToast(err.message, 'error'); }
}

const CRM_ETAPAS = ['Lead', 'Qualificacao', 'Proposta', 'Negociacao', 'Ganho', 'Perdido'];
const CRM_ORIGENS = ['Indicacao', 'WhatsApp', 'Loja', 'Telefone', 'Site', 'Marketplace', 'Visita', 'Outro'];
const CRM_INTERACOES = ['Ligacao', 'Reuniao', 'Email', 'WhatsApp', 'Nota', 'Proximo'];

function crmListParams(st) {
  const p = {};
  if (st.search) p.search = st.search;
  if (st.vendedor_id) p.vendedor_id = st.vendedor_id;
  if (st.tag) p.tag = st.tag;
  if (st.de) p.de = st.de;
  if (st.ate) p.ate = st.ate;
  return p;
}

async function renderCrm() {
  const st = pageState.crm;
  st.search = st.search || '';
  st.vendedor_id = st.vendedor_id || '';
  st.tag = st.tag || '';
  st.periodo = st.periodo || '';
  const result = await API.crm.list(crmListParams(st));
  const r = result.resumo || { total: 0, abertas: 0, ganhas: 0, valor_aberto: 0, ponderado: 0 };
  const kanban = result.kanban || {};
  const vendedores = result.vendedores || [];
  const tags = result.tags || [];
  const probs = result.probs || {};
  document.getElementById('content').innerHTML = `
    ${pageHeader('CRM', 'Dashboard / CRM')}
    <div class="stats-row stats-row-5">
      <div class="stat-card teal"><h4>Oportunidades</h4><div class="stat-value">${r.total || 0}</div></div>
      <div class="stat-card orange"><h4>Abertas</h4><div class="stat-value">${r.abertas || 0}</div></div>
      <div class="stat-card green"><h4>Ganhas</h4><div class="stat-value">${r.ganhas || 0}</div></div>
      <div class="stat-card blue"><h4>Pipeline</h4><div class="stat-value">${formatCurrency(r.valor_aberto || 0)}</div></div>
      <div class="stat-card"><h4>Ponderado</h4><div class="stat-value">${formatCurrency(r.ponderado || 0)}</div></div>
    </div>
    <div class="crm-filters">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input type="text" placeholder="Titulo, cliente ou tag..." value="${escapeHtml(st.search)}" id="crm-search">
      </div>
      <div class="form-group"><label>Periodo</label>
        <select id="crm-periodo">
          <option value="">Todos</option>
          ${[['hoje','Hoje'],['7dias','7 dias'],['30dias','30 dias'],['mes','Mes'],['ano','Ano']].map(([k,l]) =>
            `<option value="${k}" ${st.periodo === k ? 'selected' : ''}>${l}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label>De</label><input type="date" id="crm-de" value="${st.de || ''}"></div>
      <div class="form-group"><label>Ate</label><input type="date" id="crm-ate" value="${st.ate || ''}"></div>
      <div class="form-group"><label>Vendedor</label>
        <select id="crm-vendedor">
          <option value="">Todos</option>
          ${vendedores.map(u => `<option value="${u.id}" ${String(st.vendedor_id) === String(u.id) ? 'selected' : ''}>${escapeHtml(u.nome)}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label>Tag</label>
        <select id="crm-tag">
          <option value="">Todas</option>
          ${tags.map(t => `<option value="${escapeHtml(t)}" ${st.tag === t ? 'selected' : ''}>${escapeHtml(t)}</option>`).join('')}
        </select>
      </div>
      <button type="button" class="btn btn-outline" id="crm-probs" title="Probabilidade por etapa"><i class="fas fa-percent"></i> Probabilidades</button>
      <div class="toolbar-spacer"></div>
      <button class="btn btn-primary" id="crm-new"><i class="fas fa-plus"></i> Nova oportunidade</button>
    </div>
    <div class="kanban">
      ${CRM_ETAPAS.map(e => {
        const cards = kanban[e] || [];
        const soma = cards.reduce((s, o) => s + (Number(o.valor) || 0), 0);
        const pct = probs[e] != null ? ` · ${probs[e]}%` : '';
        return `<div class="kanban-col">
          <div class="kanban-head">${escapeHtml(e)}${pct} <span>${cards.length} · ${formatCurrency(soma)}</span></div>
          <div class="kanban-list">${cards.map(o => renderCrmCard(o)).join('') || '<div class="kanban-empty">Vazio</div>'}</div>
        </div>`;
      }).join('')}
    </div>`;
  document.getElementById('crm-new').onclick = () => showCrmForm();
  document.getElementById('crm-probs').onclick = () => showCrmProbs(probs);
  const search = document.getElementById('crm-search');
  search.oninput = debounce(() => { st.search = search.value; renderCrm(); }, 300);
  document.getElementById('crm-periodo').onchange = () => {
    st.periodo = document.getElementById('crm-periodo').value;
    if (st.periodo) {
      const range = relatorioDefaultRange(st.periodo);
      st.de = range.de; st.ate = range.ate;
    } else { st.de = ''; st.ate = ''; }
    renderCrm();
  };
  document.getElementById('crm-de').onchange = () => { st.de = document.getElementById('crm-de').value; st.periodo = 'custom'; renderCrm(); };
  document.getElementById('crm-ate').onchange = () => { st.ate = document.getElementById('crm-ate').value; st.periodo = 'custom'; renderCrm(); };
  document.getElementById('crm-vendedor').onchange = () => { st.vendedor_id = document.getElementById('crm-vendedor').value; renderCrm(); };
  document.getElementById('crm-tag').onchange = () => { st.tag = document.getElementById('crm-tag').value; renderCrm(); };
}

function renderCrmCard(o) {
  const tel = o.cliente_telefone
    ? `<button type="button" class="btn-icon" title="WhatsApp" onclick="crmAbrirWhatsapp(${o.id}, ${JSON.stringify(String(o.cliente_telefone))})"><i class="fab fa-whatsapp"></i></button>`
    : '';
  const mail = o.cliente_email
    ? `<button type="button" class="btn-icon" title="E-mail" onclick="crmAbrirEmail(${o.id}, ${JSON.stringify(String(o.cliente_email))})"><i class="fas fa-envelope"></i></button>`
    : '';
  const next = CRM_ETAPAS[CRM_ETAPAS.indexOf(o.etapa) + 1];
  const aberta = ['Lead', 'Qualificacao', 'Proposta', 'Negociacao'].includes(o.etapa);
  const tags = String(o.tags || '').split(/[,;#]+/).map(s => s.trim()).filter(Boolean);
  return `<div class="kanban-card">
    <strong>${escapeHtml(o.titulo)}</strong>
    <span>${escapeHtml(o.cliente_cadastro || o.cliente_nome || 'Sem cliente')}</span>
    <span class="kanban-valor">${formatCurrency(o.valor)} · ${o.probabilidade || 0}%</span>
    ${o.vendedor_nome ? `<span class="kanban-meta">${escapeHtml(o.vendedor_nome)}</span>` : ''}
    ${tags.length ? `<div class="kanban-tags">${tags.map(t => `<span class="kanban-tag">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
    <div class="kanban-actions">
      ${tel}${mail}
      <button class="btn-icon" title="Historico" onclick="showCrmForm(${o.id})"><i class="fas fa-stream"></i></button>
      <button class="btn-icon edit" title="Editar" onclick="showCrmForm(${o.id})"><i class="fas fa-edit"></i></button>
      ${aberta && next && next !== 'Ganho' && next !== 'Perdido' ? `<button class="btn-icon" title="Avancar" onclick="crmMover(${o.id}, '${next}')"><i class="fas fa-arrow-right"></i></button>` : ''}
      ${aberta ? `<button class="btn-icon" title="Ganhar" onclick="crmGanhar(${o.id})"><i class="fas fa-check"></i></button>
      <button class="btn-icon delete" title="Perder" onclick="crmPerder(${o.id})"><i class="fas fa-times"></i></button>` : ''}
    </div>
  </div>`;
}

async function crmAbrirWhatsapp(id, telefone) {
  abrirWhatsappCliente(telefone);
  await crmRegistrarContato(id, 'WhatsApp');
}

async function crmAbrirEmail(id, email) {
  abrirEmailCliente(email);
  await crmRegistrarContato(id, 'Email');
}

async function showCrmProbs(probs) {
  const p = probs || {};
  openModal('Probabilidade por etapa', `
    <form id="crm-prob-form">
      <p class="muted">O ponderado usa valor x probabilidade da oportunidade. Ao avancar a etapa, aplica o percentual configurado.</p>
      <div class="form-row">
        <div class="form-group"><label>Lead %</label><input name="Lead" type="number" min="0" max="100" value="${p.Lead ?? 10}"></div>
        <div class="form-group"><label>Qualificacao %</label><input name="Qualificacao" type="number" min="0" max="100" value="${p.Qualificacao ?? 30}"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Proposta %</label><input name="Proposta" type="number" min="0" max="100" value="${p.Proposta ?? 50}"></div>
        <div class="form-group"><label>Negociacao %</label><input name="Negociacao" type="number" min="0" max="100" value="${p.Negociacao ?? 80}"></div>
      </div>
    </form>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button><button class="btn btn-primary" id="crm-prob-save">Salvar</button>`);
  document.getElementById('crm-prob-save').onclick = async () => {
    const f = document.getElementById('crm-prob-form');
    const body = Object.fromEntries(new FormData(f).entries());
    try {
      await API.crm.saveConfig(body);
      closeModal(); showToast('Probabilidades salvas', 'success'); renderCrm();
    } catch (err) { showToast(err.message, 'error'); }
  };
}

async function crmMover(id, etapa) {
  try { await API.crm.mover(id, etapa); showToast('Etapa atualizada', 'success'); renderCrm(); }
  catch (err) { showToast(err.message, 'error'); }
}
async function crmGanhar(id) {
  try { await API.crm.ganhar(id); showToast('Oportunidade ganha', 'success'); renderCrm(); }
  catch (err) { showToast(err.message, 'error'); }
}
async function crmPerder(id) {
  if (!confirm('Marcar como perdida?')) return;
  try { await API.crm.perder(id); showToast('Oportunidade perdida', 'success'); renderCrm(); }
  catch (err) { showToast(err.message, 'error'); }
}

function renderCrmTimeline(items) {
  if (!items?.length) return '<p class="muted">Nenhuma interacao ainda.</p>';
  return items.map(i => `<div class="crm-tl-item">
    <strong>${escapeHtml(i.tipo)}</strong>
    <span>${escapeHtml(i.descricao || '')}</span>
    ${i.proximo_passo ? `<span>Proximo: ${escapeHtml(i.proximo_passo)}</span>` : ''}
    <span>${escapeHtml(i.usuario_nome || '')} · ${formatDateTime(i.criado_em)}</span>
  </div>`).join('');
}

async function showCrmForm(id) {
  let data = {};
  const clientes = await API.clientes.all().catch(() => []);
  const cfg = await API.crm.config().catch(() => ({ vendedores: [] }));
  const usuarios = cfg.vendedores || [];
  if (id) data = await API.crm.get(id);
  const interacoes = data.interacoes || [];
  const tel = data.cliente_telefone || (clientes.find(c => c.id === Number(data.cliente_id)) || {}).telefone;
  const mail = data.cliente_email || (clientes.find(c => c.id === Number(data.cliente_id)) || {}).email;
  openModal(id ? 'Editar oportunidade' : 'Nova oportunidade', `
    <form id="entity-form">
      <div class="form-group"><label>Titulo *</label><input name="titulo" value="${escapeHtml(data.titulo || '')}" required></div>
      <div class="form-row">
        <div class="form-group"><label>Cliente</label>
          <select name="cliente_id">
            <option value="">—</option>
            ${clientes.map(c => `<option value="${c.id}" ${Number(data.cliente_id) === c.id ? 'selected' : ''}>${escapeHtml(c.nome)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group"><label>Nome (se avulso)</label><input name="cliente_nome" value="${escapeHtml(data.cliente_nome || '')}"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Valor</label><input name="valor" type="number" step="0.01" min="0" value="${data.valor || 0}"></div>
        <div class="form-group"><label>Etapa</label>
          <select name="etapa">${CRM_ETAPAS.map(e => `<option ${data.etapa === e ? 'selected' : ''}>${e}</option>`).join('')}</select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Probabilidade %</label><input name="probabilidade" type="number" min="0" max="100" value="${data.probabilidade ?? ''}" placeholder="Padrao da etapa"></div>
        <div class="form-group"><label>Vendedor</label>
          <select name="vendedor_id">
            <option value="">—</option>
            ${(Array.isArray(usuarios) ? usuarios : []).map(u => `<option value="${u.id}" ${Number(data.vendedor_id) === u.id ? 'selected' : ''}>${escapeHtml(u.nome)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Origem</label>
          <select name="origem">${CRM_ORIGENS.map(e => `<option ${data.origem === e ? 'selected' : ''}>${e}</option>`).join('')}</select>
        </div>
        <div class="form-group"><label>Previsao</label><input name="previsao_fechamento" type="date" value="${toInputDate(data.previsao_fechamento)}"></div>
      </div>
      <div class="form-group"><label>Tags</label><input name="tags" value="${escapeHtml(data.tags || '')}" placeholder="vip, urgente, reforma"></div>
      <div class="form-group"><label>Observacao</label><textarea name="observacao" rows="2">${escapeHtml(data.observacao || '')}</textarea></div>
    </form>
    ${id ? `<div class="crm-contato-bar" style="display:flex;gap:8px;margin:8px 0;flex-wrap:wrap">
      ${tel ? `<button type="button" class="btn btn-outline" id="crm-wa"><i class="fab fa-whatsapp"></i> WhatsApp</button>` : ''}
      ${mail ? `<button type="button" class="btn btn-outline" id="crm-mail"><i class="fas fa-envelope"></i> E-mail</button>` : ''}
    </div>
    <h4>Historico</h4>
    <div class="crm-timeline" id="crm-timeline">${renderCrmTimeline(interacoes)}</div>
    <form id="crm-inter-form" style="margin-top:8px">
      <div class="form-row">
        <div class="form-group"><label>Tipo</label>
          <select name="tipo">${CRM_INTERACOES.map(t => `<option>${t}</option>`).join('')}</select>
        </div>
        <div class="form-group"><label>Proximo passo</label><input name="proximo_passo" placeholder="Retornar sexta 10h"></div>
      </div>
      <div class="form-group"><label>Anotacao</label><textarea name="descricao" rows="2" placeholder="Ligacao, reuniao, e-mail..."></textarea></div>
      <button type="button" class="btn btn-teal" id="crm-inter-save">Registrar interacao</button>
    </form>` : ''}`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button><button class="btn btn-primary" id="entity-save">Salvar</button>`);
  document.getElementById('entity-save').onclick = async () => {
    const f = document.getElementById('entity-form');
    const body = Object.fromEntries(new FormData(f).entries());
    body.valor = Number(body.valor) || 0;
    body.cliente_id = body.cliente_id ? Number(body.cliente_id) : null;
    body.vendedor_id = body.vendedor_id ? Number(body.vendedor_id) : null;
    if (body.probabilidade === '') delete body.probabilidade;
    else body.probabilidade = Number(body.probabilidade);
    try {
      if (id) await API.crm.update(id, body);
      else await API.crm.create(body);
      closeModal(); showToast('Salvo', 'success'); renderCrm();
    } catch (err) { showToast(err.message, 'error'); }
  };
  const wa = document.getElementById('crm-wa');
  if (wa) wa.onclick = () => crmAbrirWhatsapp(id, tel);
  const em = document.getElementById('crm-mail');
  if (em) em.onclick = () => crmAbrirEmail(id, mail);
  const interSave = document.getElementById('crm-inter-save');
  if (interSave) interSave.onclick = async () => {
    const f = document.getElementById('crm-inter-form');
    const body = Object.fromEntries(new FormData(f).entries());
    try {
      await API.crm.addInteracao(id, body);
      showToast('Interacao registrada', 'success');
      const r = await API.crm.interacoes(id);
      document.getElementById('crm-timeline').innerHTML = renderCrmTimeline(r.data || []);
      f.reset();
    } catch (err) { showToast(err.message, 'error'); }
  };
}

const CTR_STATUS = ['Ativo', 'Pausado', 'Encerrado'];
const CTR_PERIOD = ['Mensal', 'Trimestral', 'Semestral', 'Anual'];
const CTR_INDICES = ['Nenhum', 'IGP-M', 'IPCA', 'Manual'];

function ctrAdimplenciaClass(s) {
  if (s === 'Adimplente') return 'Recebido';
  if (s === 'Inadimplente') return 'Recusado';
  if (s === 'Em aberto') return 'Aguardando';
  return 'Aguardando';
}

async function renderContratos() {
  const st = pageState.contratos;
  st.status = st.status || '';
  const result = await API.contratos.list({ search: st.search, page: st.page, limit: st.limit, status: st.status });
  const r = result.resumo || { total: 0, ativos: 0, mrr: 0, alerta_vigencia: 0, inadimplentes: 0 };
  document.getElementById('content').innerHTML = `
    ${pageHeader('Contratos', 'Dashboard / Contratos')}
    <div class="stats-row stats-row-4">
      <div class="stat-card teal"><h4>Contratos</h4><div class="stat-value">${r.total || 0}</div></div>
      <div class="stat-card green"><h4>Ativos</h4><div class="stat-value">${r.ativos || 0}</div></div>
      <div class="stat-card blue"><h4>MRR</h4><div class="stat-value">${formatCurrency(r.mrr || 0)}</div></div>
      <div class="stat-card orange"><h4>Vigencia / Inadimplentes</h4><div class="stat-value">${r.alerta_vigencia || 0} / ${r.inadimplentes || 0}</div></div>
    </div>
    <div class="fin-tabs">
      ${[{ key: '', label: 'Todos' }, ...CTR_STATUS.map(s => ({ key: s, label: s }))].map(t =>
        `<button class="fin-tab ${st.status === t.key ? 'active' : ''}" data-ctr-tab="${t.key}">${escapeHtml(t.label)}</button>`
      ).join('')}
    </div>
    ${renderTableToolbar(st.search, `Total: ${result.total}`, 'Novo contrato')}
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr><th>#</th><th>Status</th><th>Cliente</th><th>Descricao</th><th>Valor</th><th>Periodo</th><th>Proximo</th><th>Adimplencia</th><th>Acoes</th></tr></thead>
        <tbody id="table-body">${renderContratosRows(result.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindTableEvents('contratos', result, loadContratos);
  document.getElementById('table-new').onclick = () => showContratoForm();
  document.querySelectorAll('[data-ctr-tab]').forEach(btn => {
    btn.onclick = () => { st.status = btn.dataset.ctrTab; st.page = 1; renderContratos(); };
  });
}

function renderContratosRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="9">Nenhum contrato</td></tr>';
  return data.map(c => {
    const sit = (c.adimplencia && c.adimplencia.situacao) || 'Sem faturas';
    const alertas = [
      c.alerta_vigencia ? '<span class="status-badge cancelada" title="Vigencia proxima">Fim</span>' : '',
      c.precisa_reajuste ? '<span class="status-badge aguardando" title="Reajuste anual">Reajuste</span>' : '',
      c.has_anexo ? '<i class="fas fa-paperclip" title="Anexo"></i>' : ''
    ].filter(Boolean).join(' ');
    return `<tr>
    <td>${c.id}</td>
    <td><span class="status-badge ${statusClass(c.status === 'Ativo' ? 'Recebido' : c.status === 'Pausado' ? 'Aguardando' : 'Recusado')}">${escapeHtml(c.status)}</span> ${alertas}</td>
    <td>${escapeHtml(c.cliente_nome || '-')}</td>
    <td>${escapeHtml(c.descricao)}</td>
    <td>${formatCurrency(c.valor)}</td>
    <td>${escapeHtml(c.periodicidade)}${c.auto_faturar ? ' <i class="fas fa-bolt" title="Auto-faturar"></i>' : ''}</td>
    <td>${formatDate(c.proximo_faturamento)}</td>
    <td><span class="status-badge ${statusClass(ctrAdimplenciaClass(sit))}">${escapeHtml(sit)}</span></td>
    <td class="actions-cell">
      ${c.status === 'Ativo' ? `<button class="btn-icon" title="Faturar" onclick="faturarContrato(${c.id})"><i class="fas fa-file-invoice-dollar"></i></button>` : ''}
      ${c.precisa_reajuste ? `<button class="btn-icon" title="Reajustar" onclick="reajustarContrato(${c.id})"><i class="fas fa-percent"></i></button>` : ''}
      <button class="btn-icon edit" onclick="showContratoForm(${c.id})"><i class="fas fa-edit"></i></button>
      ${c.status !== 'Encerrado' ? `<button class="btn-icon" title="Encerrar" onclick="encerrarContrato(${c.id})"><i class="fas fa-stop"></i></button>` : ''}
    </td></tr>`;
  }).join('');
}

async function loadContratos() {
  const st = pageState.contratos;
  const result = await API.contratos.list({ search: st.search, page: st.page, limit: st.limit, status: st.status });
  document.getElementById('table-body').innerHTML = renderContratosRows(result.data);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadContratos();
  });
}

async function faturarContrato(id) {
  try { await API.contratos.faturar(id); showToast('Fatura gerada no Financeiro', 'success'); renderContratos(); }
  catch (err) { showToast(err.message, 'error'); }
}
async function encerrarContrato(id) {
  if (!confirm('Encerrar este contrato?')) return;
  try { await API.contratos.update(id, { status: 'Encerrado' }); showToast('Encerrado', 'success'); renderContratos(); }
  catch (err) { showToast(err.message, 'error'); }
}
async function reajustarContrato(id) {
  const pct = prompt('Percentual de reajuste (ex: 4.5 para IGP-M/IPCA):');
  if (pct == null || pct === '') return;
  try {
    const r = await API.contratos.reajustar(id, { percentual: Number(pct) });
    showToast(`Reajuste ${r.percentual}%: ${formatCurrency(r.valor)}`, 'success');
    renderContratos();
  } catch (err) { showToast(err.message, 'error'); }
}

async function showContratoForm(id) {
  let data = { periodicidade: 'Mensal', dia_vencimento: 10, status: 'Ativo', indice_reajuste: 'Nenhum', auto_faturar: 0 };
  const clientes = await API.clientes.all().catch(() => []);
  if (id) data = await API.contratos.get(id);
  const sit = (data.adimplencia && data.adimplencia.situacao) || '';
  openModal(id ? 'Editar contrato' : 'Novo contrato', `
    <form id="entity-form">
      <div class="form-group"><label>Cliente *</label>
        <select name="cliente_id" required>
          <option value="">Selecione</option>
          ${clientes.map(c => `<option value="${c.id}" ${Number(data.cliente_id) === c.id ? 'selected' : ''}>${escapeHtml(c.nome)}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label>Descricao *</label><input name="descricao" value="${escapeHtml(data.descricao || '')}" required></div>
      <div class="form-row">
        <div class="form-group"><label>Valor</label><input name="valor" type="number" step="0.01" min="0" value="${data.valor || 0}"></div>
        <div class="form-group"><label>Periodicidade</label>
          <select name="periodicidade">${CTR_PERIOD.map(p => `<option ${data.periodicidade === p ? 'selected' : ''}>${p}</option>`).join('')}</select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Inicio</label><input name="inicio" type="date" value="${toInputDate(data.inicio) || hojeLocalIso()}"></div>
        <div class="form-group"><label>Fim (vigencia)</label><input name="fim" type="date" value="${toInputDate(data.fim) || ''}"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Dia vencimento</label><input name="dia_vencimento" type="number" min="1" max="28" value="${data.dia_vencimento || 10}"></div>
        <div class="form-group"><label>Indice reajuste</label>
          <select name="indice_reajuste">${CTR_INDICES.map(p => `<option ${data.indice_reajuste === p ? 'selected' : ''}>${p}</option>`).join('')}</select>
        </div>
      </div>
      <div class="form-group">
        <label><input type="checkbox" name="auto_faturar" value="1" ${data.auto_faturar ? 'checked' : ''}> Faturar automaticamente (5 dias antes)</label>
      </div>
      <div class="form-group"><label>Anexo (PDF ou imagem, max 5MB)</label>
        <input type="file" id="contrato-anexo-file" accept="application/pdf,image/*">
        <input type="hidden" name="anexo" id="contrato-anexo-value" value="">
        <input type="hidden" name="anexo_nome" id="contrato-anexo-nome" value="${escapeHtml(data.anexo_nome || '')}">
        <p class="muted" id="contrato-anexo-label">${data.has_anexo || data.anexo_nome ? escapeHtml(data.anexo_nome || 'Arquivo anexado') : 'Nenhum anexo'}</p>
      </div>
      ${sit ? `<p class="muted">Adimplencia: ${escapeHtml(sit)}${data.alerta_vigencia ? ' · Vigencia proxima' : ''}${data.precisa_reajuste ? ' · Reajuste anual devido' : ''}</p>` : ''}
      <div class="form-group"><label>Observacao</label><textarea name="observacao" rows="2">${escapeHtml(data.observacao || '')}</textarea></div>
    </form>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button><button class="btn btn-primary" id="entity-save">Salvar</button>`);
  const file = document.getElementById('contrato-anexo-file');
  if (file) file.onchange = () => {
    const f = file.files && file.files[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { showToast('Anexo deve ter no maximo 5MB', 'error'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      document.getElementById('contrato-anexo-value').value = reader.result;
      document.getElementById('contrato-anexo-nome').value = f.name;
      document.getElementById('contrato-anexo-label').textContent = f.name;
    };
    reader.readAsDataURL(f);
  };
  document.getElementById('entity-save').onclick = async () => {
    const body = Object.fromEntries(new FormData(document.getElementById('entity-form')).entries());
    body.valor = Number(body.valor) || 0;
    body.cliente_id = Number(body.cliente_id);
    body.dia_vencimento = Number(body.dia_vencimento) || 10;
    body.auto_faturar = document.querySelector('#entity-form [name=auto_faturar]')?.checked ? 1 : 0;
    if (!body.fim) body.fim = null;
    if (!body.anexo) { delete body.anexo; delete body.anexo_nome; }
    try {
      if (id) await API.contratos.update(id, body);
      else await API.contratos.create(body);
      closeModal(); showToast('Salvo', 'success'); renderContratos();
    } catch (err) { showToast(err.message, 'error'); }
  };
}

async function renderNotasFiscais(tipo) {
  const key = tipo === 'nfse' ? 'nfse' : 'nfe';
  const api = API[key];
  const titulo = key === 'nfse' ? 'NFS-e' : 'NF-e';
  const st = pageState[key];
  st.status = st.status || '';
  const result = await api.list({ search: st.search, page: st.page, limit: st.limit, status: st.status });
  const r = result.resumo || { total: 0, autorizadas: 0, rascunhos: 0, valor: 0 };
  document.getElementById('content').innerHTML = `
    ${pageHeader(titulo, 'Dashboard / ' + titulo)}
    <div class="stats-row stats-row-4">
      <div class="stat-card teal"><h4>Notas</h4><div class="stat-value">${r.total || 0}</div></div>
      <div class="stat-card green"><h4>Autorizadas</h4><div class="stat-value">${r.autorizadas || 0}</div></div>
      <div class="stat-card orange"><h4>Rascunhos</h4><div class="stat-value">${r.rascunhos || 0}</div></div>
      <div class="stat-card blue"><h4>Valor</h4><div class="stat-value">${formatCurrency(r.valor || 0)}</div></div>
    </div>
    <p class="muted">Emissao em simulacao local (sem SEFAZ/prefeitura). Use para treinar o fluxo; ative certificado na NFC-e para o varejo.</p>
    ${renderTableToolbar(st.search, `Total: ${result.total}`, 'Nova nota')}
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr><th>#</th><th>Numero</th><th>Status</th><th>Destinatario</th><th>Total</th><th>Chave</th><th>Acoes</th></tr></thead>
        <tbody id="table-body">${renderNotasRows(result.data, key)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindTableEvents(key, result, () => loadNotas(key));
  document.getElementById('table-new').onclick = () => showNotaForm(key);
}

function renderNotasRows(data, key) {
  if (!data.length) return '<tr class="empty-row"><td colspan="7">Nenhuma nota</td></tr>';
  return data.map(n => `<tr>
    <td>${n.id}</td><td>${n.numero || '-'}</td>
    <td><span class="status-badge ${statusClass(n.status === 'Autorizada' ? 'Recebido' : n.status === 'Cancelada' ? 'Recusado' : 'Aguardando')}">${escapeHtml(n.status)}</span></td>
    <td>${escapeHtml(n.destinatario_nome || n.cliente_nome || '-')}</td>
    <td>${formatCurrency(n.total)}</td>
    <td class="mono">${escapeHtml((n.chave || '').slice(0, 20) || '-')}</td>
    <td class="actions-cell">
      ${n.status === 'Rascunho' ? `<button class="btn-icon" title="Emitir" onclick="emitirNota('${key}',${n.id})"><i class="fas fa-paper-plane"></i></button>` : ''}
      ${n.xml ? `<a class="btn-icon" href="${API[key].xmlUrl(n.id)}" title="XML"><i class="fas fa-file-code"></i></a>` : ''}
      ${n.status === 'Autorizada' ? `<button class="btn-icon delete" title="Cancelar" onclick="cancelarNota('${key}',${n.id})"><i class="fas fa-ban"></i></button>` : ''}
    </td></tr>`).join('');
}

async function loadNotas(key) {
  const st = pageState[key];
  const result = await API[key].list({ search: st.search, page: st.page, limit: st.limit, status: st.status });
  document.getElementById('table-body').innerHTML = renderNotasRows(result.data, key);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadNotas(key);
  });
}

async function emitirNota(key, id) {
  try { await API[key].emitir(id); showToast('Nota autorizada (simulacao)', 'success'); renderNotasFiscais(key); }
  catch (err) { showToast(err.message, 'error'); }
}
async function cancelarNota(key, id) {
  if (!confirm('Cancelar esta nota?')) return;
  try { await API[key].cancelar(id); showToast('Cancelada', 'success'); renderNotasFiscais(key); }
  catch (err) { showToast(err.message, 'error'); }
}

async function showNotaForm(key) {
  const clientes = await API.clientes.all().catch(() => []);
  openModal(key === 'nfse' ? 'Nova NFS-e' : 'Nova NF-e', `
    <form id="entity-form">
      <div class="form-group"><label>Cliente</label>
        <select name="cliente_id" id="nota-cliente">
          <option value="">Avulso</option>
          ${clientes.map(c => `<option value="${c.id}" data-doc="${escapeHtml(c.cpf_cnpj || '')}" data-nome="${escapeHtml(c.nome)}" data-uf="${escapeHtml(c.estado || '')}">${escapeHtml(c.nome)}</option>`).join('')}
        </select>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Destinatario *</label><input name="destinatario_nome" id="nota-nome" required></div>
        <div class="form-group"><label>CPF/CNPJ *</label><input name="destinatario_doc" id="nota-doc" required></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>UF</label><input name="destinatario_uf" id="nota-uf" maxlength="2"></div>
        <div class="form-group"><label>Natureza</label><input name="natureza" value="${key === 'nfse' ? 'Prestacao de servicos' : 'Venda de mercadoria'}"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Descricao do item *</label><input name="item_desc" required></div>
        <div class="form-group"><label>Valor *</label><input name="item_valor" type="number" step="0.01" min="0" required></div>
      </div>
    </form>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button><button class="btn btn-primary" id="entity-save">Salvar</button>`);
  document.getElementById('nota-cliente').onchange = (e) => {
    const opt = e.target.selectedOptions[0];
    if (!opt || !opt.value) return;
    document.getElementById('nota-nome').value = opt.dataset.nome || '';
    document.getElementById('nota-doc').value = opt.dataset.doc || '';
    document.getElementById('nota-uf').value = opt.dataset.uf || '';
  };
  document.getElementById('entity-save').onclick = async () => {
    const f = document.getElementById('entity-form');
    const body = Object.fromEntries(new FormData(f).entries());
    body.cliente_id = body.cliente_id ? Number(body.cliente_id) : null;
    body.itens = [{ descricao: body.item_desc, quantidade: 1, preco_unitario: Number(body.item_valor) || 0 }];
    try {
      await API[key].create(body);
      closeModal(); showToast('Rascunho salvo', 'success'); renderNotasFiscais(key);
    } catch (err) { showToast(err.message, 'error'); }
  };
}

async function renderProducao() {
  const st = pageState.producao;
  st.tab = st.tab || 'ops';
  if (st.tab === 'abc') return renderCurvaAbc();
  st.status = st.status || '';
  const result = await API.producao.list({ search: st.search, page: st.page, limit: st.limit, status: st.status });
  const r = result.resumo || { total: 0, abertas: 0, producao: 0, concluidas: 0 };
  document.getElementById('content').innerHTML = `
    ${pageHeader('Producao', 'Dashboard / Producao')}
    <div class="stats-row stats-row-4">
      <div class="stat-card teal"><h4>OPs</h4><div class="stat-value">${r.total || 0}</div></div>
      <div class="stat-card orange"><h4>Abertas</h4><div class="stat-value">${r.abertas || 0}</div></div>
      <div class="stat-card blue"><h4>Em producao</h4><div class="stat-value">${r.producao || 0}</div></div>
      <div class="stat-card green"><h4>Concluidas</h4><div class="stat-value">${r.concluidas || 0}</div></div>
    </div>
    <div class="fin-tabs">
      <button class="fin-tab active" id="op-tab-ops">Ordens de producao</button>
      <button class="fin-tab" id="op-tab-abc">Curva ABC</button>
    </div>
    ${renderTableToolbar(st.search, `Total: ${result.total}`, 'Nova OP')}
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr><th>#</th><th>Status</th><th>Produto</th><th>Qtd</th><th>Criada</th><th>Acoes</th></tr></thead>
        <tbody id="table-body">${renderOpRows(result.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindTableEvents('producao', result, loadProducao);
  document.getElementById('table-new').onclick = () => showOpForm();
  document.getElementById('op-tab-abc').onclick = () => { st.tab = 'abc'; renderProducao(); };
}

function renderOpRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="6">Nenhuma OP</td></tr>';
  return data.map(o => `<tr>
    <td>${o.id}</td>
    <td><span class="status-badge ${statusClass(o.status === 'Concluida' ? 'Recebido' : o.status === 'Cancelada' ? 'Recusado' : o.status === 'Em producao' ? 'Aprovado' : 'Aguardando')}">${escapeHtml(o.status)}</span></td>
    <td>${escapeHtml(o.produto_nome || '-')}</td>
    <td>${o.quantidade}</td>
    <td>${formatDateTime(o.criado_em)}</td>
    <td class="actions-cell">
      ${o.status === 'Aberta' ? `<button class="btn-icon" title="Iniciar" onclick="opAcao('iniciar',${o.id})"><i class="fas fa-play"></i></button>` : ''}
      ${o.status === 'Em producao' ? `<button class="btn-icon" title="Concluir" onclick="opAcao('concluir',${o.id})"><i class="fas fa-check"></i></button>` : ''}
      ${o.status === 'Aberta' || o.status === 'Em producao' ? `<button class="btn-icon delete" title="Cancelar" onclick="opAcao('cancelar',${o.id})"><i class="fas fa-ban"></i></button>` : ''}
    </td></tr>`).join('');
}

async function loadProducao() {
  const st = pageState.producao;
  const result = await API.producao.list({ search: st.search, page: st.page, limit: st.limit, status: st.status });
  document.getElementById('table-body').innerHTML = renderOpRows(result.data);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadProducao();
  });
}

async function opAcao(acao, id) {
  try {
    if (acao === 'iniciar') await API.producao.iniciar(id);
    else if (acao === 'concluir') await API.producao.concluir(id);
    else {
      if (!confirm('Cancelar OP?')) return;
      await API.producao.cancelar(id);
    }
    showToast('OK', 'success'); renderProducao();
  } catch (err) { showToast(err.message, 'error'); }
}

async function showOpForm() {
  const produtos = await API.produtos.all().catch(() => []);
  openModal('Nova ordem de producao', `
    <form id="entity-form">
      <div class="form-group"><label>Produto acabado *</label>
        <select name="produto_id" required>
          <option value="">Selecione (kit ou produto com composicao)</option>
          ${produtos.map(p => `<option value="${p.id}">${escapeHtml(p.nome)} (${escapeHtml(p.codigo || '')})</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label>Quantidade *</label><input name="quantidade" type="number" step="0.0001" min="0.0001" value="1" required></div>
      <div class="form-group"><label>Observacao</label><textarea name="observacao" rows="2"></textarea></div>
    </form>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button><button class="btn btn-primary" id="entity-save">Salvar</button>`);
  document.getElementById('entity-save').onclick = async () => {
    const body = Object.fromEntries(new FormData(document.getElementById('entity-form')).entries());
    body.produto_id = Number(body.produto_id);
    body.quantidade = Number(body.quantidade);
    try {
      await API.producao.create(body);
      closeModal(); showToast('OP criada', 'success'); renderProducao();
    } catch (err) { showToast(err.message, 'error'); }
  };
}

async function renderCurvaAbc() {
  const st = pageState.producao;
  const abc = await API.producao.curvaAbc({});
  document.getElementById('content').innerHTML = `
    ${pageHeader('Producao', 'Dashboard / Producao')}
    <div class="fin-tabs">
      <button class="fin-tab" id="op-tab-ops">Ordens de producao</button>
      <button class="fin-tab active" id="op-tab-abc">Curva ABC</button>
    </div>
    <p class="muted">Classificacao pelo faturamento do mes: A ate 80%, B ate 95%, C o restante.</p>
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr><th>#</th><th>Produto</th><th>Qtd</th><th>Valor</th><th>%</th><th>Acum.</th><th>Classe</th></tr></thead>
        <tbody>${(abc.data || []).map(r => `<tr>
          <td>${r.posicao}</td><td>${escapeHtml(r.nome)}</td><td>${r.quantidade}</td>
          <td>${formatCurrency(r.valor)}</td><td>${r.percentual}%</td><td>${r.acumulado}%</td>
          <td><span class="status-badge ${r.classe === 'A' ? 'compra-recebido' : r.classe === 'B' ? 'compra-aprovado' : 'compra-aguardando'}">${r.classe}</span></td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="7">Sem vendas no periodo</td></tr>'}</tbody>
      </table>
    </div>`;
  document.getElementById('op-tab-ops').onclick = () => { st.tab = 'ops'; renderProducao(); };
}

// ===================== PRODUTOS =====================
async function renderProdutos() {
  const st = pageState.produtos;
  st.categoria = st.categoria || '';
  const [result, categorias] = await Promise.all([
    API.produtos.list({ search: st.search, page: st.page, limit: st.limit, categoria: st.categoria }),
    API.categorias.all().catch(() => [])
  ]);
  document.getElementById('content').innerHTML = `
    ${pageHeader('Produtos', 'Dashboard / Produtos')}
    <div class="toolbar">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input type="text" placeholder="Pesquisar..." value="${escapeHtml(st.search || '')}" id="table-search">
      </div>
      <select id="produtos-filtro-categoria" class="toolbar-select" title="Filtrar por categoria">
        <option value="">Todas as categorias</option>
        ${categorias.map(c => `<option value="${escapeHtml(c.nome)}" ${st.categoria === c.nome ? 'selected' : ''}>${escapeHtml(c.nome)}</option>`).join('')}
      </select>
      <span class="toolbar-info">Total de produtos: ${result.total}</span>
      <div class="toolbar-spacer"></div>
      <button class="btn-icon-square" id="produtos-settings" title="Opções"><i class="fas fa-cog"></i></button>
      <button class="btn btn-outline" id="produtos-categorias" title="Categorias de estoque"><i class="fas fa-tags"></i> Categorias</button>
      <button class="btn btn-outline" id="produtos-estoque" title="Busca de estoque"><i class="fas fa-warehouse"></i> Estoque</button>
      <a class="btn btn-outline" href="/loja" target="_blank" title="Vitrine digital"><i class="fas fa-store"></i> Loja</a>
      <button class="btn btn-outline" id="produtos-importar" title="Importar produtos"><i class="fas fa-file-import"></i> Importar</button>
      <button class="btn btn-outline" id="produtos-exportar" title="Exportar produtos"><i class="fas fa-file-export"></i> Exportar</button>
      <button class="btn btn-success" id="produtos-promocoes"><i class="fas fa-percent"></i> Promocoes</button>
      <button class="btn btn-primary" id="table-new">Adicionar</button>
    </div>
    <div class="table-wrapper">
      <table class="data-table produtos-table">
        <thead><tr>
          <th>#</th>
          <th>Foto</th>
          <th>Nome</th>
          <th>Marca</th>
          <th>Aplicação</th>
          <th>Codigo barras</th>
          <th>Preço Venda</th>
          <th>Preço Custo</th>
          <th>qtd <i class="fas fa-check-circle th-ok"></i></th>
          <th>qtd <i class="fas fa-exclamation-triangle th-warn"></i></th>
          <th>Ações</th>
        </tr></thead>
        <tbody id="table-body">${renderProdutosRows(result.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindTableEvents('produtos', result, loadProdutos);
  document.getElementById('table-new').onclick = () => showProdutoForm();
  document.getElementById('produtos-promocoes').onclick = () => showPromocoesLista();
  document.getElementById('produtos-settings').onclick = () => showProdutosOpcoes();
  document.getElementById('produtos-categorias').onclick = () => navigate('categorias');
  document.getElementById('produtos-estoque').onclick = () => navigate('estoque');
  document.getElementById('produtos-importar').onclick = () => showProdutosImportar();
  document.getElementById('produtos-exportar').onclick = () => showProdutosExportar();
  document.getElementById('produtos-filtro-categoria').onchange = () => {
    st.categoria = document.getElementById('produtos-filtro-categoria').value;
    st.page = 1;
    loadProdutos();
  };
}

function bindProdutoFotoZoom() {
  const tip = document.getElementById('produto-foto-tip');
  if (!tip || tip.dataset.ready) return;
  tip.dataset.ready = '1';
  document.addEventListener('mouseover', (e) => {
    const img = e.target.closest?.('.produto-foto');
    if (!img || img.classList.contains('produto-foto-placeholder') || img.tagName !== 'IMG') return;
    tip.src = img.src;
    tip.classList.add('show');
  });
  document.addEventListener('mousemove', (e) => {
    if (!tip.classList.contains('show')) return;
    const pad = 16;
    const size = 220;
    let left = e.clientX + pad;
    let top = e.clientY - size / 2;
    if (left + size > window.innerWidth - 8) left = e.clientX - size - pad;
    if (top < 8) top = 8;
    if (top + size > window.innerHeight - 8) top = window.innerHeight - size - 8;
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
  });
  document.addEventListener('mouseout', (e) => {
    const img = e.target.closest?.('.produto-foto');
    if (!img) return;
    const next = e.relatedTarget;
    if (next && (next === img || img.contains(next))) return;
    tip.classList.remove('show');
  });
}

function produtoFotoHtml(p) {
  if (p.foto) {
    const src = escapeHtml(p.foto);
    return `<span class="produto-foto-wrap"><img class="produto-foto" src="${src}" alt=""></span>`;
  }
  return `<div class="produto-foto produto-foto-placeholder"><i class="fas fa-cube"></i></div>`;
}

function renderProdutosRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="11">Nenhum registro encontrado</td></tr>';
  return data.map((p, i) => `<tr>
    <td>${i + 1}</td>
    <td>${produtoFotoHtml(p)}</td>
    <td>${escapeHtml(p.nome)}${p.promocao_ativa ? ' <span class="promo-tag">promo</span>' : ''}${produtoTipoTag(p)}</td>
    <td>${escapeHtml(p.marca || '-')}</td>
    <td><span class="produto-aplicacao" title="${escapeHtml(p.aplicacao || '')}">${escapeHtml(p.aplicacao || '-')}</span></td>
    <td>${escapeHtml(p.codigo || '-')}</td>
    <td>${formatCurrency(p.preco)}</td>
    <td>${formatCurrency(p.preco_custo)}</td>
    <td>${formatEstoqueLista(p)}</td>
    <td>${p.estoque_minimo || 0}</td>
    <td class="actions-cell">
      <div class="action-menu-wrap">
        <button class="btn-icon-square btn-menu" onclick="toggleProdutoMenu(event, ${p.id})" title="Ações">
          <i class="fas fa-ellipsis-v"></i>
        </button>
        <div class="action-dropdown" id="produto-menu-${p.id}">
          <button type="button" onclick="showProdutoForm(${p.id})"><i class="fas fa-edit menu-edit"></i> Editar produto</button>
          <button type="button" onclick="imprimirPrecoProduto(${p.id})"><i class="fas fa-print menu-print"></i> Imprimir preço</button>
          <button type="button" onclick="imprimirCodigoBarras(${p.id})"><i class="fas fa-barcode menu-barcode"></i> Código de barras</button>
          <button type="button" onclick="showProdutoPromocao(${p.id})"><i class="fas fa-percent menu-promo"></i> Promoção do produto</button>
          ${produtoTipo(p) !== 'servico' && produtoTipo(p) !== 'kit' ? `
          <div class="action-sep"></div>
          <button type="button" onclick="showEstoqueMovimento(${p.id}, 'entrada')"><i class="fas fa-cart-plus menu-in"></i> Compra/entrada</button>
          <button type="button" onclick="showEstoqueMovimento(${p.id}, 'ajuste')"><i class="fas fa-sync-alt menu-ajuste"></i> Ajustar estoque</button>
          <button type="button" onclick="showEstoqueMovimento(${p.id}, 'inventario')"><i class="fas fa-clipboard-check menu-inv"></i> Inventário</button>` : ''}
          <div class="action-sep"></div>
          <button type="button" class="danger" onclick="deleteProduto(${p.id})"><i class="fas fa-trash"></i> Excluir produto</button>
        </div>
      </div>
    </td></tr>`).join('');
}

function closeProdutoMenus() {
  document.querySelectorAll('.action-dropdown.open').forEach(el => el.classList.remove('open'));
}

function toggleProdutoMenu(e, id) {
  e.preventDefault();
  e.stopPropagation();
  const menu = document.getElementById('produto-menu-' + id);
  if (!menu) return;
  const wasOpen = menu.classList.contains('open');
  closeProdutoMenus();
  if (wasOpen) return;
  const rect = e.currentTarget.getBoundingClientRect();
  menu.classList.add('open');
  menu.style.top = (rect.bottom + 4) + 'px';
  menu.style.right = Math.max(8, window.innerWidth - rect.right) + 'px';
  menu.style.left = 'auto';
}

async function loadProdutos() {
  const st = pageState.produtos;
  const result = await API.produtos.list({ search: st.search, page: st.page, limit: st.limit, categoria: st.categoria || '' });
  document.getElementById('table-body').innerHTML = renderProdutosRows(result.data);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadProdutos();
  });
  document.querySelector('.toolbar-info').textContent = `Total de produtos: ${result.total}`;
}

function bindProdutoFoto() {
  const file = document.getElementById('produto-foto-file');
  if (!file) return;
  file.onchange = () => {
    const f = file.files && file.files[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) { showToast('Imagem deve ter no máximo 2MB', 'error'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      document.getElementById('produto-foto-value').value = reader.result;
      const preview = document.getElementById('produto-foto-preview');
      preview.src = reader.result;
      preview.classList.remove('hidden');
      document.getElementById('produto-foto-placeholder')?.classList.add('hidden');
    };
    reader.readAsDataURL(f);
  };
}

function produtoTipo(p) {
  return String(p?.tipo || 'produto').toLowerCase();
}

function produtoControlaEstoque(p) {
  if (!p) return true;
  if (produtoTipo(p) === 'servico') return false;
  return Number(p.controla_estoque) !== 0;
}

function produtoFracionado(p) {
  const t = produtoTipo(p);
  return t === 'pesavel' || Number(p?.fracionado) === 1;
}

function produtoTipoTag(p) {
  if (p?.estoque_origem_id) return ' <span class="promo-tag">dose</span>';
  const t = produtoTipo(p);
  if (t === 'servico') return ' <span class="promo-tag tipo-servico">serviço</span>';
  if (t === 'kit') return ' <span class="promo-tag tipo-kit">kit</span>';
  if (t === 'pesavel') return ' <span class="promo-tag tipo-pesavel">pesável</span>';
  return '';
}

function formatEstoqueLista(p) {
  if (!produtoControlaEstoque(p) || produtoTipo(p) === 'servico') return '—';
  if (produtoTipo(p) === 'kit') {
    const n = estoqueDisponivel(p);
    return Number.isFinite(n) ? `${n} <small class="muted">kit</small>` : '—';
  }
  if (p.estoque_origem_id) return `${estoqueDisponivel(p)} <small class="muted">doses</small>`;
  if (produtoFracionado(p)) return Number(p.estoque || 0).toFixed(3);
  return p.estoque;
}

function estoqueDisponivel(p) {
  if (!produtoControlaEstoque(p)) return Infinity;
  if (produtoTipo(p) === 'kit' && p?.estoque_disponivel == null) return Infinity;
  if (p?.estoque_disponivel != null && Number.isFinite(Number(p.estoque_disponivel))) {
    const n = Number(p.estoque_disponivel);
    if (produtoFracionado(p)) return n;
    return Math.floor(n + 1e-9);
  }
  const consumo = Number(p?.estoque_consumo) || 0;
  if (p?.estoque_origem_id && consumo > 0) {
    return Math.floor(((Number(p.estoque_origem_qtd) || 0) + 1e-9) / consumo);
  }
  const saldo = Number(p?.estoque) || 0;
  if (produtoFracionado(p)) return Math.round(saldo * 10000) / 10000;
  return Math.floor(saldo + 1e-9);
}

function formatPosEstoque(p) {
  if (!produtoControlaEstoque(p) || !Number.isFinite(estoqueDisponivel(p))) {
    if (produtoTipo(p) === 'servico') return 'Serviço';
    if (produtoTipo(p) === 'kit') return 'Kit';
    return '—';
  }
  const n = estoqueDisponivel(p);
  if (produtoTipo(p) === 'kit') return `Est. ${n} kit`;
  if (produtoFracionado(p)) return `Est. ${Number(n).toFixed(3)}`;
  return `Est. ${n}`;
}

async function showProdutoForm(id) {
  closeProdutoMenus();
  let data = {};
  if (id) data = await API.produtos.get(id);
  const [fornecedores, todos, categorias] = await Promise.all([
    API.fornecedores.all(),
    API.produtos.all(),
    API.categorias.all().catch(() => [])
  ]);
  const origens = todos.filter(p => !p.estoque_origem_id && produtoTipo(p) !== 'kit' && produtoTipo(p) !== 'servico' && (!id || p.id !== id));
  const kitItensDisp = todos.filter(p => produtoTipo(p) !== 'kit' && (!id || p.id !== id));
  const foto = data.foto || '';
  const tipo = produtoTipo(data) || 'produto';
  const composicao = Array.isArray(data.composicao) ? data.composicao : [];
  document.querySelector('.modal-box')?.classList.add('wide');
  openModal(id ? 'Editar produto' : 'Adicionar produto', `
    <form id="entity-form">
      <div class="form-group">
        <label>Tipo</label>
        <div class="tipo-opcoes" id="produto-tipo-opcoes">
          ${[
            ['produto', 'Produto', 'fa-box'],
            ['servico', 'Serviço', 'fa-wrench'],
            ['kit', 'Kit', 'fa-cubes'],
            ['pesavel', 'Pesável', 'fa-weight-hanging']
          ].map(([v, l, ico]) => `
            <label class="tipo-opt ${tipo === v ? 'active' : ''}">
              <input type="radio" name="tipo" value="${v}" ${tipo === v ? 'checked' : ''}>
              <i class="fas ${ico}"></i> ${l}
            </label>`).join('')}
        </div>
      </div>
      <div class="form-group">
        <label>Foto</label>
        <div class="foto-upload">
          <img id="produto-foto-preview" class="produto-foto-lg ${foto ? '' : 'hidden'}" src="${escapeHtml(foto)}" alt="">
          <div id="produto-foto-placeholder" class="produto-foto-lg produto-foto-placeholder ${foto ? 'hidden' : ''}"><i class="fas fa-cube"></i></div>
          <input type="file" id="produto-foto-file" accept="image/*">
          <input type="hidden" name="foto" id="produto-foto-value" value="${escapeHtml(foto)}">
        </div>
      </div>
      <div class="form-group">
        <label>Nome *</label>
        <input name="nome" value="${escapeHtml(data.nome || '')}" required>
        <small id="produto-nome-contador" class="muted"></small>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Código de barras</label><input name="codigo" value="${escapeHtml(data.codigo || '')}"></div>
        <div class="form-group"><label>Categoria</label>
          <div class="input-with-action">
            <select name="categoria" id="produto-categoria">
              <option value="">Sem categoria</option>
              ${categorias.map(c => `<option value="${escapeHtml(c.nome)}" ${data.categoria === c.nome ? 'selected' : ''}>${escapeHtml(c.nome)}</option>`).join('')}
            </select>
            <button type="button" class="btn-icon-square" id="produto-nova-categoria" title="Nova categoria"><i class="fas fa-plus"></i></button>
          </div>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Marca</label><input name="marca" value="${escapeHtml(data.marca || '')}"></div>
        <div class="form-group"><label>Referência</label><input name="referencia" value="${escapeHtml(data.referencia || '')}"></div>
      </div>
      <div class="form-group">
        <label>Aplicação / Compatível com</label>
        <textarea name="aplicacao" rows="3" placeholder="Ex.: XRE 300 2009-2012, NX 400, Falcon">${escapeHtml(data.aplicacao || '')}</textarea>
        <small class="muted">Ex.: XRE 300 2009-2012, NX 400, Falcon (um veículo por linha ou separados por vírgula).</small>
      </div>
      <div class="form-group"><label>Descrição</label><textarea name="descricao" rows="2">${escapeHtml(data.descricao || '')}</textarea></div>
      <div class="form-row">
        <div class="form-group"><label>Preço venda</label><input name="preco" type="number" step="0.01" value="${data.preco || 0}"></div>
        <div class="form-group"><label>Preço custo</label><input name="preco_custo" type="number" step="0.01" value="${data.preco_custo || 0}"></div>
      </div>
      <div class="form-row" id="produto-estoque-row">
        <div class="form-group"><label>Estoque (qtd)</label><input name="estoque" type="number" step="0.0001" value="${data.estoque || 0}"></div>
        <div class="form-group"><label>Estoque mínimo</label><input name="estoque_minimo" type="number" step="0.0001" value="${data.estoque_minimo || 0}"></div>
      </div>
      <div class="form-row" id="produto-flags-row">
        <div class="form-group"><label class="check-label"><input type="checkbox" id="produto-controla" ${Number(data.controla_estoque) !== 0 ? 'checked' : ''}> Controla estoque</label></div>
        <div class="form-group"><label class="check-label"><input type="checkbox" id="produto-fracionado" ${Number(data.fracionado) === 1 || tipo === 'pesavel' ? 'checked' : ''}> Quantidade fracionada</label></div>
      </div>
      <div class="form-row hidden" id="produto-servico-row">
        <div class="form-group"><label>Tempo (min)</label><input name="tempo_servico" type="number" min="0" value="${data.tempo_servico || 0}"></div>
        <div class="form-group"><label>Garantia (dias)</label><input name="garantia_dias" type="number" min="0" value="${data.garantia_dias || 0}"></div>
      </div>
      <div class="form-group"><label>Fornecedor</label>
        <select name="fornecedor_id"><option value="">Nenhum</option>
          ${fornecedores.map(f => `<option value="${f.id}" ${data.fornecedor_id == f.id ? 'selected' : ''}>${escapeHtml(f.nome)}</option>`).join('')}
        </select></div>
      <div class="form-row">
        <div class="form-group"><label>Localização</label><input name="localizacao" value="${escapeHtml(data.localizacao || '')}" placeholder="Ex.: Prateleira A3"></div>
        <div class="form-group"><label>Comissão %</label><input name="comissao" type="number" step="0.01" min="0" value="${data.comissao || 0}"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>NCM</label><input name="ncm" value="${escapeHtml(data.ncm || '00000000')}" maxlength="8" placeholder="00000000"></div>
        <div class="form-group"><label>CFOP</label><input name="cfop" value="${escapeHtml(data.cfop || '5102')}" maxlength="4"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Unidade</label><input name="unidade" id="produto-unidade" value="${escapeHtml(data.unidade || 'UN')}" maxlength="6"></div>
        <div class="form-group"><label>Origem ICMS</label>
          <select name="origem">
            ${['0 - Nacional','1 - Estrangeira (importacao direta)','2 - Estrangeira (mercado interno)'].map((o, i) =>
              `<option value="${i}" ${String(data.origem || '0') === String(i) ? 'selected' : ''}>${o}</option>`).join('')}
          </select></div>
      </div>
      <div id="produto-dose-box">
        <div class="form-row">
          <div class="form-group"><label>Produzido a partir de</label>
            <select name="estoque_origem_id">
              <option value="">Estoque próprio</option>
              ${origens.map(p => `<option value="${p.id}" ${data.estoque_origem_id == p.id ? 'selected' : ''}>${escapeHtml(p.nome)}${p.codigo ? ' · ' + escapeHtml(p.codigo) : ''}</option>`).join('')}
            </select>
          </div>
          <div class="form-group"><label>Consumo por unidade</label>
            <input name="estoque_consumo" type="number" step="0.0001" min="0" value="${data.estoque_consumo || 0}" placeholder="Ex: 0.05 (20 doses/garrafa)">
          </div>
        </div>
        <p class="muted">Para dose: escolha a garrafa e o consumo (1/doses por garrafa). Ex.: 20 doses = 0,05. O estoque da garrafa baixa na venda.</p>
      </div>
      <div id="produto-kit-box" class="hidden">
        <label>Composição do kit</label>
        <table class="data-table kit-table">
          <thead><tr><th>Item</th><th>Qtd</th><th></th></tr></thead>
          <tbody id="kit-itens"></tbody>
        </table>
        <div class="form-row" style="margin-top:8px">
          <div class="form-group">
            <select id="kit-add-prod">
              <option value="">Selecionar item</option>
              ${kitItensDisp.map(p => `<option value="${p.id}" data-nome="${escapeHtml(p.nome)}">${escapeHtml(p.nome)}${p.codigo ? ' · ' + escapeHtml(p.codigo) : ''}</option>`).join('')}
            </select>
          </div>
          <div class="form-group" style="max-width:120px"><input id="kit-add-qtd" type="number" step="0.0001" min="0.0001" value="1"></div>
        </div>
        <button type="button" class="btn btn-outline" id="kit-add-btn"><i class="fas fa-plus"></i> Adicionar ao kit</button>
        <p class="muted" style="margin-top:8px">Na venda, o estoque de cada item da composição é baixado.</p>
      </div>
    </form>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button><button class="btn btn-primary" id="entity-save">Salvar</button>`);
  bindProdutoFoto();
  bindProdutoTipoForm(composicao, kitItensDisp);
  bindProdutoSave(id);
  document.getElementById('produto-nova-categoria').onclick = () => showCategoriaRapida();
}

function bindProdutoTipoForm(composicaoInicial, kitItensDisp) {
  let kitItens = (composicaoInicial || []).map(it => ({
    id: it.id || it.item_id,
    nome: it.nome || kitItensDisp.find(p => p.id === (it.id || it.item_id))?.nome || ('#' + (it.id || it.item_id)),
    quantidade: Number(it.quantidade) || 1
  }));

  const renderKit = () => {
    const tbody = document.getElementById('kit-itens');
    if (!tbody) return;
    tbody.innerHTML = kitItens.length
      ? kitItens.map((it, i) => `<tr>
          <td>${escapeHtml(it.nome)}</td>
          <td><input class="kit-qtd" data-i="${i}" type="number" step="0.0001" min="0.0001" value="${it.quantidade}"></td>
          <td><button type="button" class="btn-icon-square kit-del" data-i="${i}" title="Remover"><i class="fas fa-times"></i></button></td>
        </tr>`).join('')
      : '<tr class="empty-row"><td colspan="3">Nenhum item no kit</td></tr>';
    tbody.querySelectorAll('.kit-qtd').forEach(inp => {
      inp.onchange = () => { kitItens[+inp.dataset.i].quantidade = parseFloat(inp.value) || 1; };
    });
    tbody.querySelectorAll('.kit-del').forEach(btn => {
      btn.onclick = () => { kitItens.splice(+btn.dataset.i, 1); renderKit(); };
    });
  };

  document.getElementById('kit-add-btn').onclick = () => {
    const sel = document.getElementById('kit-add-prod');
    const id = parseInt(sel.value, 10);
    if (!id) { showToast('Selecione um item', 'error'); return; }
    if (kitItens.some(it => it.id === id)) { showToast('Item já está no kit', 'error'); return; }
    const qtd = parseFloat(document.getElementById('kit-add-qtd').value) || 1;
    const opt = sel.selectedOptions[0];
    kitItens.push({ id, nome: opt?.dataset.nome || opt?.textContent || ('#' + id), quantidade: qtd });
    sel.value = '';
    renderKit();
  };

  const aplicarTipo = (tipo) => {
    document.querySelectorAll('#produto-tipo-opcoes .tipo-opt').forEach(el => {
      el.classList.toggle('active', el.querySelector('input')?.value === tipo);
    });
    const estoqueRow = document.getElementById('produto-estoque-row');
    const flagsRow = document.getElementById('produto-flags-row');
    const servicoRow = document.getElementById('produto-servico-row');
    const doseBox = document.getElementById('produto-dose-box');
    const kitBox = document.getElementById('produto-kit-box');
    const unidade = document.getElementById('produto-unidade');
    const controla = document.getElementById('produto-controla');
    const fracionado = document.getElementById('produto-fracionado');
    estoqueRow.classList.toggle('hidden', tipo === 'servico' || tipo === 'kit');
    flagsRow.classList.toggle('hidden', tipo === 'servico' || tipo === 'kit' || tipo === 'pesavel');
    servicoRow.classList.toggle('hidden', tipo !== 'servico');
    doseBox.classList.toggle('hidden', tipo !== 'produto');
    kitBox.classList.toggle('hidden', tipo !== 'kit');
    if (tipo === 'servico') {
      controla.checked = false;
      fracionado.checked = false;
      if (!unidade.value || unidade.value === 'KG') unidade.value = 'UN';
    } else if (tipo === 'kit') {
      controla.checked = true;
      fracionado.checked = false;
    } else if (tipo === 'pesavel') {
      controla.checked = true;
      fracionado.checked = true;
      if (!unidade.value || unidade.value === 'UN') unidade.value = 'KG';
    } else if (unidade.value === 'KG' && !fracionado.checked) {
      unidade.value = 'UN';
    }
  };

  document.querySelectorAll('#produto-tipo-opcoes input[name="tipo"]').forEach(inp => {
    inp.onchange = () => aplicarTipo(inp.value);
  });
  aplicarTipo(document.querySelector('#produto-tipo-opcoes input[name="tipo"]:checked')?.value || 'produto');
  renderKit();
  document.getElementById('entity-form')._kitItens = () => kitItens;
}

function bindProdutoSave(id) {
  document.querySelector('.modal-close-btn').onclick = closeModal;
  const form = document.getElementById('entity-form');
  const nomeInput = form.elements.nome;
  const contadorNome = document.getElementById('produto-nome-contador');
  const limiteNome = 240;
  const atualizarContadorNome = () => {
    const excedeu = nomeInput.value.length > limiteNome;
    contadorNome.textContent = `${nomeInput.value.length}/${limiteNome} caracteres`;
    contadorNome.classList.toggle('text-danger', excedeu);
    nomeInput.setCustomValidity(excedeu ? `O nome deve ter no máximo ${limiteNome} caracteres.` : '');
  };
  nomeInput.addEventListener('input', atualizarContadorNome);
  atualizarContadorNome();
  document.getElementById('entity-save').onclick = async () => {
    if (form && !form.reportValidity()) return;
    const fd = new FormData(form);
    const body = Object.fromEntries(fd);
    const tipo = body.tipo || 'produto';
    body.preco = parseFloat(body.preco) || 0;
    body.preco_custo = parseFloat(body.preco_custo) || 0;
    body.estoque = parseFloat(body.estoque) || 0;
    body.estoque_minimo = parseFloat(body.estoque_minimo) || 0;
    body.estoque_consumo = parseFloat(body.estoque_consumo) || 0;
    body.estoque_origem_id = body.estoque_origem_id || null;
    body.fornecedor_id = body.fornecedor_id || null;
    body.comissao = parseFloat(body.comissao) || 0;
    body.tempo_servico = parseInt(body.tempo_servico, 10) || 0;
    body.garantia_dias = parseInt(body.garantia_dias, 10) || 0;
    body.controla_estoque = document.getElementById('produto-controla')?.checked ? 1 : 0;
    body.fracionado = document.getElementById('produto-fracionado')?.checked ? 1 : 0;
    if (tipo === 'servico') { body.controla_estoque = 0; body.estoque = 0; body.estoque_origem_id = null; body.estoque_consumo = 0; }
    if (tipo === 'kit') {
      body.controla_estoque = 1;
      body.estoque = 0;
      body.estoque_origem_id = null;
      body.estoque_consumo = 0;
      body.composicao = (form._kitItens ? form._kitItens() : []).map(it => ({ item_id: it.id, quantidade: it.quantidade }));
      if (!body.composicao.length) { showToast('Informe a composição do kit', 'error'); return; }
    }
    if (tipo === 'pesavel') { body.fracionado = 1; body.controla_estoque = 1; }
    try {
      if (id) await API.produtos.update(id, body);
      else await API.produtos.create(body);
      closeModal(); showToast('Salvo com sucesso!', 'success');
      if (currentPage === 'estoque') renderEstoque();
      else renderProdutos();
    } catch (err) { showToast(err.message, 'error'); }
  };
}

async function deleteProduto(id) {
  closeProdutoMenus();
  if (!confirm('Deseja excluir este produto?')) return;
  try {
    await API.produtos.delete(id);
    showToast('Produto excluído', 'success'); renderProdutos();
  } catch (err) { showToast(err.message, 'error'); }
}

async function imprimirPrecoProduto(id) {
  closeProdutoMenus();
  const p = await API.produtos.get(id);
  const area = document.getElementById('print-area');
  area.innerHTML = `
    <div class="etiqueta-preco">
      <div class="etiqueta-nome">${escapeHtml(p.nome)}</div>
      ${p.codigo ? `<div class="etiqueta-codigo">${escapeHtml(p.codigo)}</div>` : ''}
      <div class="etiqueta-valor">${formatCurrency(p.preco)}</div>
    </div>`;
  aplicarEstiloImpressao();
  area.classList.remove('hidden');
  window.print();
  area.classList.add('hidden');
}

function drawBarcode(svgId, code) {
  if (window.JsBarcode) {
    try { JsBarcode('#' + svgId, code, { format: 'CODE128', width: 2, height: 60, fontSize: 14, margin: 8 }); return; }
    catch {}
  }
  const el = document.getElementById(svgId);
  if (el) el.outerHTML = `<div class="barcode-fallback">${escapeHtml(code)}</div>`;
}

async function imprimirCodigoBarras(id) {
  closeProdutoMenus();
  const p = await API.produtos.get(id);
  const codigo = p.codigo || String(p.id).padStart(8, '0');
  const area = document.getElementById('print-area');
  area.innerHTML = `
    <div class="etiqueta-barcode">
      <div class="etiqueta-nome">${escapeHtml(p.nome)}</div>
      <svg id="barcode-svg"></svg>
      <div class="etiqueta-valor">${formatCurrency(p.preco)}</div>
    </div>`;
  aplicarEstiloImpressao();
  area.classList.remove('hidden');
  drawBarcode('barcode-svg', codigo);
  window.print();
  area.classList.add('hidden');
}

async function showProdutoPromocao(id) {
  closeProdutoMenus();
  const [p, lista] = await Promise.all([API.produtos.get(id), API.produtos.promocoes(id)]);
  openModal('Promoção do produto', `
    <p class="muted" style="margin-bottom:12px">${escapeHtml(p.nome)} · Preço atual ${formatCurrency(p.preco)}</p>
    <form id="promo-form">
      <div class="form-group"><label>Descrição</label><input name="descricao" placeholder="Ex: Oferta da semana"></div>
      <div class="form-row">
        <div class="form-group"><label>Tipo</label>
          <select name="tipo">
            <option value="percentual">Percentual (%)</option>
            <option value="valor">Valor fixo (R$)</option>
          </select>
        </div>
        <div class="form-group"><label>Valor</label><input name="valor" type="number" step="0.01" value="0"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Início</label><input name="data_inicio" type="date"></div>
        <div class="form-group"><label>Fim</label><input name="data_fim" type="date"></div>
      </div>
    </form>
    <h4 style="margin:16px 0 8px">Promoções</h4>
    <table class="data-table"><thead><tr><th>Descrição</th><th>Tipo</th><th>Valor</th><th>Período</th><th>Status</th></tr></thead>
    <tbody>${lista.length ? lista.map(pr => `<tr>
      <td>${escapeHtml(pr.descricao || '-')}</td>
      <td>${pr.tipo === 'valor' ? 'Valor' : '%'}</td>
      <td>${pr.tipo === 'valor' ? formatCurrency(pr.valor) : (pr.valor || 0) + '%'}</td>
      <td>${formatDate(pr.data_inicio)} a ${formatDate(pr.data_fim)}</td>
      <td><span class="status-badge ${pr.ativo ? 'ativo' : 'inativo'}">${pr.ativo ? 'Ativa' : 'Inativa'}</span></td>
    </tr>`).join('') : '<tr class="empty-row"><td colspan="5">Nenhuma promoção</td></tr>'}</tbody></table>`,
    `<button class="btn btn-outline modal-close-btn">Fechar</button><button class="btn btn-success" id="promo-save">Salvar promoção</button>`);
  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.getElementById('promo-save').onclick = async () => {
    const fd = new FormData(document.getElementById('promo-form'));
    const body = Object.fromEntries(fd);
    body.valor = parseFloat(body.valor) || 0;
    try {
      await API.produtos.addPromocao(id, body);
      closeModal(); showToast('Promoção salva', 'success'); renderProdutos();
    } catch (err) { showToast(err.message, 'error'); }
  };
}

async function showPromocoesLista() {
  const lista = await API.promocoes.list();
  openModal('Promoções', `
    <table class="data-table"><thead><tr><th>Produto</th><th>Descrição</th><th>Tipo</th><th>Valor</th><th>Período</th><th>Status</th></tr></thead>
    <tbody>${lista.length ? lista.map(pr => `<tr>
      <td>${escapeHtml(pr.produto_nome)}</td>
      <td>${escapeHtml(pr.descricao || '-')}</td>
      <td>${pr.tipo === 'valor' ? 'Valor' : '%'}</td>
      <td>${pr.tipo === 'valor' ? formatCurrency(pr.valor) : (pr.valor || 0) + '%'}</td>
      <td>${formatDate(pr.data_inicio)} a ${formatDate(pr.data_fim)}</td>
      <td><span class="status-badge ${pr.ativo ? 'ativo' : 'inativo'}">${pr.ativo ? 'Ativa' : 'Inativa'}</span></td>
    </tr>`).join('') : '<tr class="empty-row"><td colspan="6">Nenhuma promoção cadastrada</td></tr>'}</tbody></table>`,
    `<button class="btn btn-outline modal-close-btn">Fechar</button>`);
  document.querySelector('.modal-close-btn').onclick = closeModal;
}

function showProdutosOpcoes() {
  openModal('Opções de produtos', `
    <p class="muted" style="margin-bottom:14px">Use o menu de ações de cada produto para editar, imprimir preço, gerar código de barras, criar promoção, registrar compra/entrada, ajustar estoque ou fazer inventário.</p>
    <div class="produtos-io-actions">
      <button type="button" class="btn btn-outline" id="opcoes-importar"><i class="fas fa-file-import"></i> Importar planilha</button>
      <button type="button" class="btn btn-outline" id="opcoes-exportar"><i class="fas fa-file-export"></i> Exportar cadastro</button>
    </div>
    <p class="muted" style="margin-top:12px">Formatos: Excel, CSV, TXT, JSON, XML, SQL, HTML e Markdown. Produtos existentes são atualizados pelo código de barras ou pelo nome.</p>`,
    `<button class="btn btn-primary modal-close-btn">Ok</button>`);
  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.getElementById('opcoes-importar').onclick = () => showProdutosImportar();
  document.getElementById('opcoes-exportar').onclick = () => showProdutosExportar();
}

function produtosFormatosOptions(selected) {
  const list = [
    ['xlsx', 'Excel (.xlsx)'],
    ['xls', 'Excel XML (.xls)'],
    ['csv', 'CSV (.csv)'],
    ['tsv', 'TSV (.tsv)'],
    ['txt', 'Texto (.txt)'],
    ['json', 'JSON (.json)'],
    ['xml', 'XML (.xml)'],
    ['sql', 'SQL (.sql)'],
    ['html', 'HTML (.html)'],
    ['md', 'Markdown (.md)']
  ];
  return list.map(([id, label]) => `<option value="${id}" ${id === selected ? 'selected' : ''}>${label}</option>`).join('');
}

function baixarUrlProdutos(url) {
  const a = document.createElement('a');
  a.href = url;
  a.download = '';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function arquivoParaBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const idx = result.indexOf(',');
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Falha ao ler o arquivo'));
    reader.readAsDataURL(file);
  });
}

function showProdutosExportar() {
  openModal('Exportar produtos', `
    <p class="muted" style="margin-bottom:14px">Baixa todos os produtos ativos no formato escolhido. Use o modelo para conferir as colunas antes de importar.</p>
    <div class="form-group"><label>Formato</label>
      <select id="produtos-io-formato">${produtosFormatosOptions('xlsx')}</select>
    </div>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button>
     <button class="btn btn-outline" id="produtos-modelo">Baixar modelo</button>
     <button class="btn btn-primary" id="produtos-export-ok">Exportar</button>`);
  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.getElementById('produtos-modelo').onclick = () => {
    baixarUrlProdutos(API.produtos.modeloUrl(document.getElementById('produtos-io-formato').value));
  };
  document.getElementById('produtos-export-ok').onclick = () => {
    baixarUrlProdutos(API.produtos.exportUrl(document.getElementById('produtos-io-formato').value));
    closeModal();
    showToast('Download iniciado', 'success');
  };
}

function showProdutosImportar() {
  openModal('Importar produtos', `
    <p class="muted" style="margin-bottom:14px">Envie Excel, CSV, TXT, JSON, XML, SQL, HTML ou Markdown. Produto com o mesmo código de barras (ou o mesmo nome) é atualizado; os demais são cadastrados.</p>
    <div class="form-group"><label>Arquivo</label>
      <input type="file" id="produtos-io-file" accept=".xlsx,.xls,.csv,.tsv,.txt,.json,.xml,.sql,.html,.md,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv,application/json,text/xml">
    </div>
    <div class="form-group"><label>Formato (opcional)</label>
      <select id="produtos-io-formato">
        <option value="">Detectar automaticamente</option>
        ${produtosFormatosOptions('')}
      </select>
    </div>
    <p class="muted">Campos obrigatórios: nome, código de barras, preço e estoque. Baixe um modelo em Exportar se precisar do layout.</p>
    <div id="produtos-io-result" class="produtos-io-result hidden"></div>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button>
     <button class="btn btn-primary" id="produtos-import-ok">Importar</button>`);
  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.getElementById('produtos-import-ok').onclick = async () => {
    const input = document.getElementById('produtos-io-file');
    const file = input.files && input.files[0];
    if (!file) { showToast('Selecione um arquivo', 'error'); return; }
    if (file.size > 15 * 1024 * 1024) { showToast('Arquivo deve ter no máximo 15MB', 'error'); return; }
    const btn = document.getElementById('produtos-import-ok');
    btn.disabled = true;
    try {
      const conteudo = await arquivoParaBase64(file);
      const result = await API.produtos.importar({
        conteudo,
        encoding: 'base64',
        nome: file.name,
        formato: document.getElementById('produtos-io-formato').value || undefined,
        usuario_id: currentUser && currentUser.id
      });
      const box = document.getElementById('produtos-io-result');
      const linhasErro = (result.erros || []).slice(0, 8).map(e =>
        `<li>Linha ${e.linha}: ${escapeHtml(e.nome || e.codigo || '-')} — ${escapeHtml((e.erros || []).join(', '))}</li>`
      ).join('');
      box.classList.remove('hidden');
      box.innerHTML = `<p><strong>${result.criados}</strong> criados · <strong>${result.atualizados}</strong> atualizados · <strong>${result.rejeitados}</strong> rejeitados</p>
        ${linhasErro ? `<ul>${linhasErro}</ul>` : ''}`;
      showToast(`Importação: ${result.criados} novos, ${result.atualizados} atualizados`, 'success');
      renderProdutos();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      btn.disabled = false;
    }
  };
}

async function showEstoqueMovimento(id, tipo) {
  closeProdutoMenus();
  const p = await API.produtos.get(id);
  if (produtoTipo(p) === 'servico' || produtoTipo(p) === 'kit' || !produtoControlaEstoque(p)) {
    showToast('Este item não controla estoque próprio', 'error');
    return;
  }
  const titulos = { entrada: 'Compra/entrada', ajuste: 'Ajustar estoque', inventario: 'Inventário' };
  const hints = {
    entrada: 'Informe a quantidade comprada. O estoque será somado.',
    ajuste: 'Informe um valor positivo para entrada ou negativo para saída.',
    inventario: 'Informe a quantidade real contada. O estoque será substituído.'
  };
  const alvoId = p.estoque_origem_id || id;
  const saldo = p.estoque_origem_id ? (p.estoque_origem_qtd || 0) : p.estoque;
  openModal(titulos[tipo] || 'Estoque', `
    <p style="margin-bottom:8px"><strong>${escapeHtml(p.nome)}</strong></p>
    <p class="muted" style="margin-bottom:14px">${p.estoque_origem_id
      ? `Dose de ${escapeHtml(p.estoque_origem_nome || 'garrafa')} · ${estoqueDisponivel(p)} doses · garrafa: <strong>${saldo}</strong>`
      : `Estoque atual: <strong>${p.estoque}</strong> · Mínimo: ${p.estoque_minimo || 0}`}</p>
    <p class="muted" style="margin-bottom:14px">${p.estoque_origem_id ? 'O movimento altera a garrafa, não a dose.' : hints[tipo]}</p>
    <form id="estoque-form">
      <div class="form-group"><label>${tipo === 'inventario' ? 'Quantidade contada' : 'Quantidade'}</label>
        <input name="quantidade" type="number" step="0.0001" ${tipo === 'entrada' ? 'min="0.0001"' : ''} value="${tipo === 'inventario' ? saldo : 1}" required>
      </div>
      <div class="form-group"><label>Observação</label><input name="observacao" placeholder="Opcional"></div>
    </form>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button><button class="btn btn-primary" id="estoque-save">Confirmar</button>`);
  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.getElementById('estoque-save').onclick = async () => {
    const form = document.getElementById('estoque-form');
    if (!form.reportValidity()) return;
    const fd = new FormData(form);
    try {
      await API.produtos.estoque(alvoId, {
        tipo,
        quantidade: parseFloat(fd.get('quantidade')),
        observacao: fd.get('observacao'),
        usuario_id: currentUser && currentUser.id
      });
      closeModal(); showToast('Estoque atualizado', 'success');
      if (currentPage === 'estoque') renderEstoque();
      else renderProdutos();
    } catch (err) { showToast(err.message, 'error'); }
  };
}

// ===================== CATEGORIAS =====================
async function renderCategorias() {
  const st = pageState.categorias;
  const result = await API.categorias.list({ search: st.search, page: st.page, limit: st.limit });
  document.getElementById('content').innerHTML = `
    ${pageHeader('Categorias de estoque', 'Dashboard / Categorias')}
    ${renderTableToolbar(st.search, `Total de categorias: ${result.total}`, 'Nova categoria')}
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr><th>#</th><th>Nome</th><th>Descricao</th><th>Produtos</th><th>Acoes</th></tr></thead>
        <tbody id="table-body">${renderCategoriasRows(result.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindTableEvents('categorias', result, loadCategorias);
  document.getElementById('table-new').onclick = () => showCategoriaForm();
}

function renderCategoriasRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="5">Nenhuma categoria cadastrada</td></tr>';
  return data.map(c => `<tr>
    <td>${c.id}</td>
    <td>${escapeHtml(c.nome)}</td>
    <td>${escapeHtml(c.descricao || '-')}</td>
    <td>${c.produtos || 0}</td>
    <td class="actions-cell">
      <button class="btn-icon edit" onclick="showCategoriaForm(${c.id})"><i class="fas fa-edit"></i></button>
      <button class="btn-icon delete" onclick="deleteCategoria(${c.id})"><i class="fas fa-trash"></i></button>
    </td></tr>`).join('');
}

async function loadCategorias() {
  const st = pageState.categorias;
  const result = await API.categorias.list({ search: st.search, page: st.page, limit: st.limit });
  document.getElementById('table-body').innerHTML = renderCategoriasRows(result.data);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadCategorias();
  });
  document.querySelector('.toolbar-info').textContent = `Total de categorias: ${result.total}`;
}

async function showCategoriaForm(id) {
  let data = {};
  if (id) data = await API.categorias.get(id);
  openModal(id ? 'Editar categoria' : 'Nova categoria', `
    <form id="entity-form">
      <div class="form-group"><label>Nome *</label><input name="nome" value="${escapeHtml(data.nome || '')}" required maxlength="80"></div>
      <div class="form-group"><label>Descricao</label><textarea name="descricao" rows="2">${escapeHtml(data.descricao || '')}</textarea></div>
    </form>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button><button class="btn btn-primary" id="entity-save">Salvar</button>`);
  bindEntitySave(id, 'categorias', renderCategorias);
}

async function deleteCategoria(id) {
  if (!confirm('Deseja excluir esta categoria?')) return;
  try {
    await API.categorias.delete(id);
    showToast('Categoria excluída', 'success'); renderCategorias();
  } catch (err) { showToast(err.message, 'error'); }
}

// ===================== ESTOQUE =====================
async function renderEstoque() {
  const st = pageState.estoque;
  st.categoria = st.categoria || '';
  st.situacao = st.situacao || '';
  st.tipo = st.tipo || '';
  const [result, categorias] = await Promise.all([
    API.estoque.list({ search: st.search, page: st.page, limit: st.limit, categoria: st.categoria, situacao: st.situacao, tipo: st.tipo }),
    API.categorias.all().catch(() => [])
  ]);
  const r = result.resumo || { itens: 0, valor: 0, ok: 0, baixo: 0, zerado: 0 };
  document.getElementById('content').innerHTML = `
    ${pageHeader('Estoque', 'Dashboard / Estoque')}
    <div class="stats-row stats-row-4">
      <div class="stat-card teal"><h4>Itens</h4><div class="stat-value">${r.itens || 0}</div></div>
      <div class="stat-card green"><h4>Valor (custo)</h4><div class="stat-value">${formatCurrency(r.valor || 0)}</div></div>
      <div class="stat-card orange"><h4>Estoque baixo</h4><div class="stat-value">${r.baixo || 0}</div></div>
      <div class="stat-card red"><h4>Sem estoque</h4><div class="stat-value">${r.zerado || 0}</div></div>
    </div>
    <div class="toolbar">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input type="text" placeholder="Nome, codigo, marca, local..." value="${escapeHtml(st.search || '')}" id="table-search">
      </div>
      <select id="estoque-filtro-categoria" class="toolbar-select" title="Categoria">
        <option value="">Todas as categorias</option>
        ${categorias.map(c => `<option value="${escapeHtml(c.nome)}" ${st.categoria === c.nome ? 'selected' : ''}>${escapeHtml(c.nome)}</option>`).join('')}
      </select>
      <select id="estoque-filtro-situacao" class="toolbar-select" title="Situacao">
        <option value="">Todas as situacoes</option>
        <option value="ok" ${st.situacao === 'ok' ? 'selected' : ''}>Em estoque</option>
        <option value="baixo" ${st.situacao === 'baixo' ? 'selected' : ''}>Estoque baixo</option>
        <option value="zerado" ${st.situacao === 'zerado' ? 'selected' : ''}>Sem estoque</option>
        <option value="nao_controla" ${st.situacao === 'nao_controla' ? 'selected' : ''}>Nao controla</option>
      </select>
      <select id="estoque-filtro-tipo" class="toolbar-select" title="Tipo">
        <option value="">Todos os tipos</option>
        <option value="produto" ${st.tipo === 'produto' ? 'selected' : ''}>Produto</option>
        <option value="pesavel" ${st.tipo === 'pesavel' ? 'selected' : ''}>Pesavel</option>
        <option value="kit" ${st.tipo === 'kit' ? 'selected' : ''}>Kit</option>
        <option value="servico" ${st.tipo === 'servico' ? 'selected' : ''}>Servico</option>
      </select>
      <span class="toolbar-info">Total de itens: ${result.total}</span>
      <div class="toolbar-spacer"></div>
      <button class="btn btn-outline" id="estoque-categorias" title="Categorias"><i class="fas fa-tags"></i> Categorias</button>
      <button class="btn btn-outline" id="estoque-produtos" title="Cadastro de produtos"><i class="fas fa-box"></i> Produtos</button>
    </div>
    <div class="table-wrapper">
      <table class="data-table estoque-table">
        <thead><tr>
          <th>#</th>
          <th>Foto</th>
          <th>Item</th>
          <th>Codigo</th>
          <th>Categoria</th>
          <th>Local</th>
          <th>Saldo</th>
          <th>Minimo</th>
          <th>Custo</th>
          <th>Valor</th>
          <th>Situacao</th>
          <th>Acoes</th>
        </tr></thead>
        <tbody id="table-body">${renderEstoqueRows(result.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindTableEvents('estoque', result, loadEstoque);
  document.getElementById('estoque-categorias').onclick = () => navigate('categorias');
  document.getElementById('estoque-produtos').onclick = () => navigate('produtos');
  document.getElementById('estoque-filtro-categoria').onchange = () => {
    st.categoria = document.getElementById('estoque-filtro-categoria').value;
    st.page = 1;
    loadEstoque();
  };
  document.getElementById('estoque-filtro-situacao').onchange = () => {
    st.situacao = document.getElementById('estoque-filtro-situacao').value;
    st.page = 1;
    loadEstoque();
  };
  document.getElementById('estoque-filtro-tipo').onchange = () => {
    st.tipo = document.getElementById('estoque-filtro-tipo').value;
    st.page = 1;
    loadEstoque();
  };
}

function estoqueSituacaoBadge(p) {
  const s = p.situacao || 'ok';
  const label = p.situacao_label || (s === 'zerado' ? 'Sem estoque' : s === 'baixo' ? 'Estoque baixo' : s === 'nao_controla' ? 'Nao controla' : 'Em estoque');
  return `<span class="status-badge estoque-${s}">${escapeHtml(label)}</span>`;
}

function renderEstoqueRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="12">Nenhum item encontrado</td></tr>';
  return data.map((p, i) => `<tr>
    <td>${i + 1}</td>
    <td>${produtoFotoHtml(p)}</td>
    <td>${escapeHtml(p.nome)}${produtoTipoTag(p)}</td>
    <td>${escapeHtml(p.codigo || '-')}</td>
    <td>${escapeHtml(p.categoria || '-')}</td>
    <td>${escapeHtml(p.localizacao || '-')}</td>
    <td>${formatEstoqueLista(p)}</td>
    <td>${p.estoque_minimo || 0}</td>
    <td>${formatCurrency(p.preco_custo)}</td>
    <td>${formatCurrency(p.valor_estoque || 0)}</td>
    <td>${estoqueSituacaoBadge(p)}</td>
    <td class="actions-cell">
      <div class="action-menu-wrap">
        <button class="btn-icon-square btn-menu" onclick="toggleProdutoMenu(event, ${p.id})" title="Acoes">
          <i class="fas fa-ellipsis-v"></i>
        </button>
        <div class="action-dropdown" id="produto-menu-${p.id}">
          <button type="button" onclick="showProdutoForm(${p.id})"><i class="fas fa-edit menu-edit"></i> Editar produto</button>
          ${produtoTipo(p) !== 'servico' && produtoTipo(p) !== 'kit' ? `
          <div class="action-sep"></div>
          <button type="button" onclick="showEstoqueMovimento(${p.id}, 'entrada')"><i class="fas fa-cart-plus menu-in"></i> Compra/entrada</button>
          <button type="button" onclick="showEstoqueMovimento(${p.id}, 'ajuste')"><i class="fas fa-sync-alt menu-ajuste"></i> Ajustar estoque</button>
          <button type="button" onclick="showEstoqueMovimento(${p.id}, 'inventario')"><i class="fas fa-clipboard-check menu-inv"></i> Inventario</button>` : ''}
        </div>
      </div>
    </td></tr>`).join('');
}

async function loadEstoque() {
  const st = pageState.estoque;
  const result = await API.estoque.list({
    search: st.search, page: st.page, limit: st.limit,
    categoria: st.categoria || '', situacao: st.situacao || '', tipo: st.tipo || ''
  });
  document.getElementById('table-body').innerHTML = renderEstoqueRows(result.data);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadEstoque();
  });
  document.querySelector('.toolbar-info').textContent = `Total de itens: ${result.total}`;
  const r = result.resumo || {};
  const cards = document.querySelectorAll('#content .stat-card .stat-value');
  if (cards[0]) cards[0].textContent = r.itens || 0;
  if (cards[1]) cards[1].textContent = formatCurrency(r.valor || 0);
  if (cards[2]) cards[2].textContent = r.baixo || 0;
  if (cards[3]) cards[3].textContent = r.zerado || 0;
}

function showCategoriaRapida() {
  const nome = prompt('Nome da nova categoria:');
  if (nome == null) return;
  const n = String(nome).trim();
  if (!n) { showToast('Informe o nome', 'error'); return; }
  API.categorias.create({ nome: n }).then(() => {
    const sel = document.getElementById('produto-categoria');
    if (sel) {
      const opt = document.createElement('option');
      opt.value = n;
      opt.textContent = n;
      opt.selected = true;
      sel.appendChild(opt);
    }
    showToast('Categoria criada', 'success');
  }).catch(err => showToast(err.message, 'error'));
}

// ===================== FORNECEDORES =====================
async function renderFornecedores() {
  const st = pageState.fornecedores;
  const result = await API.fornecedores.list({ search: st.search, page: st.page, limit: st.limit });
  document.getElementById('content').innerHTML = `
    ${pageHeader('Fornecedores', 'Dashboard / Fornecedores')}
    ${renderTableToolbar(st.search, `Total de fornecedores: ${result.total}`, 'Novo Fornecedor')}
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr><th>#</th><th>Nome</th><th>CNPJ</th><th>Telefone</th><th>Email</th><th>Acoes</th></tr></thead>
        <tbody id="table-body">${renderFornecedoresRows(result.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindTableEvents('fornecedores', result, loadFornecedores);
  document.getElementById('table-new').onclick = () => showFornecedorForm();
}

function renderFornecedoresRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="6">Nenhum registro encontrado</td></tr>';
  return data.map(f => `<tr>
    <td>${f.id}</td><td>${escapeHtml(f.nome)}</td><td>${escapeHtml(f.cnpj || '-')}</td><td>${escapeHtml(f.telefone || '-')}</td><td>${escapeHtml(f.email || '-')}</td>
    <td class="actions-cell">
      <button class="btn-icon edit" onclick="showFornecedorForm(${f.id})"><i class="fas fa-edit"></i></button>
      <button class="btn-icon delete" onclick="deleteFornecedor(${f.id})"><i class="fas fa-trash"></i></button>
    </td></tr>`).join('');
}

async function loadFornecedores() {
  const st = pageState.fornecedores;
  const result = await API.fornecedores.list({ search: st.search, page: st.page, limit: st.limit });
  document.getElementById('table-body').innerHTML = renderFornecedoresRows(result.data);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadFornecedores();
  });
  document.querySelector('.toolbar-info').textContent = `Total de fornecedores: ${result.total}`;
}

async function showFornecedorForm(id) {
  let data = {};
  if (id) data = await API.fornecedores.get(id);
  openModal(id ? 'Editar Fornecedor' : 'Novo Fornecedor', `
    <form id="entity-form">
      <div class="form-group"><label>Nome *</label><input name="nome" value="${escapeHtml(data.nome || '')}" required></div>
      <div class="form-row">
        <div class="form-group"><label>CNPJ</label><input name="cnpj" value="${escapeHtml(data.cnpj || '')}"></div>
        <div class="form-group"><label>Telefone</label><input name="telefone" value="${escapeHtml(data.telefone || '')}"></div>
      </div>
      <div class="form-group"><label>Email</label><input name="email" type="email" value="${escapeHtml(data.email || '')}"></div>
      <div class="form-group"><label>Endereço</label><input name="endereco" value="${escapeHtml(data.endereco || '')}"></div>
    </form>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button><button class="btn btn-primary" id="entity-save">Salvar</button>`);
  bindEntitySave(id, 'fornecedores', renderFornecedores);
}

async function deleteFornecedor(id) {
  if (!confirm('Deseja excluir este fornecedor?')) return;
  try {
    await API.fornecedores.delete(id);
    showToast('Fornecedor excluído', 'success'); renderFornecedores();
  } catch (err) { showToast(err.message, 'error'); }
}

// ===================== COMPRAS =====================
const COMPRA_TABS = [
  { key: '', label: 'Todos' },
  { key: 'Aguardando', label: 'Aguardando' },
  { key: 'Aprovado', label: 'Aprovados' },
  { key: 'Recusado', label: 'Recusados' },
  { key: 'Recebido', label: 'Recebidos' }
];
const COMPRA_FORMAS = ['Boleto', 'Dinheiro', 'PIX', 'Cartao Debito', 'Cartao Credito', 'Prazo', 'Transferencia'];
let compraFormItens = [];

async function renderCompras() {
  const st = pageState.compras;
  st.status = st.status || '';
  const result = await API.compras.list({ search: st.search, page: st.page, limit: st.limit, status: st.status });
  const r = result.resumo || { total: 0, aguardando: 0, aprovados: 0, recusados: 0, recebidos: 0, valor: 0 };
  const viaGerencia = currentPage === 'gerencia-compras';
  document.getElementById('content').innerHTML = `
    ${pageHeader(viaGerencia ? 'Compras' : 'Pedidos de compras', viaGerencia ? 'Dashboard / Gerência / Compras' : 'Dashboard / Pedidos de compras')}
    <div class="stats-row stats-row-4">
      <div class="stat-card teal"><h4>Pedidos</h4><div class="stat-value">${r.total || 0}</div></div>
      <div class="stat-card orange"><h4>Aguardando</h4><div class="stat-value">${r.aguardando || 0}</div></div>
      <div class="stat-card blue"><h4>Aprovados</h4><div class="stat-value">${r.aprovados || 0}</div></div>
      <div class="stat-card green"><h4>Valor (ativos)</h4><div class="stat-value">${formatCurrency(r.valor || 0)}</div></div>
    </div>
    <div class="fin-tabs">
      ${COMPRA_TABS.map(t => {
        const count = t.key === '' ? r.total : t.key === 'Aguardando' ? r.aguardando : t.key === 'Aprovado' ? r.aprovados : t.key === 'Recusado' ? r.recusados : r.recebidos;
        return `<button class="fin-tab ${st.status === t.key ? 'active' : ''}" data-compra-tab="${t.key}">
          ${escapeHtml(t.label)} <span class="fin-tab-count">${count || 0}</span>
        </button>`;
      }).join('')}
    </div>
    <div class="toolbar">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input type="text" placeholder="Numero, fornecedor, pagamento..." value="${escapeHtml(st.search || '')}" id="table-search">
      </div>
      <span class="toolbar-info">Total de pedidos: ${result.total}</span>
      <div class="toolbar-spacer"></div>
      <button class="btn btn-outline" id="compras-fornecedores"><i class="fas fa-truck"></i> Fornecedores</button>
      <button class="btn btn-outline" id="compras-xml-lista"><i class="fas fa-file-code"></i> Entradas XML</button>
      <button class="btn btn-outline" id="compras-xml-sefaz"><i class="fas fa-cloud-download-alt"></i> Buscar SEFAZ</button>
      <button class="btn btn-outline" id="compras-xml-import"><i class="fas fa-file-import"></i> Importar XML</button>
      <button class="btn btn-primary" id="table-new"><i class="fas fa-plus"></i> Novo Pedido de Compra</button>
    </div>
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr>
          <th>#</th><th>Status</th><th>Fornecedor</th><th>Data</th><th>Valor</th><th>Pagamento</th><th>Acoes</th>
        </tr></thead>
        <tbody id="table-body">${renderComprasRows(result.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindTableEvents(viaGerencia ? 'gerencia-compras' : 'compras', result, viaGerencia ? loadGerenciaComprasLista : loadCompras);
  document.getElementById('table-new').onclick = () => showCompraForm();
  if (viaGerencia) {
    document.getElementById('table-new')?.classList.add('hidden');
    document.getElementById('compras-xml-import')?.classList.add('hidden');
    document.getElementById('compras-xml-sefaz')?.classList.add('hidden');
    document.getElementById('compras-xml-lista')?.classList.add('hidden');
  }
  document.getElementById('compras-fornecedores').onclick = () => navigate('fornecedores');
  document.getElementById('compras-xml-import').onclick = () => showImportarXmlCompra();
  document.getElementById('compras-xml-sefaz').onclick = () => buscarXmlSefaz();
  document.getElementById('compras-xml-lista').onclick = () => showXmlEntradasLista();
  document.querySelectorAll('[data-compra-tab]').forEach(btn => {
    btn.onclick = () => {
      st.status = btn.dataset.compraTab;
      st.page = 1;
      if (viaGerencia) {
        pageState['gerencia-compras'].status = st.status;
        pageState['gerencia-compras'].page = 1;
        renderGerenciaCompras();
      } else {
        renderCompras();
      }
    };
  });
}

function renderComprasRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="7">Nenhum pedido encontrado</td></tr>';
  return data.map(c => `<tr>
    <td>${c.id}</td>
    <td><span class="status-badge ${statusClass(c.status)}">${escapeHtml(c.status || '-')}</span></td>
    <td>${escapeHtml(c.fornecedor_nome || '-')}</td>
    <td>${formatDate(c.data_pedido || c.criado_em)}</td>
    <td>${formatCurrency(c.valor)}</td>
    <td>${escapeHtml(c.forma_pagamento || '-')}</td>
    <td class="actions-cell">
      <div class="action-menu-wrap">
        <button class="btn-icon-square btn-menu" onclick="toggleProdutoMenu(event, 'c${c.id}')" title="Acoes">
          <i class="fas fa-ellipsis-v"></i>
        </button>
        <div class="action-dropdown" id="produto-menu-c${c.id}">
          <button type="button" onclick="verCompra(${c.id})"><i class="fas fa-eye menu-edit"></i> Ver pedido</button>
          ${c.status === 'Aguardando' ? `<button type="button" onclick="showCompraForm(${c.id})"><i class="fas fa-edit menu-edit"></i> Editar</button>
          <div class="action-sep"></div>
          <button type="button" onclick="aprovarCompra(${c.id})"><i class="fas fa-check menu-in"></i> Aprovar</button>
          <button type="button" class="danger" onclick="recusarCompra(${c.id})"><i class="fas fa-times"></i> Recusar</button>
          <button type="button" class="danger" onclick="deleteCompra(${c.id})"><i class="fas fa-trash"></i> Excluir</button>` : ''}
          ${c.status === 'Aprovado' ? `<div class="action-sep"></div>
          <button type="button" onclick="receberCompra(${c.id})"><i class="fas fa-dolly menu-in"></i> Receber</button>
          <button type="button" class="danger" onclick="recusarCompra(${c.id})"><i class="fas fa-times"></i> Recusar</button>` : ''}
          ${c.status === 'Recusado' ? `<button type="button" class="danger" onclick="deleteCompra(${c.id})"><i class="fas fa-trash"></i> Excluir</button>` : ''}
        </div>
      </div>
    </td></tr>`).join('');
}

async function loadCompras() {
  const st = pageState.compras;
  const result = await API.compras.list({ search: st.search, page: st.page, limit: st.limit, status: st.status || '' });
  document.getElementById('table-body').innerHTML = renderComprasRows(result.data);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadCompras();
  });
  document.querySelector('.toolbar-info').textContent = `Total de pedidos: ${result.total}`;
}

function compraItensTotal() {
  return (compraFormItens || []).reduce((s, it) => s + (Number(it.quantidade) || 0) * (Number(it.preco_unitario) || 0), 0);
}

function renderCompraItensEditor(produtos) {
  const opts = produtos.map(p => `<option value="${p.id}">${escapeHtml(p.nome)}${p.codigo ? ' · ' + escapeHtml(p.codigo) : ''}</option>`).join('');
  const rows = compraFormItens.length
    ? compraFormItens.map((it, i) => `<tr>
        <td>${escapeHtml(it.descricao || '-')}</td>
        <td><input type="number" min="0.0001" step="0.0001" value="${it.quantidade}" onchange="alterarItemCompra(${i},'quantidade',this.value)"></td>
        <td><input type="number" min="0" step="0.01" value="${it.preco_unitario}" onchange="alterarItemCompra(${i},'preco_unitario',this.value)"></td>
        <td>${formatCurrency((Number(it.quantidade) || 0) * (Number(it.preco_unitario) || 0))}</td>
        <td><button type="button" class="btn-icon delete" onclick="removerItemCompra(${i})"><i class="fas fa-trash"></i></button></td>
      </tr>`).join('')
    : '<tr class="empty-row"><td colspan="5">Nenhum item</td></tr>';
  return `
    <div class="form-row">
      <div class="form-group" style="flex:1">
        <label>Adicionar produto</label>
        <select id="compra-add-prod"><option value="">Selecione...</option>${opts}</select>
      </div>
      <div class="form-group"><label>&nbsp;</label>
        <button type="button" class="btn btn-outline" id="compra-add-btn"><i class="fas fa-plus"></i> Incluir</button>
      </div>
    </div>
    <table class="data-table compra-itens-table">
      <thead><tr><th>Item</th><th>Qtd</th><th>Custo</th><th>Subtotal</th><th></th></tr></thead>
      <tbody id="compra-itens-body">${rows}</tbody>
    </table>
    <p class="toolbar-info" style="margin-top:8px">Total: <strong id="compra-total">${formatCurrency(compraItensTotal())}</strong></p>`;
}

function atualizarCompraItensView(produtos) {
  const wrap = document.getElementById('compra-itens-wrap');
  if (!wrap) return;
  wrap.innerHTML = renderCompraItensEditor(produtos);
  document.getElementById('compra-add-btn').onclick = () => {
    const sel = document.getElementById('compra-add-prod');
    const id = Number(sel.value);
    if (!id) { showToast('Selecione um produto', 'error'); return; }
    const p = produtos.find(x => Number(x.id) === id);
    if (!p) return;
    compraFormItens.push({
      produto_id: p.id,
      descricao: p.nome,
      quantidade: 1,
      preco_unitario: Number(p.preco_custo) || 0
    });
    atualizarCompraItensView(produtos);
  };
}

function alterarItemCompra(i, campo, valor) {
  if (!compraFormItens[i]) return;
  compraFormItens[i][campo] = parseFloat(valor) || 0;
  const tot = document.getElementById('compra-total');
  if (tot) tot.textContent = formatCurrency(compraItensTotal());
  const row = document.querySelectorAll('#compra-itens-body tr')[i];
  if (row && row.children[3]) {
    const it = compraFormItens[i];
    row.children[3].textContent = formatCurrency((Number(it.quantidade) || 0) * (Number(it.preco_unitario) || 0));
  }
}

function removerItemCompra(i) {
  compraFormItens.splice(i, 1);
  const wrap = document.getElementById('compra-itens-wrap');
  if (!wrap) return;
  const produtos = window._compraProdutos || [];
  atualizarCompraItensView(produtos);
}

async function showCompraForm(id) {
  const [fornecedores, produtos] = await Promise.all([
    API.fornecedores.all(),
    API.produtos.all()
  ]);
  window._compraProdutos = produtos.filter(p => {
    const t = String(p.tipo || 'produto').toLowerCase();
    return t !== 'servico' && t !== 'kit' && !p.estoque_origem_id;
  });
  let data = { status: 'Aguardando', forma_pagamento: 'Boleto', data_pedido: hojeLocalIso() };
  compraFormItens = [];
  if (id) {
    data = await API.compras.get(id);
    compraFormItens = (data.itens || []).map(it => ({
      produto_id: it.produto_id,
      descricao: it.descricao || it.produto_nome,
      quantidade: Number(it.quantidade) || 1,
      preco_unitario: Number(it.preco_unitario) || 0
    }));
  }
  document.querySelector('.modal-box')?.classList.add('wide');
  openModal(id ? `Editar pedido #${id}` : 'Novo Pedido de Compra', `
    <form id="compra-form">
      <div class="form-row">
        <div class="form-group"><label>Fornecedor *</label>
          <select name="fornecedor_id" required>
            <option value="">Selecione...</option>
            ${fornecedores.map(f => `<option value="${f.id}" ${data.fornecedor_id == f.id ? 'selected' : ''}>${escapeHtml(f.nome)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group"><label>Data</label>
          <input name="data_pedido" type="date" value="${toInputDate(data.data_pedido) || hojeLocalIso()}">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Pagamento</label>
          <select name="forma_pagamento">
            ${COMPRA_FORMAS.map(f => `<option ${data.forma_pagamento === f ? 'selected' : ''}>${f}</option>`).join('')}
          </select>
        </div>
        <div class="form-group"><label>Observacao</label>
          <input name="observacao" value="${escapeHtml(data.observacao || '')}">
        </div>
      </div>
      <div id="compra-itens-wrap">${renderCompraItensEditor(window._compraProdutos)}</div>
    </form>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button>
     <button class="btn btn-primary" id="compra-save">Salvar</button>`);
  document.querySelector('.modal-close-btn').onclick = closeModal;
  atualizarCompraItensView(window._compraProdutos);
  document.getElementById('compra-save').onclick = async () => {
    const form = document.getElementById('compra-form');
    if (!form.reportValidity()) return;
    if (!compraFormItens.length) { showToast('Inclua ao menos um item', 'error'); return; }
    const fd = new FormData(form);
    const body = {
      fornecedor_id: fd.get('fornecedor_id'),
      data_pedido: fd.get('data_pedido'),
      forma_pagamento: fd.get('forma_pagamento'),
      observacao: fd.get('observacao'),
      itens: compraFormItens
    };
    try {
      if (id) await API.compras.update(id, body);
      else await API.compras.create(body);
      closeModal(); showToast('Pedido salvo', 'success'); renderCompras();
    } catch (err) { showToast(err.message, 'error'); }
  };
}

async function verCompra(id) {
  const c = await API.compras.get(id);
  const itens = (c.itens || []).map(it => `<tr>
    <td>${escapeHtml(it.descricao || it.produto_nome || '-')}</td>
    <td>${it.quantidade}</td>
    <td>${formatCurrency(it.preco_unitario)}</td>
    <td>${formatCurrency(it.subtotal)}</td>
  </tr>`).join('') || '<tr class="empty-row"><td colspan="4">Sem itens</td></tr>';
  openModal(`Pedido #${c.id}`, `
    <p><span class="status-badge ${statusClass(c.status)}">${escapeHtml(c.status)}</span>
       · ${escapeHtml(c.fornecedor_nome || '-')} · ${formatDate(c.data_pedido)} · ${escapeHtml(c.forma_pagamento || '-')}</p>
    ${c.observacao ? `<p class="muted">${escapeHtml(c.observacao)}</p>` : ''}
    <table class="data-table" style="margin-top:12px">
      <thead><tr><th>Item</th><th>Qtd</th><th>Custo</th><th>Subtotal</th></tr></thead>
      <tbody>${itens}</tbody>
    </table>
    <p style="margin-top:10px;text-align:right"><strong>Total ${formatCurrency(c.valor)}</strong></p>`,
    `<button class="btn btn-outline modal-close-btn">Fechar</button>`);
  document.querySelector('.modal-close-btn').onclick = closeModal;
}

function recarregarCompras() {
  if (currentPage === 'gerencia-compras') return renderGerenciaCompras();
  return renderCompras();
}

async function aprovarCompra(id) {
  if (!confirm('Aprovar este pedido de compra?')) return;
  try {
    await API.compras.aprovar(id);
    showToast('Pedido aprovado', 'success');
    recarregarCompras();
  } catch (err) { showToast(err.message, 'error'); }
}

async function recusarCompra(id) {
  if (!confirm('Recusar este pedido de compra?')) return;
  try {
    await API.compras.recusar(id);
    showToast('Pedido recusado', 'success');
    recarregarCompras();
  } catch (err) { showToast(err.message, 'error'); }
}

async function receberCompra(id) {
  if (!confirm('Receber este pedido? O estoque sera atualizado e uma conta a pagar sera lancada.')) return;
  try {
    await API.compras.receber(id);
    showToast('Pedido recebido. Estoque e financeiro atualizados.', 'success');
    recarregarCompras();
  } catch (err) { showToast(err.message, 'error'); }
}

async function deleteCompra(id) {
  if (!confirm('Excluir este pedido de compra?')) return;
  try {
    await API.compras.delete(id);
    showToast('Pedido excluido', 'success');
    recarregarCompras();
  } catch (err) { showToast(err.message, 'error'); }
}

function showImportarXmlCompra() {
  openModal('Importar XML da NF-e', `
    <p class="muted" style="margin-bottom:14px">Envie o XML da nota do fornecedor (NF-e modelo 55). Na etapa seguinte voce associa os produtos (de/para), define o fator de conversao e confirma a entrada no estoque.</p>
    <div class="form-group"><label>Arquivo XML</label>
      <input type="file" id="compra-xml-file" accept=".xml,text/xml,application/xml">
    </div>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button>
     <button class="btn btn-primary" id="compra-xml-ok">Ler XML</button>`);
  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.getElementById('compra-xml-ok').onclick = async () => {
    const input = document.getElementById('compra-xml-file');
    const file = input.files && input.files[0];
    if (!file) { showToast('Selecione o arquivo XML', 'error'); return; }
    if (file.size > 8 * 1024 * 1024) { showToast('XML deve ter no maximo 8MB', 'error'); return; }
    const btn = document.getElementById('compra-xml-ok');
    btn.disabled = true;
    try {
      const conteudo = await arquivoParaBase64(file);
      const data = await API.compras.xmlImport({ conteudo, encoding: 'base64', nome: file.name });
      showToast('XML lido. Associe os produtos.', 'success');
      await showXmlEntradaForm(data);
    } catch (err) {
      showToast(err.message, 'error');
      if (err.message && /ja importada/i.test(err.message)) showXmlEntradasLista();
    } finally {
      btn.disabled = false;
    }
  };
}

async function buscarXmlSefaz() {
  if (!confirm('Buscar notas emitidas contra o CNPJ da empresa? A consulta e simulada localmente (sem SEFAZ real).')) return;
  try {
    const data = await API.compras.xmlSefaz();
    if (data.aviso) showToast(data.aviso, 'success');
    else showToast('Nota encontrada na SEFAZ (simulacao)', 'success');
    await showXmlEntradaForm(data);
  } catch (err) { showToast(err.message, 'error'); }
}

async function showXmlEntradasLista() {
  const result = await API.compras.xmlList({ limit: 50 });
  const rows = (result.data || []).map(e => `<tr>
    <td>${e.numero || '-'}/${e.serie || 1}</td>
    <td><span class="status-badge ${e.status === 'Entrada' ? 'compra-recebido' : e.status === 'Cancelada' ? 'compra-recusado' : 'compra-aguardando'}">${escapeHtml(e.status || '-')}</span></td>
    <td>${escapeHtml(e.emit_nome || e.fornecedor_nome || '-')}</td>
    <td>${formatDate(e.data_emissao)}</td>
    <td>${formatCurrency(e.valor)}</td>
    <td class="muted" style="font-size:11px">${escapeHtml((e.chave || '').slice(-12))}</td>
    <td>${e.status === 'Entrada'
      ? (e.compra_id ? `Pedido #${e.compra_id}` : '-')
      : `<button type="button" class="btn btn-outline" onclick="showXmlEntradaForm(${e.id})">Abrir</button>`}</td>
  </tr>`).join('') || '<tr class="empty-row"><td colspan="7">Nenhum XML importado</td></tr>';
  document.querySelector('.modal-box')?.classList.add('wide');
  openModal('Entradas por XML', `
    <p class="muted" style="margin-bottom:12px">Notas importadas do arquivo ou da busca SEFAZ (simulada). Abra as pendentes para associar produtos e confirmar a entrada.</p>
    <table class="data-table">
      <thead><tr><th>NF</th><th>Status</th><th>Emitente</th><th>Emissao</th><th>Valor</th><th>Chave</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`,
    `<button class="btn btn-outline modal-close-btn">Fechar</button>
     <button class="btn btn-outline" id="xml-lista-import">Importar XML</button>`);
  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.getElementById('xml-lista-import').onclick = () => showImportarXmlCompra();
}

function xmlItemLinha(it, produtos) {
  const opts = produtos.map(p => `<option value="${p.id}" ${Number(it.produto_id) === Number(p.id) ? 'selected' : ''}>${escapeHtml(p.nome)}${p.codigo ? ' · ' + escapeHtml(p.codigo) : ''}</option>`).join('');
  const novo = !it.produto_id;
  return `<tr data-xml-item="${it.id}">
    <td>
      <strong>${escapeHtml(it.descricao || '-')}</strong>
      <div class="muted" style="font-size:11px">${escapeHtml(it.codigo_fornecedor || '')} ${it.ean ? 'EAN ' + escapeHtml(it.ean) : ''} · NCM ${escapeHtml(it.ncm || '-')} · CFOP ${escapeHtml(it.cfop_entrada || it.cfop || '-')}</div>
    </td>
    <td data-qtd-xml="${it.quantidade}">${it.quantidade} ${escapeHtml(it.unidade || '')}</td>
    <td><input type="number" min="0.0001" step="0.0001" class="xml-fator" value="${it.fator || 1}"></td>
    <td class="xml-qtd-est">${it.quantidade_estoque || it.quantidade}</td>
    <td class="xml-custo">${formatCurrency(it.preco_custo || it.preco_unitario)}</td>
    <td><input type="number" min="0" step="0.01" class="xml-margem" value="${it.margem || 0}"></td>
    <td><input type="number" min="0" step="0.01" class="xml-preco" value="${it.preco_venda || it.preco_custo || 0}"></td>
    <td>
      <select class="xml-produto">
        <option value="">Cadastrar novo</option>
        ${opts}
      </select>
      <div class="muted" style="font-size:11px;margin-top:4px">${novo ? 'Primeira compra: cria cadastro com nome, NCM e EAN da nota.' : 'Vinculo memorizado para as proximas notas deste fornecedor.'}</div>
    </td>
  </tr>`;
}

async function showXmlEntradaForm(idOrData) {
  const data = typeof idOrData === 'object' ? idOrData : await API.compras.xmlGet(idOrData);
  const produtos = (await API.produtos.all()).filter(p => {
    const t = String(p.tipo || 'produto').toLowerCase();
    return t !== 'servico' && t !== 'kit' && !p.estoque_origem_id;
  });
  window._xmlProdutos = produtos;
  const itens = (data.itens || []).map(it => xmlItemLinha(it, produtos)).join('')
    || '<tr class="empty-row"><td colspan="8">Sem itens</td></tr>';
  document.querySelector('.modal-box')?.classList.add('wide', 'xl');
  openModal(`NF-e ${data.numero || ''} — associacao de/para`, `
    <p><strong>${escapeHtml(data.emit_nome || '-')}</strong> · CNPJ ${escapeHtml(data.emit_cnpj || '-')} · ${formatCurrency(data.valor)}
      <span class="status-badge ${data.status === 'Entrada' ? 'compra-recebido' : 'compra-aguardando'}">${escapeHtml(data.status || 'Pendente')}</span></p>
    <p class="muted" style="font-size:12px;margin:6px 0 12px">Chave ${escapeHtml(data.chave || '-')} · ${data.origem === 'sefaz' ? 'Origem SEFAZ (simulada)' : 'Arquivo XML'}</p>
    <p class="muted">Fator: se o fornecedor vende caixa e voce vende unidade, use 12 para entrar 12 UN no estoque. Impostos (CFOP de entrada, ICMS/IPI/PIS/COFINS) vieram do XML.</p>
    <div class="table-wrapper" style="max-height:420px;overflow:auto">
      <table class="data-table compra-itens-table xml-entrada-table">
        <thead><tr><th>Item da nota</th><th>Qtd XML</th><th>Fator</th><th>Qtd estoque</th><th>Custo UN</th><th>Margem %</th><th>Preco venda</th><th>Produto (de/para)</th></tr></thead>
        <tbody id="xml-itens-body">${itens}</tbody>
      </table>
    </div>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button>
     ${data.status === 'Entrada' ? '' : `<button class="btn btn-primary" id="xml-confirmar">Confirmar entrada</button>`}`);
  document.querySelector('.modal-close-btn').onclick = closeModal;
  const body = document.getElementById('xml-itens-body');
  body?.addEventListener('input', (ev) => {
    const tr = ev.target.closest('tr[data-xml-item]');
    if (!tr) return;
    const qtdXml = Number(tr.querySelector('[data-qtd-xml]')?.dataset.qtdXml) || 0;
    const fator = Number(tr.querySelector('.xml-fator')?.value) || 1;
    const qtdEst = Math.round(qtdXml * fator * 10000) / 10000;
    const subTxt = tr.querySelector('.xml-custo');
    const item = (data.itens || []).find(x => String(x.id) === tr.dataset.xmlItem);
    const sub = Number(item?.subtotal) || 0;
    const custo = qtdEst > 0 ? sub / qtdEst : 0;
    tr.querySelector('.xml-qtd-est').textContent = qtdEst;
    if (subTxt) subTxt.textContent = formatCurrency(custo);
    const margem = Number(tr.querySelector('.xml-margem')?.value) || 0;
    const preco = tr.querySelector('.xml-preco');
    if (preco && document.activeElement !== preco) preco.value = (custo * (1 + margem / 100)).toFixed(2);
  });
  const btn = document.getElementById('xml-confirmar');
  if (btn) btn.onclick = async () => {
    const payload = coletarItensXml();
    if (!payload.length) { showToast('Nenhum item', 'error'); return; }
    if (!confirm('Confirmar entrada? O estoque sera atualizado, o custo/preco gravados e uma conta a pagar lancada.')) return;
    btn.disabled = true;
    try {
      await API.compras.xmlConfirmar(data.id, { itens: payload });
      closeModal();
      showToast('Entrada confirmada. Estoque atualizado.', 'success');
      recarregarCompras();
    } catch (err) {
      showToast(err.message, 'error');
      btn.disabled = false;
    }
  };
}

function coletarItensXml() {
  return [...document.querySelectorAll('#xml-itens-body tr[data-xml-item]')].map(tr => {
    const produtoId = tr.querySelector('.xml-produto')?.value || '';
    return {
      id: Number(tr.dataset.xmlItem),
      produto_id: produtoId || null,
      criar_produto: produtoId ? 0 : 1,
      fator: Number(tr.querySelector('.xml-fator')?.value) || 1,
      margem: Number(tr.querySelector('.xml-margem')?.value) || 0,
      preco_venda: Number(tr.querySelector('.xml-preco')?.value) || 0
    };
  });
}

// ===================== R.H. =====================
const RH_BATIDAS = [
  { key: 'entrada', label: 'Entrada' },
  { key: 'intervalo_inicio', label: 'Inicio intervalo' },
  { key: 'intervalo_fim', label: 'Fim intervalo' },
  { key: 'saida', label: 'Saida' }
];

async function renderRhFuncionarios() {
  const st = pageState['rh-funcionarios'];
  const result = await API.rh.funcionarios.list({ search: st.search, page: st.page, limit: st.limit });
  document.getElementById('content').innerHTML = `
    ${pageHeader('Funcionários', 'Dashboard / R.H. / Funcionários')}
    ${renderTableToolbar(st.search, `Total de funcionarios: ${result.total}`, 'Novo Funcionario')}
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr><th>#</th><th>Nome</th><th>Cargo</th><th>Grade</th><th>Admissao</th><th>Salario</th><th>Status</th><th>Acoes</th></tr></thead>
        <tbody id="table-body">${renderRhFuncionariosRows(result.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindTableEvents('rh-funcionarios', result, loadRhFuncionarios);
  document.getElementById('table-new').onclick = () => showRhFuncionarioForm();
}

function renderRhFuncionariosRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="8">Nenhum funcionario encontrado</td></tr>';
  return data.map(f => `<tr>
    <td>${f.id}</td>
    <td>${escapeHtml(f.nome)}</td>
    <td>${escapeHtml(f.cargo || '-')}</td>
    <td>${escapeHtml(f.grade_nome || '-')}</td>
    <td>${formatDate(f.data_admissao)}</td>
    <td>${formatCurrency(f.salario)}</td>
    <td><span class="status-badge ${f.ativo ? 'ativo' : 'inativo'}">${f.ativo ? 'Ativo' : 'Inativo'}</span></td>
    <td class="actions-cell">
      <button class="btn-icon edit" onclick="showRhFuncionarioForm(${f.id})"><i class="fas fa-edit"></i></button>
      <button class="btn-icon" title="Folha" onclick="abrirFolhaFuncionario(${f.id})"><i class="fas fa-clock"></i></button>
      <button class="btn-icon delete" onclick="deleteRhFuncionario(${f.id})"><i class="fas fa-trash"></i></button>
    </td></tr>`).join('');
}

async function loadRhFuncionarios() {
  const st = pageState['rh-funcionarios'];
  const result = await API.rh.funcionarios.list({ search: st.search, page: st.page, limit: st.limit });
  document.getElementById('table-body').innerHTML = renderRhFuncionariosRows(result.data);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadRhFuncionarios();
  });
  document.querySelector('.toolbar-info').textContent = `Total de funcionarios: ${result.total}`;
}

async function showRhFuncionarioForm(id) {
  const grades = await API.rh.grades.all().catch(() => []);
  let data = { ativo: 1 };
  if (id) data = await API.rh.funcionarios.get(id);
  openModal(id ? 'Editar funcionario' : 'Novo funcionario', `
    <form id="entity-form">
      <div class="form-group"><label>Nome *</label><input name="nome" value="${escapeHtml(data.nome || '')}" required></div>
      <div class="form-row">
        <div class="form-group"><label>CPF</label><input name="cpf" value="${escapeHtml(data.cpf || '')}"></div>
        <div class="form-group"><label>Cargo</label><input name="cargo" value="${escapeHtml(data.cargo || '')}"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Telefone</label><input name="telefone" value="${escapeHtml(data.telefone || '')}"></div>
        <div class="form-group"><label>Email</label><input name="email" type="email" value="${escapeHtml(data.email || '')}"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Admissao</label><input name="data_admissao" type="date" value="${toInputDate(data.data_admissao)}"></div>
        <div class="form-group"><label>Salario</label><input name="salario" type="number" step="0.01" value="${data.salario || 0}"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Grade horaria</label>
          <select name="grade_id">
            <option value="">Sem grade</option>
            ${grades.map(g => `<option value="${g.id}" ${data.grade_id == g.id ? 'selected' : ''}>${escapeHtml(g.nome)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group"><label>Status</label>
          <select name="ativo">
            <option value="1" ${data.ativo ? 'selected' : ''}>Ativo</option>
            <option value="0" ${!data.ativo ? 'selected' : ''}>Inativo</option>
          </select>
        </div>
      </div>
    </form>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button><button class="btn btn-primary" id="entity-save">Salvar</button>`);
  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.getElementById('entity-save').onclick = async () => {
    const form = document.getElementById('entity-form');
    if (!form.reportValidity()) return;
    const fd = new FormData(form);
    const body = Object.fromEntries(fd);
    body.salario = parseFloat(body.salario) || 0;
    body.grade_id = body.grade_id || null;
    body.ativo = Number(body.ativo);
    try {
      if (id) await API.rh.funcionarios.update(id, body);
      else await API.rh.funcionarios.create(body);
      closeModal(); showToast('Funcionario salvo', 'success'); renderRhFuncionarios();
    } catch (err) { showToast(err.message, 'error'); }
  };
}

async function deleteRhFuncionario(id) {
  if (!confirm('Desativar este funcionario?')) return;
  try {
    await API.rh.funcionarios.delete(id);
    showToast('Funcionario desativado', 'success');
    renderRhFuncionarios();
  } catch (err) { showToast(err.message, 'error'); }
}

function abrirFolhaFuncionario(id) {
  pageState['rh-pontos'] = pageState['rh-pontos'] || { page: 1, limit: 15, search: '' };
  pageState['rh-pontos'].funcionario_id = String(id);
  navigate('rh-pontos');
}

async function renderRhPontos() {
  const st = pageState['rh-pontos'];
  st.de = st.de || '';
  st.ate = st.ate || '';
  st.funcionario_id = st.funcionario_id || '';
  const [funcs, result] = await Promise.all([
    API.rh.funcionarios.all().catch(() => []),
    API.rh.pontos.list({ search: st.search, page: st.page, limit: st.limit, funcionario_id: st.funcionario_id, de: st.de, ate: st.ate })
  ]);
  let folhaHtml = '';
  if (st.funcionario_id) {
    try {
      const folha = await API.rh.folha({ funcionario_id: st.funcionario_id, de: st.de, ate: st.ate });
      folhaHtml = `
        <div class="stats-row stats-row-4">
          <div class="stat-card teal"><h4>Previsto</h4><div class="stat-value">${escapeHtml(folha.previsto_hora)}</div></div>
          <div class="stat-card green"><h4>Trabalhado</h4><div class="stat-value">${escapeHtml(folha.trabalhados_hora)}</div></div>
          <div class="stat-card orange"><h4>Extras</h4><div class="stat-value">${escapeHtml(folha.extras_hora)}</div></div>
          <div class="stat-card blue"><h4>Saldo / banco</h4><div class="stat-value">${escapeHtml(folha.saldo_hora)} / ${escapeHtml(folha.banco_hora)}</div></div>
        </div>`;
    } catch {}
  }
  document.getElementById('content').innerHTML = `
    ${pageHeader('Folhas de ponto', 'Dashboard / R.H. / Folhas de ponto')}
    ${folhaHtml}
    <div class="toolbar">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input type="text" placeholder="Funcionario..." value="${escapeHtml(st.search || '')}" id="table-search">
      </div>
      <select id="rh-ponto-func" class="toolbar-select">
        <option value="">Todos os funcionarios</option>
        ${funcs.map(f => `<option value="${f.id}" ${String(st.funcionario_id) === String(f.id) ? 'selected' : ''}>${escapeHtml(f.nome)}</option>`).join('')}
      </select>
      <input type="date" id="rh-ponto-de" class="toolbar-select" value="${escapeHtml(st.de)}">
      <input type="date" id="rh-ponto-ate" class="toolbar-select" value="${escapeHtml(st.ate)}">
      <span class="toolbar-info">Total de batidas: ${result.total}</span>
      <div class="toolbar-spacer"></div>
      <button class="btn btn-primary" id="table-new"><i class="fas fa-plus"></i> Registrar ponto</button>
    </div>
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr><th>#</th><th>Funcionario</th><th>Data</th><th>Horario</th><th>Tipo</th><th>Obs</th><th>Acoes</th></tr></thead>
        <tbody id="table-body">${renderRhPontosRows(result.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindTableEvents('rh-pontos', result, loadRhPontos);
  document.getElementById('table-new').onclick = () => showRhPontoForm();
  document.getElementById('rh-ponto-func').onchange = () => {
    st.funcionario_id = document.getElementById('rh-ponto-func').value;
    st.page = 1;
    renderRhPontos();
  };
  document.getElementById('rh-ponto-de').onchange = () => { st.de = document.getElementById('rh-ponto-de').value; st.page = 1; renderRhPontos(); };
  document.getElementById('rh-ponto-ate').onchange = () => { st.ate = document.getElementById('rh-ponto-ate').value; st.page = 1; renderRhPontos(); };
}

function renderRhPontosRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="7">Nenhuma batida encontrada</td></tr>';
  const labels = { entrada: 'Entrada', saida: 'Saida', intervalo_inicio: 'Inicio intervalo', intervalo_fim: 'Fim intervalo' };
  return data.map(p => `<tr>
    <td>${p.id}</td>
    <td>${escapeHtml(p.funcionario_nome || '-')}</td>
    <td>${formatDate(p.data)}</td>
    <td>${escapeHtml(p.horario)}</td>
    <td><span class="status-badge aberta">${escapeHtml(labels[p.tipo] || p.tipo)}</span></td>
    <td>${escapeHtml(p.observacao || '-')}</td>
    <td class="actions-cell">
      <button class="btn-icon delete" onclick="deleteRhPonto(${p.id})"><i class="fas fa-trash"></i></button>
    </td></tr>`).join('');
}

async function loadRhPontos() {
  const st = pageState['rh-pontos'];
  const result = await API.rh.pontos.list({ search: st.search, page: st.page, limit: st.limit, funcionario_id: st.funcionario_id || '', de: st.de || '', ate: st.ate || '' });
  document.getElementById('table-body').innerHTML = renderRhPontosRows(result.data);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadRhPontos();
  });
  document.querySelector('.toolbar-info').textContent = `Total de batidas: ${result.total}`;
}

async function showRhPontoForm() {
  const funcs = await API.rh.funcionarios.all();
  const st = pageState['rh-pontos'] || {};
  openModal('Registrar ponto', `
    <form id="rh-ponto-form">
      <div class="form-group"><label>Funcionario *</label>
        <select name="funcionario_id" required>
          <option value="">Selecione...</option>
          ${funcs.map(f => `<option value="${f.id}" ${String(st.funcionario_id) === String(f.id) ? 'selected' : ''}>${escapeHtml(f.nome)}</option>`).join('')}
        </select>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Data</label><input name="data" type="date" value="${hojeLocalIso()}" required></div>
        <div class="form-group"><label>Horario</label><input name="horario" type="time" value="08:00" required></div>
      </div>
      <div class="form-group"><label>Tipo</label>
        <select name="tipo">${RH_BATIDAS.map(b => `<option value="${b.key}">${b.label}</option>`).join('')}</select>
      </div>
      <div class="form-group"><label>Observacao</label><input name="observacao"></div>
    </form>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button><button class="btn btn-primary" id="rh-ponto-save">Salvar</button>`);
  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.getElementById('rh-ponto-save').onclick = async () => {
    const form = document.getElementById('rh-ponto-form');
    if (!form.reportValidity()) return;
    const body = Object.fromEntries(new FormData(form));
    try {
      await API.rh.pontos.create(body);
      closeModal(); showToast('Ponto registrado', 'success'); renderRhPontos();
    } catch (err) { showToast(err.message, 'error'); }
  };
}

async function deleteRhPonto(id) {
  if (!confirm('Excluir esta batida?')) return;
  try {
    await API.rh.pontos.delete(id);
    showToast('Batida excluida', 'success');
    renderRhPontos();
  } catch (err) { showToast(err.message, 'error'); }
}

async function renderRhGrades() {
  const st = pageState['rh-grades'];
  const result = await API.rh.grades.list({ search: st.search, page: st.page, limit: st.limit });
  document.getElementById('content').innerHTML = `
    ${pageHeader('Grades horárias', 'Dashboard / R.H. / Grades horárias')}
    ${renderTableToolbar(st.search, `Total de grades: ${result.total}`, 'Nova grade')}
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr>
          <th>#</th><th>Nome</th><th>Tipo</th><th>Dia</th><th>Semana</th><th>Mes</th><th>Banco</th><th>Funcionarios</th><th>Status</th><th>Acoes</th>
        </tr></thead>
        <tbody id="table-body">${renderRhGradesRows(result.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindTableEvents('rh-grades', result, loadRhGrades);
  document.getElementById('table-new').onclick = () => showRhGradeForm();
}

function renderRhGradesRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="10">Nenhuma grade encontrada</td></tr>';
  return data.map(g => `<tr>
    <td>${g.id}</td>
    <td>${escapeHtml(g.nome)}</td>
    <td>${g.tipo === 'flexivel' ? 'Flexivel' : 'Comercial'}</td>
    <td>${escapeHtml(g.horas_dia)}</td>
    <td>${escapeHtml(g.horas_semana)}</td>
    <td>${escapeHtml(g.horas_mes)}</td>
    <td>${g.banco_horas ? 'Sim' : 'Nao'}</td>
    <td>${g.funcionarios || 0}</td>
    <td><span class="status-badge ${g.status === 'ativo' ? 'ativo' : 'inativo'}">${g.status === 'ativo' ? 'Ativo' : 'Inativo'}</span></td>
    <td class="actions-cell">
      <button class="btn-icon edit" onclick="showRhGradeForm(${g.id})"><i class="fas fa-edit"></i></button>
      <button class="btn-icon delete" onclick="deleteRhGrade(${g.id})"><i class="fas fa-trash"></i></button>
    </td></tr>`).join('');
}

async function loadRhGrades() {
  const st = pageState['rh-grades'];
  const result = await API.rh.grades.list({ search: st.search, page: st.page, limit: st.limit });
  document.getElementById('table-body').innerHTML = renderRhGradesRows(result.data);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadRhGrades();
  });
  document.querySelector('.toolbar-info').textContent = `Total de grades: ${result.total}`;
}

async function showRhGradeForm(id) {
  let data = {
    status: 'ativo', tipo: 'comercial', horas_dia: '08:00', horas_semana: '44:00',
    horas_mes: '220:00', limite_dia: '10:00', intervalo_minimo: '01:00',
    banco_horas: 0, exigir_localizacao: 0, exigir_perto: 0
  };
  if (id) data = await API.rh.grades.get(id);
  document.getElementById('content').innerHTML = `
    <div class="rh-page-head">
      <div>
        <div class="breadcrumb">Dashboard / R.H. / Grades Horárias / ${id ? 'Editar' : 'Novo'}</div>
        <h2>${id ? 'Editar grade horário de trabalho' : 'Cadastrar grade horário de trabalho'}</h2>
        <p>Crie uma grade para vincular aos funcionarios desta unidade.</p>
      </div>
      <button class="btn btn-outline" id="rh-grade-voltar">&lt; Voltar</button>
    </div>
    <form id="rh-grade-form">
      <div class="rh-form-card">
        <div class="rh-form-grid">
          <div class="form-group"><label>Nome *</label>
            <input name="nome" value="${escapeHtml(data.nome || '')}" required placeholder="Ex.: Comercial 44h">
          </div>
          <div class="form-group"><label>Status</label>
            <select name="status">
              <option value="ativo" ${data.status === 'ativo' ? 'selected' : ''}>Ativo</option>
              <option value="inativo" ${data.status === 'inativo' ? 'selected' : ''}>Inativo</option>
            </select>
          </div>
        </div>
      </div>
      <div class="rh-form-card">
        <h3>Horas</h3>
        <div class="rh-form-grid-4">
          <div class="form-group"><label>Tipo</label>
            <select name="tipo" id="rh-grade-tipo">
              <option value="comercial" ${data.tipo !== 'flexivel' ? 'selected' : ''}>Comercial</option>
              <option value="flexivel" ${data.tipo === 'flexivel' ? 'selected' : ''}>Flexivel</option>
            </select>
          </div>
          <div class="form-group"><label>Horas previstas por dia</label>
            <input name="horas_dia" value="${escapeHtml(data.horas_dia || '08:00')}" placeholder="08:00" required>
          </div>
          <div class="form-group"><label>Horas previstas por semana</label>
            <input name="horas_semana" value="${escapeHtml(data.horas_semana || '44:00')}" placeholder="44:00" required>
          </div>
          <div class="form-group"><label>Horas previstas por mes</label>
            <input name="horas_mes" value="${escapeHtml(data.horas_mes || '220:00')}" placeholder="220:00" required>
          </div>
        </div>
        <div class="rh-form-grid-4">
          <div class="form-group"><label>Permitir banco de horas</label>
            <select name="banco_horas">
              <option value="0" ${!Number(data.banco_horas) ? 'selected' : ''}>Nao</option>
              <option value="1" ${Number(data.banco_horas) ? 'selected' : ''}>Sim</option>
            </select>
          </div>
          <div class="form-group"><label>Limite de horas por dia</label>
            <input name="limite_dia" value="${escapeHtml(data.limite_dia || '10:00')}" placeholder="10:00">
          </div>
          <div class="form-group"><label>Intervalo minimo</label>
            <input name="intervalo_minimo" value="${escapeHtml(data.intervalo_minimo || '01:00')}" placeholder="01:00">
          </div>
          <div class="rh-flex-hint">
            <h4>Flexivel</h4>
            <p class="muted" style="margin:0">Grades flexiveis calculam saldo pelas batidas, sem bloquear por horario exato.</p>
          </div>
        </div>
        <div class="rh-form-grid">
          <div class="form-group"><label>Exigir localizacao para bater ponto</label>
            <select name="exigir_localizacao">
              <option value="0" ${!Number(data.exigir_localizacao) ? 'selected' : ''}>Nao</option>
              <option value="1" ${Number(data.exigir_localizacao) ? 'selected' : ''}>Sim</option>
            </select>
          </div>
          <div class="form-group"><label>Exigir estar perto do ponto</label>
            <select name="exigir_perto">
              <option value="0" ${!Number(data.exigir_perto) ? 'selected' : ''}>Nao</option>
              <option value="1" ${Number(data.exigir_perto) ? 'selected' : ''}>Sim</option>
            </select>
          </div>
        </div>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px">
        <button type="button" class="btn btn-outline" id="rh-grade-cancel">Cancelar</button>
        <button type="submit" class="btn btn-primary">Salvar grade</button>
      </div>
    </form>`;
  document.getElementById('rh-grade-voltar').onclick = () => renderRhGrades();
  document.getElementById('rh-grade-cancel').onclick = () => renderRhGrades();
  document.getElementById('rh-grade-form').onsubmit = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    body.banco_horas = Number(body.banco_horas);
    body.exigir_localizacao = Number(body.exigir_localizacao);
    body.exigir_perto = Number(body.exigir_perto);
    try {
      if (id) await API.rh.grades.update(id, body);
      else await API.rh.grades.create(body);
      showToast('Grade salva', 'success');
      renderRhGrades();
    } catch (err) { showToast(err.message, 'error'); }
  };
}

async function deleteRhGrade(id) {
  if (!confirm('Excluir esta grade horaria?')) return;
  try {
    await API.rh.grades.delete(id);
    showToast('Grade excluida', 'success');
    renderRhGrades();
  } catch (err) { showToast(err.message, 'error'); }
}

// ===================== GERENCIA =====================
const ORC_TABS = [
  { key: '', label: 'Todos' },
  { key: 'Aberto', label: 'Aguardando' },
  { key: 'Aprovado', label: 'Aprovados' },
  { key: 'Recusado', label: 'Recusados' },
  { key: 'Convertido', label: 'Convertidos' }
];

async function renderGerenciaAprovacaoVendas() {
  const st = pageState['gerencia-aprovacao-vendas'];
  st.status = st.status || '';
  const result = await API.gerencia.orcamentos({ search: st.search, page: st.page, limit: st.limit, status: st.status });
  const r = result.resumo || { total: 0, abertos: 0, aprovados: 0, recusados: 0, convertidos: 0, valor: 0 };
  document.getElementById('content').innerHTML = `
    ${pageHeader('Aprovação Vendas', 'Dashboard / Gerência / Aprovação Vendas')}
    <div class="stats-row stats-row-4">
      <div class="stat-card teal"><h4>Orcamentos</h4><div class="stat-value">${r.total || 0}</div></div>
      <div class="stat-card orange"><h4>Aguardando</h4><div class="stat-value">${r.abertos || 0}</div></div>
      <div class="stat-card blue"><h4>Aprovados</h4><div class="stat-value">${r.aprovados || 0}</div></div>
      <div class="stat-card green"><h4>Valor (ativos)</h4><div class="stat-value">${formatCurrency(r.valor || 0)}</div></div>
    </div>
    <div class="fin-tabs">
      ${ORC_TABS.map(t => {
        const count = t.key === '' ? r.total : t.key === 'Aberto' ? r.abertos : t.key === 'Aprovado' ? r.aprovados : t.key === 'Recusado' ? r.recusados : r.convertidos;
        return `<button class="fin-tab ${st.status === t.key ? 'active' : ''}" data-orc-tab="${t.key}">
          ${escapeHtml(t.label)} <span class="fin-tab-count">${count || 0}</span>
        </button>`;
      }).join('')}
    </div>
    <div class="toolbar">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input type="text" placeholder="Numero, cliente, observacao..." value="${escapeHtml(st.search || '')}" id="table-search">
      </div>
      <span class="toolbar-info">Total de orcamentos: ${result.total}</span>
      <div class="toolbar-spacer"></div>
    </div>
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr>
          <th>#</th><th>Status</th><th>Cliente</th><th>Vendedor</th><th>Data</th><th>Total</th><th>Acoes</th>
        </tr></thead>
        <tbody id="table-body">${renderGerenciaOrcRows(result.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindTableEvents('gerencia-aprovacao-vendas', result, loadGerenciaOrcamentos);
  document.getElementById('table-new')?.classList.add('hidden');
  document.querySelectorAll('[data-orc-tab]').forEach(btn => {
    btn.onclick = () => {
      st.status = btn.dataset.orcTab;
      st.page = 1;
      renderGerenciaAprovacaoVendas();
    };
  });
}

function renderGerenciaOrcRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="7">Nenhum orcamento encontrado</td></tr>';
  return data.map(o => `<tr>
    <td>${o.id}</td>
    <td><span class="status-badge ${statusClass(o.status)}">${escapeHtml(o.status || '-')}</span></td>
    <td>${escapeHtml(o.cliente_nome || 'Visitante')}</td>
    <td>${escapeHtml(o.usuario_nome || '-')}</td>
    <td>${formatDateTime(o.criado_em)}</td>
    <td>${formatCurrency(o.total)}</td>
    <td class="actions-cell">
      <div class="action-menu-wrap">
        <button class="btn-icon-square btn-menu" onclick="toggleProdutoMenu(event, 'orc${o.id}')" title="Acoes">
          <i class="fas fa-ellipsis-v"></i>
        </button>
        <div class="action-dropdown" id="produto-menu-orc${o.id}">
          <button type="button" onclick="verGerenciaOrcamento(${o.id})"><i class="fas fa-eye menu-edit"></i> Ver orcamento</button>
          ${o.status === 'Aberto' ? `<div class="action-sep"></div>
          <button type="button" onclick="aprovarGerenciaOrcamento(${o.id})"><i class="fas fa-check menu-in"></i> Aprovar</button>
          <button type="button" class="danger" onclick="recusarGerenciaOrcamento(${o.id})"><i class="fas fa-times"></i> Recusar</button>` : ''}
          ${o.status === 'Aprovado' ? `<div class="action-sep"></div>
          <button type="button" onclick="converterGerenciaOrcamento(${o.id})"><i class="fas fa-exchange-alt menu-in"></i> Converter em venda</button>
          <button type="button" class="danger" onclick="recusarGerenciaOrcamento(${o.id})"><i class="fas fa-times"></i> Recusar</button>` : ''}
        </div>
      </div>
    </td></tr>`).join('');
}

async function loadGerenciaOrcamentos() {
  const st = pageState['gerencia-aprovacao-vendas'];
  const result = await API.gerencia.orcamentos({ search: st.search, page: st.page, limit: st.limit, status: st.status || '' });
  document.getElementById('table-body').innerHTML = renderGerenciaOrcRows(result.data);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadGerenciaOrcamentos();
  });
  const info = document.querySelector('.toolbar-info');
  if (info) info.textContent = `Total de orcamentos: ${result.total}`;
}

async function verGerenciaOrcamento(id) {
  const o = await API.gerencia.orcamento(id);
  openModal(`Orcamento #${o.id}`, `
    <p><strong>Cliente:</strong> ${escapeHtml(o.cliente_nome || 'Visitante')}</p>
    <p><strong>Status:</strong> ${escapeHtml(o.status)} | <strong>Total:</strong> ${formatCurrency(o.total)}</p>
    <p><strong>Desconto:</strong> ${formatCurrency(o.desconto)} | <strong>Venda:</strong> ${o.venda_id || '-'}</p>
    <p><strong>Observacao:</strong> ${escapeHtml(o.observacao || '-')}</p>
    <table class="data-table" style="margin-top:12px">
      <thead><tr><th>Item</th><th>Qtd</th><th>Preco</th><th>Subtotal</th></tr></thead>
      <tbody>${(o.itens || []).map(i => `<tr>
        <td>${escapeHtml(i.descricao || i.nome || '-')}</td>
        <td>${i.quantidade}</td>
        <td>${formatCurrency(i.preco_unitario)}</td>
        <td>${formatCurrency((Number(i.quantidade) || 0) * (Number(i.preco_unitario) || 0))}</td>
      </tr>`).join('') || '<tr class="empty-row"><td colspan="4">Sem itens</td></tr>'}</tbody>
    </table>`,
    '<button class="btn btn-outline modal-close-btn">Fechar</button>');
  document.querySelector('.modal-close-btn').onclick = closeModal;
}

async function aprovarGerenciaOrcamento(id) {
  if (!confirm('Aprovar este orcamento?')) return;
  try {
    await API.gerencia.aprovarOrcamento(id);
    showToast('Orcamento aprovado', 'success');
    renderGerenciaAprovacaoVendas();
  } catch (err) { showToast(err.message, 'error'); }
}

async function recusarGerenciaOrcamento(id) {
  if (!confirm('Recusar este orcamento?')) return;
  try {
    await API.gerencia.recusarOrcamento(id);
    showToast('Orcamento recusado', 'success');
    renderGerenciaAprovacaoVendas();
  } catch (err) { showToast(err.message, 'error'); }
}

async function converterGerenciaOrcamento(id) {
  const forma = prompt('Forma de pagamento da venda (PIX, Dinheiro, Cartao Credito...)', 'PIX');
  if (!forma) return;
  try {
    const r = await API.gerencia.converterOrcamento(id, { forma_pagamento: forma });
    showToast(r.message || 'Convertido em venda', 'success');
    renderGerenciaAprovacaoVendas();
  } catch (err) { showToast(err.message, 'error'); }
}

async function renderGerenciaCompras() {
  const st = pageState['gerencia-compras'];
  st.status = st.status || 'Aguardando';
  pageState.compras = pageState.compras || { page: 1, limit: 15, search: '' };
  pageState.compras.status = st.status;
  pageState.compras.search = st.search || '';
  pageState.compras.page = st.page || 1;
  pageState.compras.limit = st.limit || 15;
  await renderCompras();
}

async function loadGerenciaComprasLista() {
  const st = pageState['gerencia-compras'];
  pageState.compras = pageState.compras || { page: 1, limit: 15, search: '' };
  pageState.compras.search = st.search;
  pageState.compras.page = st.page;
  pageState.compras.limit = st.limit;
  pageState.compras.status = st.status || pageState.compras.status;
  await loadCompras();
}

async function renderGerenciaFechamentoCaixas() {
  const st = pageState['gerencia-fechamento-caixas'];
  st.conferido = st.conferido || '';
  const [status, result] = await Promise.all([
    API.caixa.status().catch(() => ({})),
    API.gerencia.fechamentos({ search: st.search, page: st.page, limit: st.limit, conferido: st.conferido })
  ]);
  const r = result.resumo || { total: 0, pendentes: 0, conferidos: 0, saldo: 0 };
  document.getElementById('content').innerHTML = `
    ${pageHeader('Fechamento Caixas', 'Dashboard / Gerência / Fechamento Caixas')}
    <div class="stats-row stats-row-4">
      <div class="stat-card ${status.aberto ? 'green' : 'orange'}"><h4>Caixa atual</h4><div class="stat-value">${status.aberto ? 'Aberto' : 'Fechado'}</div></div>
      <div class="stat-card teal"><h4>Fechamentos</h4><div class="stat-value">${r.total || 0}</div></div>
      <div class="stat-card orange"><h4>Pendentes</h4><div class="stat-value">${r.pendentes || 0}</div></div>
      <div class="stat-card blue"><h4>Saldo acumulado</h4><div class="stat-value">${formatCurrency(r.saldo || 0)}</div></div>
    </div>
    <div class="fin-tabs">
      <button class="fin-tab ${st.conferido === '' ? 'active' : ''}" data-fech-tab="">Todos</button>
      <button class="fin-tab ${st.conferido === '0' ? 'active' : ''}" data-fech-tab="0">Pendentes <span class="fin-tab-count">${r.pendentes || 0}</span></button>
      <button class="fin-tab ${st.conferido === '1' ? 'active' : ''}" data-fech-tab="1">Conferidos <span class="fin-tab-count">${r.conferidos || 0}</span></button>
    </div>
    <div class="toolbar">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input type="text" placeholder="Operador, observacao..." value="${escapeHtml(st.search || '')}" id="table-search">
      </div>
      <span class="toolbar-info">Total de fechamentos: ${result.total}</span>
      <div class="toolbar-spacer"></div>
    </div>
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr>
          <th>#</th><th>Aberto em</th><th>Fechado em</th><th>Abertura</th><th>Vendas</th><th>Entradas</th><th>Saidas</th><th>Saldo</th><th>Status</th><th>Acoes</th>
        </tr></thead>
        <tbody id="table-body">${renderGerenciaFechRows(result.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindTableEvents('gerencia-fechamento-caixas', result, loadGerenciaFechamentos);
  document.getElementById('table-new')?.classList.add('hidden');
  document.querySelectorAll('[data-fech-tab]').forEach(btn => {
    btn.onclick = () => {
      st.conferido = btn.dataset.fechTab;
      st.page = 1;
      renderGerenciaFechamentoCaixas();
    };
  });
}

function renderGerenciaFechRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="10">Nenhum fechamento registrado. Feche o caixa em Gerenciar caixa.</td></tr>';
  return data.map(f => `<tr>
    <td>${f.id}</td>
    <td>${formatDateTime(f.aberto_em)}</td>
    <td>${formatDateTime(f.fechado_em)}</td>
    <td>${formatCurrency(f.valor_inicial)}</td>
    <td>${formatCurrency(f.total_vendas)}</td>
    <td>${formatCurrency(f.entradas)}</td>
    <td>${formatCurrency(f.saidas)}</td>
    <td>${formatCurrency(f.saldo)}</td>
    <td><span class="status-badge ${f.conferido ? 'compra-recebido' : 'compra-aguardando'}">${f.conferido ? 'Conferido' : 'Pendente'}</span></td>
    <td class="actions-cell">
      ${f.conferido ? escapeHtml(f.conferido_nome || '-') : `<button class="btn btn-primary" onclick="conferirGerenciaFechamento(${f.id})">Conferir</button>`}
    </td>
  </tr>`).join('');
}

async function loadGerenciaFechamentos() {
  const st = pageState['gerencia-fechamento-caixas'];
  const result = await API.gerencia.fechamentos({ search: st.search, page: st.page, limit: st.limit, conferido: st.conferido || '' });
  document.getElementById('table-body').innerHTML = renderGerenciaFechRows(result.data);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadGerenciaFechamentos();
  });
  const info = document.querySelector('.toolbar-info');
  if (info) info.textContent = `Total de fechamentos: ${result.total}`;
}

async function conferirGerenciaFechamento(id) {
  if (!confirm('Marcar este fechamento como conferido?')) return;
  try {
    await API.gerencia.conferirFechamento(id);
    showToast('Fechamento conferido', 'success');
    renderGerenciaFechamentoCaixas();
  } catch (err) { showToast(err.message, 'error'); }
}

async function renderGerenciaInventario() {
  const st = pageState['gerencia-inventario'];
  st.categoria = st.categoria || '';
  const [result, categorias] = await Promise.all([
    API.gerencia.inventario({ search: st.search, page: st.page, limit: st.limit, categoria: st.categoria }),
    API.categorias.all().catch(() => [])
  ]);
  const r = result.resumo || { itens: 0, valor: 0, baixo: 0, zerado: 0 };
  document.getElementById('content').innerHTML = `
    ${pageHeader('Inventário', 'Dashboard / Gerência / Inventário')}
    <div class="stats-row stats-row-4">
      <div class="stat-card teal"><h4>Itens</h4><div class="stat-value">${r.itens || 0}</div></div>
      <div class="stat-card green"><h4>Valor (custo)</h4><div class="stat-value">${formatCurrency(r.valor || 0)}</div></div>
      <div class="stat-card orange"><h4>Estoque baixo</h4><div class="stat-value">${r.baixo || 0}</div></div>
      <div class="stat-card red"><h4>Sem estoque</h4><div class="stat-value">${r.zerado || 0}</div></div>
    </div>
    <p class="muted">Informe a quantidade contada e salve. O saldo do produto e substituido (mesmo efeito do inventario na tela Estoque).</p>
    <div class="toolbar">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input type="text" placeholder="Nome, codigo, local..." value="${escapeHtml(st.search || '')}" id="table-search">
      </div>
      <select id="ger-inv-categoria" class="toolbar-select">
        <option value="">Todas as categorias</option>
        ${categorias.map(c => `<option value="${escapeHtml(c.nome)}" ${st.categoria === c.nome ? 'selected' : ''}>${escapeHtml(c.nome)}</option>`).join('')}
      </select>
      <span class="toolbar-info">Total de itens: ${result.total}</span>
      <div class="toolbar-spacer"></div>
      <button class="btn btn-primary" id="ger-inv-salvar"><i class="fas fa-save"></i> Salvar contagem</button>
    </div>
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr>
          <th>#</th><th>Item</th><th>Codigo</th><th>Local</th><th>Saldo</th><th>Minimo</th><th>Contado</th>
        </tr></thead>
        <tbody id="table-body">${renderGerenciaInvRows(result.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindTableEvents('gerencia-inventario', result, loadGerenciaInventario);
  document.getElementById('table-new')?.classList.add('hidden');
  document.getElementById('ger-inv-categoria').onchange = () => {
    st.categoria = document.getElementById('ger-inv-categoria').value;
    st.page = 1;
    renderGerenciaInventario();
  };
  document.getElementById('ger-inv-salvar').onclick = salvarGerenciaInventario;
}

function renderGerenciaInvRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="7">Nenhum item para inventariar</td></tr>';
  return data.map(p => `<tr data-inv-id="${p.id}">
    <td>${p.id}</td>
    <td>${escapeHtml(p.nome)}</td>
    <td>${escapeHtml(p.codigo || '-')}</td>
    <td>${escapeHtml(p.localizacao || '-')}</td>
    <td>${p.estoque_origem_id ? (p.estoque_origem_qtd || 0) : (p.estoque || 0)}</td>
    <td>${p.estoque_minimo || 0}</td>
    <td><input type="number" min="0" step="0.0001" class="ger-inv-contado" data-id="${p.id}" value="${p.estoque_origem_id ? (p.estoque_origem_qtd || 0) : (p.estoque || 0)}"></td>
  </tr>`).join('');
}

async function loadGerenciaInventario() {
  const st = pageState['gerencia-inventario'];
  const result = await API.gerencia.inventario({ search: st.search, page: st.page, limit: st.limit, categoria: st.categoria || '' });
  document.getElementById('table-body').innerHTML = renderGerenciaInvRows(result.data);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadGerenciaInventario();
  });
  const info = document.querySelector('.toolbar-info');
  if (info) info.textContent = `Total de itens: ${result.total}`;
}

async function salvarGerenciaInventario() {
  const inputs = [...document.querySelectorAll('.ger-inv-contado')];
  const itens = inputs.map(el => ({ produto_id: Number(el.dataset.id), contado: parseFloat(el.value) }));
  if (!itens.length) { showToast('Nenhum item na pagina', 'error'); return; }
  if (!confirm('Substituir o estoque pela quantidade contada desta pagina?')) return;
  try {
    const r = await API.gerencia.salvarInventario({ itens, observacao: 'Inventario gerencia' });
    showToast(r.message || 'Inventario salvo', 'success');
    renderGerenciaInventario();
  } catch (err) { showToast(err.message, 'error'); }
}

async function renderGerenciaConsultaEstoque() {
  const st = pageState['gerencia-consulta-estoque'];
  st.categoria = st.categoria || '';
  st.situacao = st.situacao || '';
  st.tipo = st.tipo || '';
  const [result, categorias] = await Promise.all([
    API.gerencia.estoque({ search: st.search, page: st.page, limit: st.limit, categoria: st.categoria, situacao: st.situacao, tipo: st.tipo }),
    API.categorias.all().catch(() => [])
  ]);
  const r = result.resumo || { itens: 0, valor: 0, baixo: 0, zerado: 0 };
  document.getElementById('content').innerHTML = `
    ${pageHeader('Consulta Estoque', 'Dashboard / Gerência / Consulta Estoque')}
    <div class="stats-row stats-row-4">
      <div class="stat-card teal"><h4>Itens</h4><div class="stat-value">${r.itens || 0}</div></div>
      <div class="stat-card green"><h4>Valor (custo)</h4><div class="stat-value">${formatCurrency(r.valor || 0)}</div></div>
      <div class="stat-card orange"><h4>Estoque baixo</h4><div class="stat-value">${r.baixo || 0}</div></div>
      <div class="stat-card red"><h4>Sem estoque</h4><div class="stat-value">${r.zerado || 0}</div></div>
    </div>
    <div class="toolbar">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input type="text" placeholder="Nome, codigo, marca, local..." value="${escapeHtml(st.search || '')}" id="table-search">
      </div>
      <select id="ger-est-categoria" class="toolbar-select">
        <option value="">Todas as categorias</option>
        ${categorias.map(c => `<option value="${escapeHtml(c.nome)}" ${st.categoria === c.nome ? 'selected' : ''}>${escapeHtml(c.nome)}</option>`).join('')}
      </select>
      <select id="ger-est-situacao" class="toolbar-select">
        <option value="">Todas as situacoes</option>
        <option value="ok" ${st.situacao === 'ok' ? 'selected' : ''}>Em estoque</option>
        <option value="baixo" ${st.situacao === 'baixo' ? 'selected' : ''}>Estoque baixo</option>
        <option value="zerado" ${st.situacao === 'zerado' ? 'selected' : ''}>Sem estoque</option>
      </select>
      <select id="ger-est-tipo" class="toolbar-select">
        <option value="">Todos os tipos</option>
        <option value="produto" ${st.tipo === 'produto' ? 'selected' : ''}>Produto</option>
        <option value="pesavel" ${st.tipo === 'pesavel' ? 'selected' : ''}>Pesavel</option>
        <option value="kit" ${st.tipo === 'kit' ? 'selected' : ''}>Kit</option>
        <option value="servico" ${st.tipo === 'servico' ? 'selected' : ''}>Servico</option>
      </select>
      <span class="toolbar-info">Total de itens: ${result.total}</span>
    </div>
    <div class="table-wrapper">
      <table class="data-table estoque-table">
        <thead><tr>
          <th>#</th><th>Item</th><th>Codigo</th><th>Categoria</th><th>Local</th><th>Saldo</th><th>Minimo</th><th>Custo</th><th>Valor</th><th>Situacao</th>
        </tr></thead>
        <tbody id="table-body">${renderGerenciaEstoqueRows(result.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindTableEvents('gerencia-consulta-estoque', result, loadGerenciaEstoque);
  document.getElementById('table-new')?.classList.add('hidden');
  document.getElementById('ger-est-categoria').onchange = () => { st.categoria = document.getElementById('ger-est-categoria').value; st.page = 1; loadGerenciaEstoque(); };
  document.getElementById('ger-est-situacao').onchange = () => { st.situacao = document.getElementById('ger-est-situacao').value; st.page = 1; loadGerenciaEstoque(); };
  document.getElementById('ger-est-tipo').onchange = () => { st.tipo = document.getElementById('ger-est-tipo').value; st.page = 1; loadGerenciaEstoque(); };
}

function renderGerenciaEstoqueRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="10">Nenhum item encontrado</td></tr>';
  return data.map(p => `<tr>
    <td>${p.id}</td>
    <td>${escapeHtml(p.nome)}${typeof produtoTipoTag === 'function' ? produtoTipoTag(p) : ''}</td>
    <td>${escapeHtml(p.codigo || '-')}</td>
    <td>${escapeHtml(p.categoria || '-')}</td>
    <td>${escapeHtml(p.localizacao || '-')}</td>
    <td>${typeof formatEstoqueLista === 'function' ? formatEstoqueLista(p) : (p.estoque || 0)}</td>
    <td>${p.estoque_minimo || 0}</td>
    <td>${formatCurrency(p.preco_custo)}</td>
    <td>${formatCurrency(p.valor_estoque || 0)}</td>
    <td>${typeof estoqueSituacaoBadge === 'function' ? estoqueSituacaoBadge(p) : escapeHtml(p.situacao_label || p.situacao || '-')}</td>
  </tr>`).join('');
}

async function loadGerenciaEstoque() {
  const st = pageState['gerencia-consulta-estoque'];
  const result = await API.gerencia.estoque({
    search: st.search, page: st.page, limit: st.limit,
    categoria: st.categoria || '', situacao: st.situacao || '', tipo: st.tipo || ''
  });
  document.getElementById('table-body').innerHTML = renderGerenciaEstoqueRows(result.data);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadGerenciaEstoque();
  });
  const info = document.querySelector('.toolbar-info');
  if (info) info.textContent = `Total de itens: ${result.total}`;
}

async function renderEcommerce() {
  const st = pageState.ecommerce;
  st.tab = st.tab || 'config';
  const [cfg, tokens, pedidos, log] = await Promise.all([
    API.ecommerce.config(),
    API.ecommerce.tokens(),
    API.ecommerce.pedidos({ search: st.search, page: st.page, limit: st.limit }),
    API.ecommerce.log({ page: 1, limit: 15 })
  ]);
  const tabs = [
    ['config', 'Conexao'],
    ['pedidos', 'Pedidos'],
    ['log', 'Webhooks']
  ];
  document.getElementById('content').innerHTML = `
    ${pageHeader('Loja online / API', 'Dashboard / Loja online')}
    <div class="fin-tabs">
      ${tabs.map(([k, l]) => `<button class="fin-tab ${st.tab === k ? 'active' : ''}" data-ecom-tab="${k}">${l}</button>`).join('')}
    </div>
    <div id="ecom-tab-body"></div>`;
  document.querySelectorAll('[data-ecom-tab]').forEach(btn => {
    btn.onclick = () => { st.tab = btn.dataset.ecomTab; renderEcommerce(); };
  });
  const body = document.getElementById('ecom-tab-body');
  if (st.tab === 'pedidos') {
    body.innerHTML = `
      ${renderTableToolbar(st.search, `Total de pedidos: ${pedidos.total}`, '')}
      <div class="table-wrapper">
        <table class="data-table">
          <thead><tr><th>#</th><th>Plataforma</th><th>Pedido loja</th><th>Cliente</th><th>Venda</th><th>Total</th><th>Status</th><th>Quando</th></tr></thead>
          <tbody id="table-body">${renderEcommercePedidosRows(pedidos.data)}</tbody>
        </table>
        <div id="table-pagination"></div>
      </div>`;
    document.getElementById('table-new')?.classList.add('hidden');
    bindTableEvents('ecommerce', pedidos, loadEcommercePedidos);
    return;
  }
  if (st.tab === 'log') {
    body.innerHTML = `
      <div class="table-wrapper">
        <table class="data-table">
          <thead><tr><th>#</th><th>Plataforma</th><th>Evento</th><th>Ok</th><th>Erro</th><th>Quando</th></tr></thead>
          <tbody>${(log.data || []).map(l => `<tr>
            <td>${l.id}</td><td>${escapeHtml(l.plataforma || '-')}</td>
            <td>${escapeHtml(l.evento || '-')}</td>
            <td>${l.ok ? 'Sim' : 'Nao'}</td>
            <td>${escapeHtml(l.erro || '-')}</td>
            <td>${formatDateTime(l.criado_em)}</td>
          </tr>`).join('') || '<tr class="empty-row"><td colspan="6">Nenhum webhook ainda</td></tr>'}</tbody>
        </table>
      </div>`;
    return;
  }
  body.innerHTML = `
    <div class="rh-form-card">
      <h3>Sincronizacao</h3>
      <p class="muted">Pedidos pagos da loja virtual entram no ERP, cadastram o cliente e baixam o estoque. SKU da loja = codigo de barras do produto (ou sku_ecommerce).</p>
      <form id="ecom-cfg-form">
        <div class="form-group"><label>Baixa automatica de estoque</label>
          <select name="auto_baixa">
            <option value="1" ${cfg.auto_baixa ? 'selected' : ''}>Sim</option>
            <option value="0" ${!cfg.auto_baixa ? 'selected' : ''}>Nao</option>
          </select>
        </div>
        <div class="rh-form-grid">
          <div class="form-group"><label>Segredo WooCommerce</label>
            <input name="woo_secret" placeholder="${escapeHtml(cfg.woo_secret || 'Webhook secret')}">
            <div class="ecom-url">${escapeHtml(cfg.urls.woocommerce)}</div>
          </div>
          <div class="form-group"><label>Segredo Shopify</label>
            <input name="shopify_secret" placeholder="${escapeHtml(cfg.shopify_secret || 'HMAC secret')}">
            <div class="ecom-url">${escapeHtml(cfg.urls.shopify)}</div>
          </div>
          <div class="form-group"><label>Token Nuvemshop</label>
            <input name="nuvemshop_token" placeholder="${escapeHtml(cfg.nuvemshop_token || 'App token')}">
            <div class="ecom-url">${escapeHtml(cfg.urls.nuvemshop)}</div>
          </div>
          <div class="form-group"><label>AppToken VTEX</label>
            <input name="vtex_token" placeholder="${escapeHtml(cfg.vtex_token || 'AppToken')}">
            <div class="ecom-url">${escapeHtml(cfg.urls.vtex)}</div>
          </div>
          <div class="form-group"><label>Token Mercado Livre</label>
            <input name="ml_token" placeholder="${escapeHtml(cfg.ml_token || 'Access token')}">
            <div class="ecom-url">${escapeHtml((cfg.urls && cfg.urls.mercadolivre) || '')}</div>
          </div>
        </div>
        <div class="form-group"><label>Token API generica (Bearer)</label>
          <input name="api_secret" placeholder="${escapeHtml(cfg.api_secret || 'erp_live_... ou segredo')}">
          <div class="ecom-url">${escapeHtml(cfg.urls.generico)}</div>
        </div>
        <button type="submit" class="btn btn-primary">Salvar conexao</button>
      </form>
    </div>
    <div class="rh-form-card">
      <div class="rh-page-head">
        <div><h3 style="margin:0">Tokens da API</h3><p>Use Bearer no header Authorization. O valor so aparece na criacao.</p></div>
        <button class="btn btn-primary" id="ecom-new-token">Novo token</button>
      </div>
      <div id="ecom-token-once"></div>
      <table class="data-table">
        <thead><tr><th>Nome</th><th>Plataforma</th><th>Prefixo</th><th>Status</th><th></th></tr></thead>
        <tbody>${(tokens.data || []).map(t => `<tr>
          <td>${escapeHtml(t.nome)}</td>
          <td>${escapeHtml(t.plataforma)}</td>
          <td>${escapeHtml(t.prefixo || '-')}</td>
          <td><span class="status-badge ${t.ativo ? 'ativo' : 'inativo'}">${t.ativo ? 'Ativo' : 'Inativo'}</span></td>
          <td class="actions-cell">${t.ativo ? `<button class="btn-icon delete" onclick="desativarEcomToken(${t.id})"><i class="fas fa-ban"></i></button>` : ''}</td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="5">Nenhum token</td></tr>'}</tbody>
      </table>
    </div>`;
  document.getElementById('ecom-cfg-form').onsubmit = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    body.auto_baixa = body.auto_baixa === '1';
    try {
      await API.ecommerce.saveConfig(body);
      showToast('Conexao salva', 'success');
      renderEcommerce();
    } catch (err) { showToast(err.message, 'error'); }
  };
  document.getElementById('ecom-new-token').onclick = async () => {
    const nome = prompt('Nome do token (ex.: WooCommerce producao)');
    if (!nome) return;
    try {
      const r = await API.ecommerce.criarToken({ nome, plataforma: 'generico' });
      document.getElementById('ecom-token-once').innerHTML =
        `<div class="ecom-token-once"><strong>Copie agora:</strong> ${escapeHtml(r.token)}</div>`;
      showToast(r.message, 'success');
    } catch (err) { showToast(err.message, 'error'); }
  };
}

function renderEcommercePedidosRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="8">Nenhum pedido da loja</td></tr>';
  return data.map(p => `<tr>
    <td>${p.id}</td>
    <td>${escapeHtml(p.plataforma)}</td>
    <td>${escapeHtml(p.external_id)}</td>
    <td>${escapeHtml(p.cliente_nome || '-')}</td>
    <td>${p.venda_id || '-'}</td>
    <td>${formatCurrency(p.total || p.venda_total)}</td>
    <td><span class="status-badge ecom-${escapeHtml(p.status || 'pago')}">${escapeHtml(p.status || '-')}</span></td>
    <td>${formatDateTime(p.criado_em)}</td>
  </tr>`).join('');
}

async function loadEcommercePedidos() {
  const st = pageState.ecommerce;
  const result = await API.ecommerce.pedidos({ search: st.search, page: st.page, limit: st.limit });
  document.getElementById('table-body').innerHTML = renderEcommercePedidosRows(result.data);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadEcommercePedidos();
  });
  const info = document.querySelector('.toolbar-info');
  if (info) info.textContent = `Total de pedidos: ${result.total}`;
}

async function desativarEcomToken(id) {
  if (!confirm('Desativar este token?')) return;
  try {
    await API.ecommerce.deleteToken(id);
    showToast('Token desativado', 'success');
    renderEcommerce();
  } catch (err) { showToast(err.message, 'error'); }
}

// ===================== USUÁRIOS =====================
async function renderUsuarios() {
  const st = pageState.usuarios;
  const result = await API.usuarios.list({ search: st.search, page: st.page, limit: st.limit });
  document.getElementById('content').innerHTML = `
    ${pageHeader('Usuários', 'Dashboard / Usuários')}
    ${renderTableToolbar(st.search, `Total de usuários: ${result.total}`, 'Novo Usuário')}
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr><th>#</th><th>Nome</th><th>Email</th><th>Cargo</th><th>Status</th><th>Criado em</th><th>Acoes</th></tr></thead>
        <tbody id="table-body">${renderUsuariosRows(result.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindTableEvents('usuarios', result, loadUsuarios);
  document.getElementById('table-new').onclick = () => showUsuarioForm();
}

function renderUsuariosRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="7">Nenhum registro encontrado</td></tr>';
  return data.map(u => `<tr>
    <td>${u.id}</td><td>${escapeHtml(u.nome)}</td><td>${escapeHtml(u.email)}</td>
    <td><span class="status-badge aberta">${escapeHtml(u.cargo || '-')}</span></td>
    <td><span class="status-badge ${u.ativo ? 'ativo' : 'inativo'}">${u.ativo ? 'Ativo' : 'Inativo'}</span></td>
    <td>${formatDateTime(u.criado_em)}</td>
    <td class="actions-cell">
      <button class="btn-icon edit" onclick="showUsuarioForm(${u.id})"><i class="fas fa-edit"></i></button>
      <button class="btn-icon delete" onclick="deleteUsuario(${u.id})"><i class="fas fa-trash"></i></button>
    </td></tr>`).join('');
}

async function loadUsuarios() {
  const st = pageState.usuarios;
  const result = await API.usuarios.list({ search: st.search, page: st.page, limit: st.limit });
  document.getElementById('table-body').innerHTML = renderUsuariosRows(result.data);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadUsuarios();
  });
  document.querySelector('.toolbar-info').textContent = `Total de usuários: ${result.total}`;
}

async function showUsuarioForm(id) {
  let data = {};
  if (id) data = await API.usuarios.get(id);
  const perfis = await API.perfis.list();
  const niveis = (perfis.data || []).map(p => p.nome);
  if (!niveis.length) niveis.push('Administrador', 'Gerente', 'Vendedor', 'Caixa');
  const cargoAtual = data.cargo || 'Vendedor';
  openModal(id ? 'Editar usuario' : 'Novo usuario', `
    <form id="entity-form">
      <div class="form-row">
        <div class="form-group"><label>Usuario *</label>
          <input name="nome" value="${escapeHtml(data.nome || '')}" required></div>
        <div class="form-group"><label>Celular</label>
          <input name="celular" value="${escapeHtml(data.celular || '')}" placeholder="Inserir o celular"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>E-mail *</label>
          <input name="email" type="email" value="${escapeHtml(data.email || '')}" required></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Nivel de acesso *</label>
          <select name="cargo" id="usuario-cargo">
            ${niveis.map(c => `<option ${cargoAtual === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
          </select></div>
      </div>
      <div class="form-row">
        ${id ? `<div class="form-group"><label>Status</label>
          <select name="ativo"><option value="1" ${data.ativo ? 'selected' : ''}>Ativo</option><option value="0" ${!data.ativo ? 'selected' : ''}>Inativo</option></select></div>` : '<div></div>'}
      </div>
      <div class="form-row">
        <div class="form-group"><label>${id ? 'Inserir senha' : 'Senha *'}</label>
          <input name="senha" type="password" minlength="10" maxlength="200" autocomplete="new-password" placeholder="Mínimo de 10 caracteres" ${id ? '' : 'required'}></div>
        <div class="form-group"><label>Repetir senha</label>
          <input id="usuario-senha2" type="password" minlength="10" maxlength="200" autocomplete="new-password" placeholder="Repita a senha" ${id ? '' : 'required'}></div>
      </div>
      ${id ? '<label class="check-label"><input type="checkbox" id="usuario-reset"> Resetar senha?</label>' : ''}
    </form>`,
    `${id ? '<button class="btn btn-purple" id="usuario-perfil">Perfil de acesso</button>' : ''}
     <button class="btn btn-outline modal-close-btn">Cancelar</button>
     <button class="btn btn-primary" id="entity-save">${id ? 'Salvar alteracoes' : 'Salvar'}</button>`);
  bindEntitySave(id, 'usuarios', renderUsuarios, (body) => {
    if (body.ativo !== undefined) body.ativo = +body.ativo;
    const senha2 = document.getElementById('usuario-senha2')?.value || '';
    if (body.senha && body.senha !== senha2) throw new Error('As senhas nao conferem');
    if (id && !document.getElementById('usuario-reset')?.checked) delete body.senha;
    if (id && document.getElementById('usuario-reset')?.checked && !body.senha) {
      throw new Error('Informe a nova senha para resetar');
    }
  });
  const perfilBtn = document.getElementById('usuario-perfil');
  if (perfilBtn) {
    perfilBtn.onclick = () => showPerfilAcesso(document.getElementById('usuario-cargo').value);
  }
}

async function showPerfilAcesso(nomeCargo) {
  const lista = await API.perfis.list();
  const perfil = (lista.data || []).find(p => p.nome === nomeCargo);
  if (!perfil) { showToast('Perfil nao encontrado', 'error'); return; }
  const opcoes = lista.opcoes || [];
  const marcadas = new Set(perfil.permissoes || []);
  openModal('Editar perfil de acesso', `
    <form id="perfil-form">
      <div class="form-group"><label>Nome do perfil</label>
        <input name="nome" value="${escapeHtml(perfil.nome)}" required></div>
      <div class="form-group"><label>Descricao</label>
        <input name="descricao" value="${escapeHtml(perfil.descricao || '')}"></div>
      <div class="perm-box">
        <h4>Permissoes do perfil</h4>
        ${opcoes.map(o => `
          <label class="check-label">
            <input type="checkbox" name="perm" value="${o.key}" ${marcadas.has(o.key) ? 'checked' : ''}>
            ${escapeHtml(o.label)} (${o.key})
          </label>`).join('')}
      </div>
    </form>`,
    '<button class="btn btn-outline modal-close-btn">Cancelar</button><button class="btn btn-primary" id="perfil-save">Salvar perfil</button>');
  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.getElementById('perfil-save').onclick = async () => {
    const form = document.getElementById('perfil-form');
    if (!form.reportValidity()) return;
    const fd = new FormData(form);
    const body = {
      nome: fd.get('nome'),
      descricao: fd.get('descricao') || '',
      permissoes: [...form.querySelectorAll('input[name="perm"]:checked')].map(i => i.value)
    };
    try {
      await API.perfis.update(perfil.id, body);
      if (currentUser?.cargo === perfil.nome || currentUser?.cargo === body.nome) {
        currentUser.cargo = body.nome;
        currentUser.permissoes = body.permissoes;
        localStorage.setItem('erp_user', JSON.stringify(currentUser));
        applyMenuPermissions();
      }
      closeModal();
      showToast('Perfil atualizado', 'success');
      renderUsuarios();
    } catch (err) { showToast(err.message, 'error'); }
  };
}

async function deleteUsuario(id) {
  if (!confirm('Deseja desativar este usuário?')) return;
  try {
    await API.usuarios.delete(id);
    showToast('Usuário desativado', 'success'); renderUsuarios();
  } catch (err) { showToast(err.message, 'error'); }
}

// ===================== VENDAS (POS) =====================
let posProdutos = [];
let erpConfig = {};
let posTabs = [];
let posTabIndex = 0;
let posSearchField = 'produto';
let posOsResultados = [];
let posBuscaTimer = null;

const POS_BUSCA = [
  { value: 'produto', label: 'Produto', hint: 'Nome, codigo de barras, SKU ou ID' },
  { value: 'categoria', label: 'Categoria', hint: 'Lista produtos da categoria digitada' },
  { value: 'os', label: 'Ordem de serviço', hint: 'Cliente, placa, IMEI, modelo, problema ou numero da OS' }
];

function posTabAtual() { return posTabs[posTabIndex]; }

function posSubtotal(tab = posTabAtual()) {
  return (tab?.itens || []).reduce((s, i) => s + i.quantidade * i.preco_unitario, 0);
}

function posDesconto(tab = posTabAtual()) { return Number(tab?.desconto) || 0; }

function posIsFiado(forma) {
  const f = String(forma || '').toLowerCase();
  return f.includes('fiado') || f.includes('credi');
}

function posTaxaPct(forma) {
  if (forma === 'Cartão Crédito' || forma === 'Cartão') return parseFloat(erpConfig.taxa_credito || 0) || 0;
  if (forma === 'Cartão Débito') return parseFloat(erpConfig.taxa_debito || 0) || 0;
  if (String(forma || '').toUpperCase() === 'PIX') return parseFloat(erpConfig.taxa_pix || 0) || 0;
  return 0;
}

function posTotalComTaxa(tab, forma) {
  const subtotal = posSubtotal(tab);
  const desconto = posDesconto(tab);
  const bruto = Math.round(Math.max(0, subtotal - desconto) * 100) / 100;
  const taxa = posIsFiado(forma) ? 0 : Math.round(bruto * (posTaxaPct(forma) / 100) * 100) / 100;
  return { subtotal, desconto, taxa, total: bruto, liquido: Math.round(Math.max(0, bruto - taxa) * 100) / 100 };
}

function posLucro(tab = posTabAtual()) {
  return (tab?.itens || []).reduce((s, i) => {
    const preco = Number(i.preco_unitario) || 0;
    const custo = Number(i.preco_custo) || 0;
    return s + i.quantidade * (preco - custo);
  }, 0);
}

function salvarPosTabs() {
  try { sessionStorage.setItem('erp_pos_tabs', JSON.stringify({ tabs: posTabs, index: posTabIndex })); } catch {}
}

function novaPosTab(cliente) {
  posTabs.push({
    id: Date.now() + Math.random(),
    cliente_id: cliente?.id || null,
    cliente_nome: cliente?.nome || 'Visitante',
    itens: [],
    desconto: 0
  });
  posTabIndex = posTabs.length - 1;
  salvarPosTabs();
  return posTabAtual();
}

function posNovaAba() { novaPosTab(); updatePosUI(); }

function posIrAba(dir) {
  if (posTabs.length < 2) return;
  posTabIndex = (posTabIndex + dir + posTabs.length) % posTabs.length;
  salvarPosTabs();
  updatePosUI();
}

function posFecharAba() {
  if (posTabs.length <= 1) { showToast('Não é possível fechar a única aba', 'error'); return; }
  posTabs.splice(posTabIndex, 1);
  if (posTabIndex >= posTabs.length) posTabIndex = posTabs.length - 1;
  salvarPosTabs();
  updatePosUI();
  showToast('Aba fechada', 'success');
}

async function renderVendas() {
  const [produtos, caixaStatus, cfg] = await Promise.all([
    API.produtos.all(), API.caixa.status(), API.config.get()
  ]);
  posProdutos = produtos;
  erpConfig = cfg || {};

  if (!caixaStatus.aberto) {
    document.getElementById('content').innerHTML = `
      ${pageHeader('Realizar vendas', 'Dashboard / Realizar vendas')}
      <div class="card caixa-status fechado">
        <div class="status-icon"><i class="fas fa-lock"></i></div>
        <h3>Caixa Fechado</h3>
        <p>Abra o caixa antes de realizar vendas.</p>
        <button class="btn btn-primary" onclick="navigate('caixa')">Ir para Caixa</button>
      </div>`;
    return;
  }

  const salvo = (() => {
    try { return JSON.parse(sessionStorage.getItem('erp_pos_tabs') || 'null'); } catch { return null; }
  })();
  if (salvo?.tabs?.length && Array.isArray(salvo.tabs)) {
    posTabs = salvo.tabs;
    posTabIndex = Math.min(Math.max(0, salvo.index || 0), posTabs.length - 1);
  } else {
    posTabs = [];
    posTabIndex = 0;
    novaPosTab();
  }

  document.getElementById('content').innerHTML = `
    <div class="pos-topbar">
      <div class="pos-topbar-left">
        <button class="pos-round" id="pos-aba-prev" title="Aba anterior"><i class="fas fa-chevron-left"></i></button>
        <button class="pos-client" id="pos-cliente-btn">
          <i class="fas fa-shopping-cart"></i>
          <span id="pos-cliente-nome">Visitante</span>
        </button>
      </div>
      <div class="pos-topbar-right">
        <button class="pos-round" id="pos-aba-next" title="Próxima aba"><i class="fas fa-chevron-right"></i></button>
        <button class="pos-round pos-round-add" id="pos-aba-nova" title="Nova aba (Ctrl+T)"><i class="fas fa-plus"></i></button>
        <span class="pos-tab-indicator" id="pos-tab-indicator">1/1</span>
      </div>
    </div>
    <div class="pos-search-row">
      <div class="pos-search">
        <button type="button" class="pos-search-toggle" id="pos-search-toggle" title="Buscar em">
          <i class="fas fa-search"></i>
          <i class="fas fa-chevron-down"></i>
        </button>
        <div class="pos-search-menu hidden" id="pos-search-menu">
          <div class="pos-search-menu-title">BUSCAR EM</div>
          ${POS_BUSCA.map(c => `
            <button type="button" class="pos-search-option${c.value === posSearchField ? ' active' : ''}" data-field="${c.value}">
              <strong>${c.label}</strong>
              <span>${c.hint}</span>
            </button>`).join('')}
        </div>
        <input type="text" id="pos-search" placeholder="${posBuscaPlaceholder()}" autocomplete="off">
        <div class="pos-results hidden" id="pos-results"></div>
      </div>
      <div class="pos-search-actions">
        <button class="btn btn-primary" id="pos-pdf"><i class="fas fa-download"></i> PDF</button>
        <button class="btn btn-teal" id="pos-orcamento"><i class="fas fa-shopping-cart"></i> Orçamento</button>
      </div>
    </div>
    <div class="pos-layout">
      <div class="pos-main">
        <table class="data-table pos-table">
          <thead><tr>
            <th>#</th><th>Produto</th><th>Código de barras</th><th>Itens</th><th>Preço</th><th>Total</th>
          </tr></thead>
          <tbody id="pos-tbody"></tbody>
        </table>
      </div>
      <div class="pos-side">
        <div class="pos-side-head">
          <div class="pos-side-stat"><span>Itens</span><strong id="pos-itens">0</strong></div>
          <div class="pos-side-stat pos-side-total"><span>Total</span><strong id="pos-total">${formatCurrency(0)}</strong></div>
        </div>
        <div class="pos-side-margin">
          <span>Margem estimada</span>
          <strong id="pos-margem">${formatCurrency(0)}</strong>
        </div>
        <div id="pos-inadimplencia-banner" class="pos-inadimplencia hidden"></div>
        <div class="pos-side-btns">
          <button class="pos-action pos-f7" id="pos-f7"><span>F7 - Finalizar venda</span></button>
          <button class="pos-action pos-f8" id="pos-f8"><span>F8 - Produto / serviço</span></button>
          <button class="pos-action pos-f6" id="pos-f6"><span>F6 - Histórico pedido</span></button>
          <button class="pos-action pos-f3" id="pos-f3"><span>F3 - Cancelar venda</span></button>
        </div>
        <div class="pos-shortcuts">
          <h4>ATALHOS</h4>
          <p>F7 = Finalizar venda</p>
          <p>F8 = Produto / serviço</p>
          <p>F3 = Cancelar venda</p>
          <p>Ctrl+T = Adicionar nova aba</p>
          <p>Ctrl+W = Exclusão de aba</p>
          <p>&larr; &rarr; = Alternar abas</p>
        </div>
      </div>
    </div>`;

  updatePosUI();

  const searchEl = document.getElementById('pos-search');
  const menuEl = document.getElementById('pos-search-menu');
  const toggleEl = document.getElementById('pos-search-toggle');
  toggleEl.onclick = (e) => {
    e.stopPropagation();
    const vaiAbrir = menuEl.classList.contains('hidden');
    if (vaiAbrir) esconderPosResultados();
    menuEl.classList.toggle('hidden');
  };
  menuEl.onclick = (e) => e.stopPropagation();
  menuEl.querySelectorAll('.pos-search-option').forEach(btn => {
    btn.onclick = () => {
      posSearchField = btn.dataset.field;
      menuEl.querySelectorAll('.pos-search-option').forEach(b => b.classList.toggle('active', b.dataset.field === posSearchField));
      menuEl.classList.add('hidden');
      searchEl.placeholder = posBuscaPlaceholder();
      searchEl.value = '';
      searchEl.focus();
      if (posSearchField === 'os') mostrarPosResultados('');
      else esconderPosResultados();
    };
  });
  searchEl.onclick = (e) => e.stopPropagation();
  document.querySelector('.pos-search').onclick = (e) => e.stopPropagation();
  searchEl.onfocus = () => {
    if (posSearchField === 'os') mostrarPosResultados(searchEl.value);
  };
  searchEl.oninput = (e) => {
    clearTimeout(posBuscaTimer);
    const q = e.target.value;
    posBuscaTimer = setTimeout(() => mostrarPosResultados(q), posSearchField === 'os' ? 180 : 0);
  };
  searchEl.onkeydown = async (e) => {
    if (e.key === 'Escape') { fecharPosBusca(); return; }
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const q = e.target.value.trim();
    if (!q) return;
    if (posSearchField === 'os') {
      await mostrarPosResultados(q);
      if (posOsResultados.length === 1) {
        await posAdicionarOS(posOsResultados[0]);
        searchEl.value = '';
        esconderPosResultados();
      } else if (!posOsResultados.length) {
        showToast('Ordem de serviço não encontrada', 'error');
      }
      return;
    }
    if (posSearchField === 'produto') {
      try {
        const p = await API.produtos.byCodigo(q);
        posAdicionarItem(p);
        searchEl.value = '';
        esconderPosResultados();
        return;
      } catch {}
    }
    const achados = posFiltrarProdutos(q);
    if (achados.length) {
      posAdicionarItem(achados[0]);
      searchEl.value = '';
      esconderPosResultados();
    } else {
      showToast(posSearchField === 'categoria' ? 'Nenhum produto nesta categoria' : 'Produto não encontrado', 'error');
    }
  };

  document.getElementById('pos-aba-prev').onclick = () => posIrAba(-1);
  document.getElementById('pos-aba-next').onclick = () => posIrAba(1);
  document.getElementById('pos-aba-nova').onclick = posNovaAba;
  document.getElementById('pos-cliente-btn').onclick = posSelecionarCliente;
  document.getElementById('pos-pdf').onclick = () => posImprimirPedido('Pedido');
  document.getElementById('pos-orcamento').onclick = posGerarOrcamento;
  document.getElementById('pos-f7').onclick = posFinalizarVenda;
  document.getElementById('pos-f8').onclick = posProdutoServico;
  document.getElementById('pos-f6').onclick = posHistoricoPedido;
  document.getElementById('pos-f3').onclick = posCancelarVenda;
}

function posBuscaPlaceholder() {
  if (posSearchField === 'categoria') return 'Buscar categoria';
  if (posSearchField === 'os') return 'Buscar ordem de serviço';
  return 'Buscar produto';
}

const produtosBuscaLocal = {
  normalizar(valor) {
    return String(valor || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  },
  anoDentroDeFaixa(termo, valor) {
    if (!/^(19|20)\d{2}$/.test(termo)) return false;
    const ano = Number(termo);
    const faixas = valor.matchAll(/\b((?:19|20)\d{2})\s*[-–]\s*((?:19|20)\d{2})\b/g);
    for (const faixa of faixas) {
      const inicio = Number(faixa[1]);
      const fim = Number(faixa[2]);
      if (ano >= Math.min(inicio, fim) && ano <= Math.max(inicio, fim)) return true;
    }
    return false;
  }
};

function posFiltrarProdutos(term, campo) {
  const termos = produtosBuscaLocal.normalizar(term).trim().split(/\s+/).filter(Boolean);
  if (!termos.length) return [];
  const field = campo || posSearchField;
  return (posProdutos || []).filter(p => {
    const campos = field === 'categoria'
      ? [p.categoria]
      : [p.nome, p.marca, p.aplicacao, p.descricao, p.categoria, p.codigo, p.id];
    const valores = campos.map(produtosBuscaLocal.normalizar);
    return termos.every(termo => valores.some(valor =>
      valor.includes(termo) || produtosBuscaLocal.anoDentroDeFaixa(termo, valor)
    ));
  }).slice(0, 12);
}

async function mostrarPosResultados(term) {
  const box = document.getElementById('pos-results');
  if (!box) return;
  const q = (term || '').trim();
  if (!q && posSearchField !== 'os') { esconderPosResultados(); return; }
  if (posSearchField === 'os') {
    try {
      const result = await API.ordensServico.list({ search: q, page: 1, limit: 12 });
      posOsResultados = (result.data || []).filter(o => !['Entregue', 'Cancelada'].includes(o.status));
    } catch {
      posOsResultados = [];
    }
    if (!posOsResultados.length) {
      box.innerHTML = '<div class="pos-result pos-result-empty">Nenhuma ordem de serviço encontrada</div>';
      box.classList.remove('hidden');
      return;
    }
    box.innerHTML = posOsResultados.map(o => `
      <div class="pos-result" data-os="${o.id}">
        <div>
          <strong>OS ${o.id} · ${escapeHtml(osVeiculoLabel(o))}</strong><br>
          <small>${escapeHtml(o.cliente_nome || 'Sem cliente')} · ${escapeHtml(o.solicitacao || o.status)}</small>
        </div>
        <div class="pos-result-right">${formatCurrency(o.valor_venda || o.valor_previsto)}<br><small>${escapeHtml(o.status)}</small></div>
      </div>`).join('');
    box.classList.remove('hidden');
    box.querySelectorAll('[data-os]').forEach(el => {
      el.onclick = async () => {
        const os = posOsResultados.find(x => x.id === +el.dataset.os);
        if (os) await posAdicionarOS(os);
        document.getElementById('pos-search').value = '';
        esconderPosResultados();
      };
    });
    return;
  }
  const achados = posFiltrarProdutos(q);
  if (!achados.length) { box.classList.add('hidden'); box.innerHTML = ''; return; }
  box.innerHTML = achados.map(p => `
    <div class="pos-result" data-id="${p.id}">
      <div><strong>${escapeHtml(p.nome)}</strong><br><small>${escapeHtml(p.codigo || p.categoria || 'sem código')}</small></div>
        <div class="pos-result-right">${formatCurrency(p.preco)}<br><small>${formatPosEstoque(p)}</small></div>
      </div>`).join('');
    box.classList.remove('hidden');
  box.querySelectorAll('.pos-result').forEach(el => {
    el.onclick = () => {
      const p = posProdutos.find(x => x.id === +el.dataset.id);
      if (p) posAdicionarItem(p);
      document.getElementById('pos-search').value = '';
      esconderPosResultados();
    };
  });
}

function esconderPosResultados() {
  const box = document.getElementById('pos-results');
  if (box) { box.classList.add('hidden'); box.innerHTML = ''; }
  posOsResultados = [];
}

function fecharPosBusca() {
  document.getElementById('pos-search-menu')?.classList.add('hidden');
  esconderPosResultados();
}

async function posAdicionarOS(os) {
  if (!os) return;
  if (['Entregue', 'Cancelada'].includes(os.status)) {
    showToast('Esta ordem de serviço não pode ser cobrada', 'error');
    return;
  }
  const tab = posTabAtual();
  if (tab.itens.some(i => i.os_id === os.id)) {
    showToast('Esta OS já está no carrinho', 'error');
    return;
  }
  let full = os;
  try { full = await API.ordensServico.get(os.id); } catch {}
  if (['Entregue', 'Cancelada'].includes(full.status)) {
    showToast('Esta ordem de serviço não pode ser cobrada', 'error');
    return;
  }
  if (tab.itens.some(i => i.os_id === os.id)) return;
  const linhas = (full.itens && full.itens.length)
    ? full.itens.map(it => ({
        produto_id: it.produto_id || null,
        servico: it.tipo === 'servico',
        os_id: os.id,
        nome: `OS ${os.id} · ${it.descricao}`,
        codigo: `OS-${os.id}`,
        preco_unitario: Number(it.preco_unitario) || 0,
        preco_custo: Number(it.preco_custo) || 0,
        quantidade: Number(it.quantidade) || 1,
        estoque: null,
        tipo: it.tipo === 'servico' ? 'servico' : (it.produto_tipo || 'produto')
      }))
    : [{
        produto_id: null, servico: true, os_id: os.id,
        nome: `OS ${os.id} · ${osVeiculoLabel(full) || 'Serviço'}`,
        codigo: `OS-${os.id}`,
        preco_unitario: Number(full.valor_venda || full.valor_previsto) || 0,
        preco_custo: Number(full.valor_custo) || 0,
        quantidade: 1, estoque: null, tipo: 'servico'
      }];
  tab.itens.push(...linhas);
  if (!tab.cliente_id && (full.cliente_id || os.cliente_id)) {
    tab.cliente_id = full.cliente_id || os.cliente_id;
    tab.cliente_nome = full.cliente_nome || os.cliente_nome || tab.cliente_nome;
  }
  salvarPosTabs();
  updatePosUI();
  showToast(`OS ${os.id} adicionada (${linhas.length} item${linhas.length > 1 ? 's' : ''})`, 'success');
}

function posPedirQuantidade(produto, padrao) {
  const frac = produtoFracionado(produto);
  const step = frac ? '0.001' : '1';
  const unidade = produto.unidade || (produtoTipo(produto) === 'pesavel' ? 'KG' : 'UN');
  const v = window.prompt(`Quantidade (${unidade}) de ${produto.nome}:`, padrao != null ? String(padrao) : (frac ? '0.100' : '1'));
  if (v == null) return null;
  const n = Number(String(v).replace(',', '.'));
  if (!Number.isFinite(n) || n <= 0) { showToast('Quantidade inválida', 'error'); return null; }
  return frac ? Math.round(n * 10000) / 10000 : Math.max(1, Math.floor(n));
}

function posAdicionarItem(produto, quantidade) {
  if (!produto) return;
  const controla = produtoControlaEstoque(produto);
  const disponivel = estoqueDisponivel(produto);
  if (controla && disponivel <= 0) { showToast('Produto sem estoque', 'error'); return; }
  const frac = produtoFracionado(produto);
  const perguntar = frac || produtoTipo(produto) === 'pesavel';
  let qtd = quantidade;
  if (qtd == null) {
    if (perguntar) {
      qtd = posPedirQuantidade(produto);
      if (qtd == null) return;
    } else {
      qtd = 1;
    }
  } else {
    qtd = frac ? Number(qtd) || 0 : Math.max(1, parseInt(quantidade, 10) || 1);
  }
  if (qtd <= 0) { showToast('Quantidade inválida', 'error'); return; }
  const tab = posTabAtual();
  const existente = tab.itens.find(i => i.produto_id === produto.id);
  if (existente) {
    if (controla && existente.quantidade + qtd > disponivel + 1e-9) { showToast('Estoque insuficiente', 'error'); return; }
    existente.quantidade = Math.round((existente.quantidade + qtd) * 10000) / 10000;
  } else {
    if (controla && qtd > disponivel + 1e-9) { showToast('Estoque insuficiente', 'error'); return; }
    tab.itens.push({
      produto_id: produto.id, nome: produto.nome, codigo: produto.codigo || '',
      preco_unitario: Number(produto.preco) || 0,
      preco_custo: Number(produto.preco_custo) || 0,
      quantidade: qtd, estoque: controla ? disponivel : null,
      tipo: produtoTipo(produto), fracionado: frac ? 1 : 0, servico: produtoTipo(produto) === 'servico'
    });
  }
  salvarPosTabs();
  updatePosUI();
}

function posAdicionarServico(descricao, valor, quantidade) {
  const tab = posTabAtual();
  tab.itens.push({
    produto_id: null, servico: true, nome: descricao, codigo: '',
    preco_unitario: Number(valor) || 0, quantidade: Math.max(1, parseInt(quantidade, 10) || 1), estoque: null
  });
  salvarPosTabs();
  updatePosUI();
}

function renderPosRows() {
  const tab = posTabAtual();
  if (!tab || !tab.itens.length) {
    return '<tr class="pos-empty-row"><td colspan="6"><div class="pos-livre">Caixa livre</div></td></tr>';
  }
  return tab.itens.map((item, idx) => `<tr>
    <td>${idx + 1}</td>
    <td>${escapeHtml(item.nome)}${item.os_id ? ' <span class="promo-tag">OS</span>' : (item.servico || item.tipo === 'servico') ? ' <span class="promo-tag tipo-servico">serviço</span>' : item.tipo === 'kit' ? ' <span class="promo-tag tipo-kit">kit</span>' : item.tipo === 'pesavel' ? ' <span class="promo-tag tipo-pesavel">pesável</span>' : ''}</td>
    <td>${escapeHtml(item.codigo || '-')}</td>
    <td>
      <div class="pos-qty">
        ${item.os_id ? `<span>${item.quantidade}</span>` : `
        <button type="button" data-qty="${idx}" data-delta="-1">-</button>
        <span>${item.fracionado || item.tipo === 'pesavel' ? Number(item.quantidade).toFixed(3) : item.quantidade}</span>
        <button type="button" data-qty="${idx}" data-delta="1">+</button>`}
        <button type="button" class="pos-row-del" data-remove="${idx}" title="Remover"><i class="fas fa-times"></i></button>
      </div>
    </td>
    <td>${formatCurrency(item.preco_unitario)}</td>
    <td>${formatCurrency(item.quantidade * item.preco_unitario)}</td>
  </tr>`).join('');
}

function updatePosUI() {
  const tab = posTabAtual();
  if (!tab) return;
  const tbody = document.getElementById('pos-tbody');
  if (tbody) tbody.innerHTML = renderPosRows();
  const itensEl = document.getElementById('pos-itens');
  if (itensEl) itensEl.textContent = tab.itens.reduce((s, i) => s + i.quantidade, 0);
  const totalEl = document.getElementById('pos-total');
  if (totalEl) totalEl.textContent = formatCurrency(Math.max(0, posSubtotal(tab) - posDesconto(tab)));
  const margemEl = document.getElementById('pos-margem');
  if (margemEl) {
    const lucro = posLucro(tab);
    const bruto = Math.max(0, posSubtotal(tab) - posDesconto(tab));
    const pct = bruto > 0 ? ((lucro / bruto) * 100) : 0;
    margemEl.textContent = `${formatCurrency(lucro)} (${pct.toFixed(0)}%)`;
    margemEl.classList.toggle('neg', lucro < 0);
  }
  atualizarPosInadimplencia(tab);
  const clienteEl = document.getElementById('pos-cliente-nome');
  if (clienteEl) clienteEl.textContent = tab.cliente_nome || 'Visitante';
  const tabEl = document.getElementById('pos-tab-indicator');
  if (tabEl) tabEl.textContent = `${posTabIndex + 1}/${posTabs.length}`;
  if (tbody) {
    tbody.querySelectorAll('[data-qty]').forEach(btn => {
      btn.onclick = () => posAlterarQtd(+btn.dataset.qty, +btn.dataset.delta);
    });
    tbody.querySelectorAll('[data-remove]').forEach(btn => {
      btn.onclick = () => posRemoverItem(+btn.dataset.remove);
    });
  }
}

function posAlterarQtd(idx, delta) {
  const item = posTabAtual().itens[idx];
  if (!item) return;
  const step = item.fracionado || item.tipo === 'pesavel' ? 0.1 : 1;
  const nova = Math.round((item.quantidade + delta * step) * 10000) / 10000;
  if (nova <= 0) { posRemoverItem(idx); return; }
  if (item.os_id) {
    showToast('A ordem de serviço é cobrada em quantidade 1', 'error');
    return;
  }
  if (item.servico || item.tipo === 'servico' || item.estoque == null) {
    item.quantidade = nova;
  } else if (nova > item.estoque + 1e-9) {
    showToast('Estoque insuficiente', 'error');
    return;
  } else {
    item.quantidade = nova;
  }
  salvarPosTabs();
  updatePosUI();
}

let posInadTimer = null;
async function atualizarPosInadimplencia(tab) {
  const banner = document.getElementById('pos-inadimplencia-banner');
  if (!banner) return;
  if (!tab?.cliente_id) {
    banner.classList.add('hidden');
    banner.innerHTML = '';
    return;
  }
  clearTimeout(posInadTimer);
  posInadTimer = setTimeout(async () => {
    try {
      const r = await API.financeiro.inadimplencia(tab.cliente_id);
      if (!r.qtd) {
        banner.classList.add('hidden');
        banner.innerHTML = '';
        return;
      }
      banner.classList.remove('hidden');
      banner.innerHTML = `<i class="fas fa-exclamation-triangle"></i> Cliente com ${r.qtd} titulo(s) vencido(s) · ${formatCurrency(r.total)}`;
    } catch {
      banner.classList.add('hidden');
    }
  }, 120);
}

function posRemoverItem(idx) {
  posTabAtual().itens.splice(idx, 1);
  salvarPosTabs();
  updatePosUI();
}

async function posSelecionarCliente() {
  const clientes = await API.clientes.all();
  const render = (lista) => lista.map(c => `
    <div class="pos-result pos-cliente-item" data-id="${c.id}" data-nome="${escapeHtml(c.nome)}">
      <div><strong>${escapeHtml(c.nome)}</strong><br><small>${escapeHtml(c.telefone || c.email || '')}</small></div>
      <i class="fas fa-chevron-right"></i>
    </div>`).join('');
  openModal('Selecionar cliente', `
    <div class="search-box" style="max-width:100%;margin-bottom:12px">
      <i class="fas fa-search"></i>
      <input id="pos-cliente-search" placeholder="Pesquisar cliente..." autocomplete="off">
    </div>
    <div class="pos-result-list" id="pos-cliente-list">
      <div class="pos-result pos-cliente-item" data-id="" data-nome="Visitante">
        <div><strong>Visitante</strong><br><small>Sem cadastro</small></div>
        <i class="fas fa-chevron-right"></i>
      </div>
      ${render(clientes)}
    </div>`,
    '<button class="btn btn-outline modal-close-btn">Cancelar</button>');
  document.querySelector('.modal-close-btn').onclick = closeModal;
  const bind = () => {
    document.querySelectorAll('#pos-cliente-list .pos-cliente-item').forEach(el => {
      el.onclick = () => {
        const tab = posTabAtual();
        tab.cliente_id = el.dataset.id ? +el.dataset.id : null;
        tab.cliente_nome = el.dataset.nome || 'Visitante';
        salvarPosTabs();
        updatePosUI();
        closeModal();
      };
    });
  };
  bind();
  document.getElementById('pos-cliente-search').oninput = (e) => {
    const term = e.target.value.trim().toLowerCase();
    const filtrados = clientes.filter(c => String(c.nome).toLowerCase().includes(term));
    document.getElementById('pos-cliente-list').innerHTML = `
      <div class="pos-result pos-cliente-item" data-id="" data-nome="Visitante">
        <div><strong>Visitante</strong><br><small>Sem cadastro</small></div>
        <i class="fas fa-chevron-right"></i>
      </div>
      ${render(filtrados)}`;
    bind();
  };
}

function posProdutoServico() {
  openModal('Produto / serviço', `
    <div class="pos-modal-tabs">
      <button type="button" class="active" id="pm-tab-prod"><i class="fas fa-box"></i> Produto</button>
      <button type="button" id="pm-tab-serv"><i class="fas fa-wrench"></i> Serviço</button>
    </div>
    <div id="pm-prod">
      <div class="search-box" style="max-width:100%;margin-bottom:12px">
        <i class="fas fa-search"></i>
        <input id="pm-search" placeholder="Pesquisar produto..." autocomplete="off">
      </div>
      <div class="pos-result-list" id="pm-list"></div>
    </div>
    <div id="pm-serv" class="hidden">
      <div class="form-group"><label>Descrição do serviço</label><input id="pm-serv-desc" placeholder="Ex: Formatação, instalação"></div>
      <div class="form-row">
        <div class="form-group"><label>Valor</label><input id="pm-serv-valor" type="number" step="0.01" min="0" value="0"></div>
        <div class="form-group"><label>Quantidade</label><input id="pm-serv-qtd" type="number" min="1" value="1"></div>
      </div>
    </div>`,
    `<button class="btn btn-outline modal-close-btn">Fechar</button>
     <button class="btn btn-success hidden" id="pm-serv-add">Adicionar serviço</button>`);
  document.querySelector('.modal-close-btn').onclick = closeModal;

  const renderLista = (term) => {
    const lista = term ? posFiltrarProdutos(term, 'produto') : (posProdutos || []).slice(0, 50);
    const box = document.getElementById('pm-list');
    box.innerHTML = lista.length ? lista.map(p => `
      <div class="pos-result" data-id="${p.id}">
        <div><strong>${escapeHtml(p.nome)}</strong><br><small>${escapeHtml(p.codigo || 'sem código')}</small></div>
        <div class="pos-result-right">${formatCurrency(p.preco)}<br><small>${formatPosEstoque(p)}</small></div>
      </div>`).join('') : '<p class="muted" style="padding:12px">Nenhum produto encontrado</p>';
    box.querySelectorAll('.pos-result').forEach(el => {
      el.onclick = () => {
        const p = posProdutos.find(x => x.id === +el.dataset.id);
        if (p) { posAdicionarItem(p); closeModal(); }
      };
    });
  };
  renderLista('');
  document.getElementById('pm-search').oninput = (e) => renderLista(e.target.value.trim());
  document.getElementById('pm-tab-prod').onclick = () => {
    document.getElementById('pm-tab-prod').classList.add('active');
    document.getElementById('pm-tab-serv').classList.remove('active');
    document.getElementById('pm-prod').classList.remove('hidden');
    document.getElementById('pm-serv').classList.add('hidden');
    document.getElementById('pm-serv-add').classList.add('hidden');
  };
  document.getElementById('pm-tab-serv').onclick = () => {
    document.getElementById('pm-tab-serv').classList.add('active');
    document.getElementById('pm-tab-prod').classList.remove('active');
    document.getElementById('pm-serv').classList.remove('hidden');
    document.getElementById('pm-prod').classList.add('hidden');
    document.getElementById('pm-serv-add').classList.remove('hidden');
  };
  document.getElementById('pm-serv-add').onclick = () => {
    const desc = document.getElementById('pm-serv-desc').value.trim();
    if (!desc) { showToast('Informe a descrição do serviço', 'error'); return; }
    posAdicionarServico(desc, document.getElementById('pm-serv-valor').value, document.getElementById('pm-serv-qtd').value);
    closeModal();
  };
}

async function posHistoricoPedido() {
  const tab = posTabAtual();
  const params = { page: 1, limit: 15 };
  if (tab.cliente_id) params.cliente_id = tab.cliente_id;
  const result = await API.vendas.list(params);
  openModal('Histórico de pedidos', result.data.length ? `
    <p class="muted" style="margin-bottom:12px">
      ${tab.cliente_id ? `Pedidos de ${escapeHtml(tab.cliente_nome)}` : 'Últimos pedidos'}
    </p>
    <table class="data-table"><thead><tr><th>#</th><th>Cliente</th><th>Total</th><th>Pagamento</th><th>Data</th><th></th></tr></thead>
      <tbody>${result.data.map(v => `<tr>
        <td>${v.id}</td>
        <td>${escapeHtml(v.cliente_nome || 'Visitante')}</td>
        <td>${formatCurrency(v.total)}</td>
        <td>${escapeHtml(v.forma_pagamento || '-')}</td>
        <td>${formatDateTime(v.criado_em)}</td>
        <td><button class="btn btn-sm btn-primary" data-repetir="${v.id}"><i class="fas fa-redo"></i> Repetir</button></td>
      </tr>`).join('')}</tbody></table>`
    : '<p class="muted">Nenhum pedido encontrado.</p>',
    '<button class="btn btn-outline modal-close-btn">Fechar</button>');
  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.querySelectorAll('[data-repetir]').forEach(btn => {
    btn.onclick = async () => {
      try {
        const venda = await API.vendas.get(+btn.dataset.repetir);
        const tabAtual = posTabAtual();
        for (const item of venda.itens || []) {
          if (item.produto_id) {
            const p = posProdutos.find(x => x.id === item.produto_id);
            if (p && estoqueDisponivel(p) > 0) posAdicionarItem(p, item.quantidade);
          } else {
            posAdicionarServico(item.produto_nome || item.descricao || 'Serviço', item.preco_unitario, item.quantidade);
          }
        }
        tabAtual.desconto = venda.desconto || 0;
        salvarPosTabs();
        updatePosUI();
        closeModal();
        showToast('Pedido carregado na aba', 'success');
      } catch (err) { showToast(err.message, 'error'); }
    };
  });
}

function posCancelarVenda() {
  const tab = posTabAtual();
  if (!tab.itens.length) { showToast('Nenhum item para cancelar', 'error'); return; }
  if (!confirm('Cancelar a venda atual e limpar todos os itens?')) return;
  tab.itens = [];
  tab.desconto = 0;
  salvarPosTabs();
  updatePosUI();
  showToast('Venda cancelada', 'success');
}

function posFinalizarVenda() {
  const tab = posTabAtual();
  if (!tab.itens.length) { showToast('Adicione produtos ao carrinho', 'error'); return; }
  const subtotal = posSubtotal(tab);
  const lucro = posLucro(tab);
  openModal('Finalizar venda', `
    <form id="pos-venda-form">
      <div class="form-group"><label>Cliente</label>
        <input value="${escapeHtml(tab.cliente_nome || 'Visitante')}" disabled></div>
      <div id="pos-form-inad" class="pos-inadimplencia hidden"></div>
      <div class="form-row">
        <div class="form-group"><label>Desconto (R$)</label>
          <input id="pos-form-desconto" name="desconto" type="number" step="0.01" min="0" value="${posDesconto(tab)}"></div>
        <div class="form-group"><label>Pagamento</label>
          <select id="pos-form-pagamento" name="forma_pagamento">
            <option>Dinheiro</option><option>Cartão Débito</option><option>Cartão Crédito</option><option>PIX</option><option>Fiado</option>
          </select></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Valor recebido</label>
          <input id="pos-form-recebido" name="valor_recebido" type="number" step="0.01" min="0" value="${subtotal}"></div>
        <div class="form-group"><label>Parcelas</label>
          <input id="pos-form-parcelas" name="parcelas" type="number" min="1" value="1"></div>
      </div>
      <div class="contas-resumo">
        <div><span>Subtotal</span><strong>${formatCurrency(subtotal)}</strong></div>
        <div><span>Desconto</span><strong id="pos-form-desc-view">${formatCurrency(posDesconto(tab))}</strong></div>
        <div><span>Taxa operadora</span><strong id="pos-form-taxa">${formatCurrency(0)}</strong></div>
        <div><span>Liquido</span><strong id="pos-form-liquido">${formatCurrency(Math.max(0, subtotal - posDesconto(tab)))}</strong></div>
        <div><span>Total cliente</span><strong id="pos-form-total">${formatCurrency(Math.max(0, subtotal - posDesconto(tab)))}</strong></div>
        <div><span>Troco</span><strong id="pos-form-troco">${formatCurrency(0)}</strong></div>
        <div><span>Margem</span><strong id="pos-form-margem">${formatCurrency(lucro)}</strong></div>
      </div>
      <div id="pos-pix-box" class="pix-box hidden"></div>
      ${erpConfig.nfce_habilitada === '1' ? `
      <div class="form-group" style="margin-top:12px">
        <label class="check-label"><input type="checkbox" id="pos-emitir-nfce" ${erpConfig.nfce_emitir_automatico === '1' ? 'checked' : ''}> Emitir NFC-e</label>
        <small class="muted">${erpConfig.nfce_ambiente === 'producao' ? 'Ambiente de producao' : 'Homologacao'} ${erpConfig.nfce_simulacao === '1' || erpConfig.nfce_pronta !== '1' ? '· simulacao local (preencha certificado A1 + CSC para transmitir)' : '· transmissao SEFAZ'}</small>
      </div>` : ''}
    </form>`,
    '<button class="btn btn-outline modal-close-btn">Cancelar</button>' +
    '<button class="btn btn-success" id="pos-form-confirmar"><i class="fas fa-check"></i> Finalizar venda</button>');
  document.querySelector('.modal-close-btn').onclick = closeModal;

  const aviso = document.getElementById('pos-form-inad');
  if (tab.cliente_id && aviso) {
    API.financeiro.inadimplencia(tab.cliente_id).then(r => {
      if (!r.qtd) return;
      aviso.classList.remove('hidden');
      aviso.innerHTML = `<i class="fas fa-exclamation-triangle"></i> ${r.qtd} titulo(s) vencido(s) · ${formatCurrency(r.total)}. Fiado exige confirmacao.`;
    }).catch(() => {});
  }

  let pixTimer = null;
  const mostrarPix = (total) => {
    const box = document.getElementById('pos-pix-box');
    const forma = document.getElementById('pos-form-pagamento').value;
    if (!box) return;
    if (String(forma || '').toUpperCase() !== 'PIX') {
      box.classList.add('hidden');
      box.innerHTML = '';
      return;
    }
    box.classList.remove('hidden');
    box.innerHTML = '<p class="muted">Gerando QR PIX...</p>';
    clearTimeout(pixTimer);
    pixTimer = setTimeout(async () => {
      try {
        const cob = await API.pix.qr({ valor: total.toFixed(2), txid: 'PDV' });
        if (document.getElementById('pos-form-pagamento')?.value !== 'PIX') return;
        box.innerHTML = `
          <div class="pix-qr-wrap">${cob.svg}</div>
          <div class="pix-qr-info">
            <p><strong>PIX ${formatCurrency(cob.valor)}</strong></p>
            <p class="muted">${escapeHtml(cob.tipo || 'Chave')} · ${escapeHtml(cob.chave_mascarada || '')}</p>
            <p class="muted">${escapeHtml(cob.nome || '')} · ${escapeHtml(cob.cidade || '')}</p>
            <textarea id="pos-pix-payload" class="pix-payload" readonly>${escapeHtml(cob.payload)}</textarea>
            <button type="button" class="btn btn-outline btn-sm" id="pos-pix-copiar"><i class="fas fa-copy"></i> Copiar codigo</button>
          </div>`;
        document.getElementById('pos-pix-copiar').onclick = async () => {
          const t = document.getElementById('pos-pix-payload')?.value || cob.payload;
          try {
            await navigator.clipboard.writeText(t);
            showToast('Codigo PIX copiado', 'success');
          } catch {
            document.getElementById('pos-pix-payload')?.select();
            showToast('Selecione e copie o codigo PIX', 'error');
          }
        };
      } catch (err) {
        box.innerHTML = `<p class="muted">${escapeHtml(err.message || 'Nao foi possivel gerar o QR PIX')}</p>`;
      }
    }, 180);
  };
  const recalcular = () => {
    const desc = parseFloat(document.getElementById('pos-form-desconto').value) || 0;
    const forma = document.getElementById('pos-form-pagamento').value;
    const recebido = parseFloat(document.getElementById('pos-form-recebido').value) || 0;
    tab.desconto = desc;
    const calc = posTotalComTaxa(tab, forma);
    document.getElementById('pos-form-desc-view').textContent = formatCurrency(desc);
    document.getElementById('pos-form-taxa').textContent = formatCurrency(calc.taxa);
    document.getElementById('pos-form-liquido').textContent = formatCurrency(calc.liquido);
    document.getElementById('pos-form-total').textContent = formatCurrency(calc.total);
    document.getElementById('pos-form-troco').textContent = formatCurrency(posIsFiado(forma) ? 0 : Math.max(0, recebido - calc.total));
    document.getElementById('pos-form-recebido').disabled = posIsFiado(forma);
    if (posIsFiado(forma)) document.getElementById('pos-form-recebido').value = '0';
    mostrarPix(calc.total);
  };
  document.getElementById('pos-form-desconto').oninput = recalcular;
  document.getElementById('pos-form-pagamento').onchange = recalcular;
  document.getElementById('pos-form-recebido').oninput = recalcular;

  document.getElementById('pos-form-confirmar').onclick = async () => {
    const desc = parseFloat(document.getElementById('pos-form-desconto').value) || 0;
    const forma = document.getElementById('pos-form-pagamento').value;
    const recebido = parseFloat(document.getElementById('pos-form-recebido').value) || 0;
    const total = posTotalComTaxa(tab, forma).total;
    if (posIsFiado(forma) && !tab.cliente_id) {
      showToast('Selecione um cliente cadastrado para venda fiado', 'error');
      return;
    }
    if (posIsFiado(forma) && tab.cliente_id) {
      try {
        const r = await API.financeiro.inadimplencia(tab.cliente_id);
        if (r.qtd && !confirm(`${tab.cliente_nome} tem ${r.qtd} titulo(s) vencido(s) (${formatCurrency(r.total)}). Continuar o fiado?`)) return;
      } catch {}
    }
    if (!posIsFiado(forma) && (!Number.isFinite(recebido) || Math.round(recebido * 100) < Math.round(total * 100))) {
      showToast('Valor recebido menor que o total', 'error');
      return;
    }
    try {
      const nfceBox = document.getElementById('pos-emitir-nfce');
      const venda = await API.vendas.create({
        cliente_id: tab.cliente_id || null,
        itens: tab.itens.map(i => ({
          produto_id: i.produto_id, descricao: i.nome || null,
          quantidade: i.quantidade, preco_unitario: i.preco_unitario,
          preco_custo: i.preco_custo || 0, os_id: i.os_id || null, tipo: i.tipo || null
        })),
        desconto: desc,
        forma_pagamento: forma,
        usuario_id: currentUser.id,
        valor_recebido: recebido,
        parcelas: parseInt(document.getElementById('pos-form-parcelas').value, 10) || 1,
        ...(nfceBox ? { emitir_nfce: nfceBox.checked } : {})
      });
      tab.itens = [];
      tab.desconto = 0;
      salvarPosTabs();
      closeModal();
      const nota = venda.nfce;
      if (nota?.status === 'autorizada') showToast('Venda realizada. NFC-e autorizada.', 'success');
      else if (nota?.status === 'rejeitada' || nota?.status === 'erro') showToast('Venda ok. NFC-e: ' + (nota.motivo || 'falhou'), 'error');
      else showToast('Venda realizada com sucesso!', 'success');
      if (confirm(nota ? 'Deseja imprimir o DANFE NFC-e?' : 'Deseja imprimir o cupom?')) await printCupom(venda.id);
      updatePosUI();
      refreshNotificacoes();
    } catch (err) { showToast(err.message, 'error'); }
  };
}

function printPosDocumento(titulo, tab) {
  const area = document.getElementById('print-area');
  const subtotal = posSubtotal(tab);
  const desconto = posDesconto(tab);
  const total = Math.max(0, subtotal - desconto);
  area.innerHTML = `
    <div class="cupom">
      <h3>${escapeHtml(erpConfig.empresa_nome || erpConfig.cupom_titulo || 'ERP ISAC')}</h3>
      <pre>${escapeHtml(erpConfig.cupom_cabecalho || '')}</pre>
      <h4>${escapeHtml(titulo)}</h4>
      <p>${formatDateTime(new Date())}</p>
      <p>Cliente: ${escapeHtml(tab.cliente_nome || 'Visitante')}</p>
      <table>
        ${tab.itens.map(i => `<tr><td>${escapeHtml(i.nome)} x${i.quantidade}</td><td>${formatCurrency(i.quantidade * i.preco_unitario)}</td></tr>`).join('')}
      </table>
      <p>Subtotal: ${formatCurrency(subtotal)}</p>
      <p>Desconto: ${formatCurrency(desconto)}</p>
      <p><strong>Total: ${formatCurrency(total)}</strong></p>
      <pre>${escapeHtml(erpConfig.cupom_rodape || '')}</pre>
    </div>`;
  aplicarEstiloImpressao();
  area.classList.remove('hidden');
  window.print();
  area.classList.add('hidden');
}

function posImprimirPedido(titulo) {
  const tab = posTabAtual();
  if (!tab.itens.length) { showToast('Adicione itens para gerar o PDF', 'error'); return; }
  printPosDocumento(titulo, tab);
}

function posGerarOrcamento() {
  const tab = posTabAtual();
  if (!tab.itens.length) { showToast('Adicione itens ao orçamento', 'error'); return; }
  const subtotal = posSubtotal(tab);
  openModal('Gerar orçamento', `
    <form id="pos-orc-form">
      <div class="form-group"><label>Cliente</label>
        <input value="${escapeHtml(tab.cliente_nome || 'Visitante')}" disabled></div>
      <div class="form-row">
        <div class="form-group"><label>Desconto (R$)</label>
          <input name="desconto" type="number" step="0.01" min="0" value="${posDesconto(tab)}"></div>
        <div class="form-group"><label>Total</label>
          <input id="pos-orc-total" value="${formatCurrency(subtotal)}" disabled></div>
      </div>
      <div class="form-group"><label>Observação</label>
        <textarea name="observacao" rows="2" placeholder="Validade, condições..."></textarea></div>
    </form>`,
    '<button class="btn btn-outline modal-close-btn">Cancelar</button>' +
    '<button class="btn btn-teal" id="pos-orc-salvar"><i class="fas fa-save"></i> Salvar e imprimir</button>');
  document.querySelector('.modal-close-btn').onclick = closeModal;
  const atualiza = (e) => {
    const desc = parseFloat(e.target.value) || 0;
    document.getElementById('pos-orc-total').value = formatCurrency(Math.max(0, subtotal - desc));
  };
  document.querySelector('#pos-orc-form [name=desconto]').oninput = atualiza;
  document.getElementById('pos-orc-salvar').onclick = async () => {
    const form = document.getElementById('pos-orc-form');
    const desc = parseFloat(form.querySelector('[name=desconto]').value) || 0;
    try {
      await API.orcamentos.create({
        cliente_id: tab.cliente_id || null,
        cliente_nome: tab.cliente_nome || 'Visitante',
        itens: tab.itens.map(i => ({ produto_id: i.produto_id, descricao: i.nome, quantidade: i.quantidade, preco_unitario: i.preco_unitario, subtotal: i.quantidade * i.preco_unitario })),
        subtotal,
        desconto: desc,
        total: Math.max(0, subtotal - desc),
        observacao: form.querySelector('[name=observacao]').value,
        usuario_id: currentUser.id
      });
      closeModal();
      showToast('Orçamento salvo!', 'success');
      printPosDocumento('Orçamento', { ...tab, desconto: desc });
    } catch (err) { showToast(err.message, 'error'); }
  };
}

function nfceStatusBadge(status) {
  const map = {
    autorizada: 'ativo', rejeitada: 'cancelada', erro: 'cancelada',
    cancelada: 'cancelada', pendente: 'aberta'
  };
  return `<span class="status-badge ${map[status] || 'aberta'}">${escapeHtml(status || 'sem NFC-e')}</span>`;
}

function chaveFormatada(chave) {
  const d = String(chave || '').replace(/\D/g, '');
  return d.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
}

function qrSvg(data) {
  const text = String(data || '');
  if (!text) return '';
  const size = 21;
  let h = 0;
  for (let i = 0; i < text.length; i++) h = ((h << 5) - h + text.charCodeAt(i)) | 0;
  const cells = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const v = Math.abs(Math.sin((x + 1) * 12.9898 + (y + 1) * 78.233 + h) * 43758.5453);
      const on = (v - Math.floor(v)) > 0.45;
      const finder = (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);
      const ring = finder && (x === 0 || y === 0 || x === 6 || y === 6 || x === size - 1 || y === size - 7 || (x >= 2 && x <= 4 && y >= 2 && y <= 4) || (x >= size - 5 && x <= size - 3 && y >= 2 && y <= 4) || (x >= 2 && x <= 4 && y >= size - 5 && y <= size - 3));
      if (on || ring) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);
    }
  }
  return `<svg class="nfce-qr" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">${cells.join('')}</svg>`;
}

async function printCupom(id) {
  const v = await API.vendas.get(id);
  const c = v.cupom || {};
  const n = v.nfce;
  const area = document.getElementById('print-area');
  if (n && n.chave) {
    area.innerHTML = `
      <div class="cupom danfe-nfce">
        <h3>${escapeHtml(c.nfce_nome_fantasia || c.cupom_titulo || 'ERP ISAC')}</h3>
        <p>${escapeHtml(c.nfce_razao_social || '')}</p>
        <p>CNPJ ${escapeHtml(c.nfce_cnpj || '-')} IE ${escapeHtml(c.nfce_ie || '-')}</p>
        <pre>${escapeHtml([c.nfce_logradouro, c.nfce_numero, c.nfce_bairro, c.nfce_municipio, c.nfce_uf].filter(Boolean).join(', '))}</pre>
        <hr>
        <p><strong>DANFE NFC-e</strong> ${n.ambiente === 'producao' ? '' : '· HOMOLOGACAO SEM VALOR FISCAL'}</p>
        <p>Numero ${n.numero || '-'} Serie ${n.serie || '-'} ${formatDateTime(n.dh_emi || v.criado_em)}</p>
        <p>Protocolo ${escapeHtml(n.protocolo || '-')} ${nfceStatusBadge(n.status)}</p>
        <hr>
        <p>Consumidor: ${escapeHtml(v.cliente_nome || 'Consumidor nao identificado')}</p>
        <table>
          ${(v.itens || []).map(i => `<tr><td>${escapeHtml(i.produto_nome)} x${i.quantidade}</td><td>${formatCurrency(i.subtotal)}</td></tr>`).join('')}
        </table>
        <p><strong>Total: ${formatCurrency(v.total)}</strong></p>
        <p>Pagamento: ${escapeHtml(v.forma_pagamento || '-')}${v.troco ? ` · Troco ${formatCurrency(v.troco)}` : ''}</p>
        ${v.pix?.svg ? `<div class="pix-print"><p><strong>PIX ${formatCurrency(v.pix.valor)}</strong></p><div class="pix-qr-wrap">${v.pix.svg}</div><p class="muted">${escapeHtml(v.pix.chave_mascarada || '')}</p></div>` : ''}
        <hr>
        <p class="nfce-chave">${chaveFormatada(n.chave)}</p>
        <div class="nfce-qr-wrap">${qrSvg(n.qrcode || n.chave)}</div>
        <p class="muted">Consulte pela chave de acesso no portal da SEFAZ</p>
        <pre>${escapeHtml(c.cupom_rodape || '')}</pre>
      </div>`;
  } else {
    area.innerHTML = `
      <div class="cupom">
        <h3>${escapeHtml(c.cupom_titulo || 'ERP ISAC')}</h3>
        <pre>${escapeHtml(c.cupom_cabecalho || '')}</pre>
        <p>Venda #${v.id} · ${formatDateTime(v.criado_em)}</p>
        <p>Cliente: ${escapeHtml(v.cliente_nome || 'Avulso')}</p>
        <table>
          ${(v.itens || []).map(i => `<tr><td>${escapeHtml(i.produto_nome)} x${i.quantidade}</td><td>${formatCurrency(i.subtotal)}</td></tr>`).join('')}
        </table>
        <p><strong>Total: ${formatCurrency(v.total)}</strong></p>
        <p>Pagamento: ${escapeHtml(v.forma_pagamento || '-')}</p>
        ${v.troco ? `<p>Troco: ${formatCurrency(v.troco)}</p>` : ''}
        ${v.pix?.svg ? `<div class="pix-print"><p><strong>PIX ${formatCurrency(v.pix.valor)}</strong></p><div class="pix-qr-wrap">${v.pix.svg}</div><p class="muted">${escapeHtml(v.pix.chave_mascarada || '')}</p></div>` : ''}
        <pre>${escapeHtml(c.cupom_rodape || '')}</pre>
      </div>`;
  }
  aplicarEstiloImpressao();
  area.classList.remove('hidden');
  window.print();
  area.classList.add('hidden');
}

// ===================== CAIXA =====================
function caixaBadgeClass(tipo) {
  const map = {
    'Abertura': 'caixa-badge info', 'Venda realizada': 'caixa-badge info',
    'Entrada': 'caixa-badge entrada', 'Saída': 'caixa-badge saida'
  };
  return map[tipo] || 'caixa-badge';
}

function caixaCliente(m) {
  if (m.cliente_nome) return escapeHtml(m.cliente_nome);
  return m.tipo === 'Abertura' ? 'Saldo inicial' : '-';
}

function caixaDesconto(m) {
  if (m.tipo === 'Abertura') return '==';
  if (m.tipo === 'Venda realizada') {
    return `${Number(m.desconto_percent || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
  }
  return '-';
}

function caixaPagamento(m) {
  if (m.tipo === 'Abertura') return '======';
  return escapeHtml(m.forma_pagamento || '-');
}

function renderCaixaRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="9">Nenhum movimento encontrado</td></tr>';
  return data.map(m => {
    const acoes = m.tipo === 'Abertura'
      ? '<span class="muted">—</span>'
      : `<button class="btn-icon view" onclick="viewCaixaMovimento(${m.id})" title="Visualizar"><i class="fas fa-eye"></i></button>
         <button class="btn-icon print" onclick="editCaixaMovimento(${m.id})" title="Editar"><i class="fas fa-edit"></i></button>
         <button class="btn-icon delete" onclick="deleteCaixaMovimento(${m.id})" title="Excluir"><i class="fas fa-trash"></i></button>`;
    return `<tr>
      <td>${m.id}</td>
      <td><span class="${caixaBadgeClass(m.tipo)}">${escapeHtml(m.tipo)}</span></td>
      <td>${caixaCliente(m)}</td>
      <td>${escapeHtml(m.descricao || '-')}</td>
      <td>${caixaDesconto(m)}</td>
      <td>${caixaPagamento(m)}</td>
      <td>${formatCurrency(m.valor)}</td>
      <td>${formatDateTime(m.criado_em)}</td>
      <td class="actions-cell">${acoes}</td>
    </tr>`;
  }).join('');
}

async function renderCaixa() {
  const st = pageState.caixa;
  const [status, movimentos] = await Promise.all([
    API.caixa.status(),
    API.caixa.movimentos({ search: st.search, page: st.page, limit: st.limit })
  ]);

  document.getElementById('content').innerHTML = `
    <div class="stats-row stats-row-4">
      <div class="stat-card green stat-card-icon">
        <div class="stat-info"><h4>Total do caixa</h4><div class="stat-value">${formatCurrency(status.total_caixa)}</div></div>
        <i class="fas fa-money-bill-wave"></i>
      </div>
      <div class="stat-card blue stat-card-icon">
        <div class="stat-info"><h4>Total de vendas</h4><div class="stat-value">${formatCurrency(status.total_vendas)}</div></div>
        <i class="fas fa-receipt"></i>
      </div>
      <div class="stat-card teal stat-card-icon">
        <div class="stat-info"><h4>Cartão ou PIX</h4><div class="stat-value">${formatCurrency(status.cartao_pix)}</div></div>
        <i class="fas fa-credit-card"></i>
      </div>
      <div class="stat-card purple stat-card-icon">
        <div class="stat-info"><h4>Venda líquida</h4><div class="stat-value">${formatCurrency(status.venda_liquida)}</div></div>
        <i class="fas fa-money-bill"></i>
      </div>
    </div>
    <div class="caixa-head">
      <h3>Movimento de caixa</h3>
      <div class="caixa-head-actions">
        ${status.aberto
          ? '<button class="btn btn-primary" id="caixa-fechar"><i class="fas fa-lock"></i> Fechar caixa</button>'
          : '<button class="btn btn-success" id="caixa-abrir"><i class="fas fa-lock-open"></i> Abrir caixa</button>'}
        <button class="btn btn-primary" id="caixa-historico"><i class="fas fa-chart-line"></i> Histórico</button>
        <button class="btn btn-success" id="caixa-entrada"><i class="fas fa-money-bill-wave"></i> Entrada</button>
        <button class="btn btn-danger" id="caixa-saida"><i class="fas fa-money-bill-wave"></i> Saída</button>
      </div>
    </div>
    <div class="toolbar">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input type="text" placeholder="Pesquisar..." value="${escapeHtml(st.search || '')}" id="table-search">
      </div>
      <span class="toolbar-info">Movimentacoes do caixa: ${movimentos.total} registros</span>
      <div class="toolbar-spacer"></div>
      <button class="btn-icon-square" id="caixa-opcoes" title="Opções"><i class="fas fa-cog"></i></button>
    </div>
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr>
          <th>#</th><th>Tipo</th><th>Cliente</th><th>Descrição</th><th>Desconto</th>
          <th>Pagamento</th><th>Total</th><th>Data</th><th>Ações</th>
        </tr></thead>
        <tbody id="table-body">${renderCaixaRows(movimentos.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;

  bindTableEvents('caixa', movimentos, loadCaixa);
  document.getElementById('caixa-opcoes').onclick = showCaixaOpcoes;
  document.getElementById('caixa-historico').onclick = showCaixaHistorico;
  document.getElementById('caixa-entrada').onclick = () => showCaixaMovimentoForm('Entrada');
  document.getElementById('caixa-saida').onclick = () => showCaixaMovimentoForm('Saída');
  if (status.aberto) {
    document.getElementById('caixa-fechar').onclick = fecharCaixa;
  } else {
    document.getElementById('caixa-abrir').onclick = showAbrirCaixaForm;
  }
}

async function loadCaixa() {
  const st = pageState.caixa;
  const result = await API.caixa.movimentos({ search: st.search, page: st.page, limit: st.limit });
  document.getElementById('table-body').innerHTML = renderCaixaRows(result.data);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadCaixa();
  });
  document.querySelector('.toolbar-info').textContent = `Movimentacoes do caixa: ${result.total} registros`;
}

async function fecharCaixa() {
  if (!confirm('Deseja fechar o caixa?')) return;
  try {
    await API.caixa.fechar();
    showToast('Caixa fechado', 'success'); renderCaixa();
  } catch (err) { showToast(err.message, 'error'); }
}

function showAbrirCaixaForm() {
  openModal('Abrir Caixa', `
    <form id="entity-form">
      <div class="form-group"><label>Valor inicial</label><input name="valor_inicial" type="number" step="0.01" value="0"></div>
    </form>`,
    '<button class="btn btn-outline modal-close-btn">Cancelar</button><button class="btn btn-success" id="entity-save">Abrir</button>');
  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.getElementById('entity-save').onclick = async () => {
    const val = parseFloat(document.querySelector('[name=valor_inicial]').value) || 0;
    try {
      await API.caixa.abrir({ valor_inicial: val, usuario_id: currentUser.id });
      closeModal(); showToast('Caixa aberto!', 'success'); renderCaixa();
    } catch (err) { showToast(err.message, 'error'); }
  };
}

function showCaixaMovimentoForm(tipo) {
  const isEntrada = tipo === 'Entrada';
  openModal(`Registrar ${tipo}`, `
    <form id="entity-form">
      <div class="form-group"><label>Descrição</label>
        <input name="descricao" placeholder="${isEntrada ? 'Ex: Suprimento de caixa' : 'Ex: Retirada, sangria'}" required></div>
      <div class="form-row">
        <div class="form-group"><label>Valor</label><input name="valor" type="number" step="0.01" required></div>
        <div class="form-group"><label>Forma pagamento</label>
          <select name="forma_pagamento"><option>Dinheiro</option><option>PIX</option><option>Cartão</option></select></div>
      </div>
    </form>`,
    '<button class="btn btn-outline modal-close-btn">Cancelar</button>' +
    `<button class="btn ${isEntrada ? 'btn-success' : 'btn-danger'}" id="entity-save">Salvar</button>`);
  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.getElementById('entity-save').onclick = async () => {
    const form = document.getElementById('entity-form');
    if (!form.reportValidity()) return;
    const body = Object.fromEntries(new FormData(form));
    body.tipo = tipo;
    body.valor = parseFloat(body.valor) || 0;
    body.usuario_id = currentUser.id;
    try {
      await API.caixa.createMovimento(body);
      closeModal(); showToast('Movimento registrado', 'success'); renderCaixa();
    } catch (err) { showToast(err.message, 'error'); }
  };
}

async function editCaixaMovimento(id) {
  const m = await API.caixa.movimento(id);
  openModal('Editar movimento', `
    <form id="entity-form">
      <div class="form-group"><label>Descrição</label><input name="descricao" value="${escapeHtml(m.descricao || '')}"></div>
      <div class="form-row">
        <div class="form-group"><label>Valor</label><input name="valor" type="number" step="0.01" value="${m.valor || 0}"></div>
        <div class="form-group"><label>Forma pagamento</label>
          <select name="forma_pagamento">
            ${['Dinheiro', 'PIX', 'Cartão', 'Cartão Crédito', 'Cartão Débito'].map(f =>
              `<option ${m.forma_pagamento === f ? 'selected' : ''}>${f}</option>`).join('')}
          </select></div>
      </div>
      <div class="form-group"><label>Cliente</label><input name="cliente_nome" value="${escapeHtml(m.cliente_nome || '')}"></div>
    </form>`,
    '<button class="btn btn-outline modal-close-btn">Cancelar</button><button class="btn btn-primary" id="entity-save">Salvar</button>');
  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.getElementById('entity-save').onclick = async () => {
    const body = Object.fromEntries(new FormData(document.getElementById('entity-form')));
    body.valor = parseFloat(body.valor) || 0;
    try {
      await API.caixa.updateMovimento(id, body);
      closeModal(); showToast('Movimento atualizado', 'success'); renderCaixa();
    } catch (err) { showToast(err.message, 'error'); }
  };
}

async function viewCaixaMovimento(id) {
  const m = await API.caixa.movimento(id);
  let vendaHtml = '';
  if (m.venda) {
    vendaHtml = `
      <h4 style="margin:16px 0 8px">Itens da venda</h4>
      <table class="data-table"><thead><tr><th>Produto</th><th>Qtd</th><th>Unitário</th><th>Subtotal</th></tr></thead>
        <tbody>${(m.venda.itens || []).map(it => `<tr>
          <td>${escapeHtml(it.produto_nome || '-')}</td><td>${it.quantidade}</td>
          <td>${formatCurrency(it.preco_unitario)}</td><td>${formatCurrency(it.subtotal)}</td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="4">Sem itens</td></tr>'}</tbody></table>`;
  }
  openModal('Detalhes do movimento', `
    <div class="contas-resumo">
      <div><span>Tipo</span><strong>${escapeHtml(m.tipo)}</strong></div>
      <div><span>Cliente</span><strong>${caixaCliente(m)}</strong></div>
      <div><span>Descrição</span><strong>${escapeHtml(m.descricao || '-')}</strong></div>
      <div><span>Desconto</span><strong>${caixaDesconto(m)}</strong></div>
      <div><span>Pagamento</span><strong>${caixaPagamento(m)}</strong></div>
      <div><span>Total</span><strong>${formatCurrency(m.valor)}</strong></div>
      <div><span>Data</span><strong>${formatDateTime(m.criado_em)}</strong></div>
      <div><span>Usuário</span><strong>${escapeHtml(m.usuario_nome || '-')}</strong></div>
    </div>
    ${vendaHtml}`,
    '<button class="btn btn-outline modal-close-btn">Fechar</button>');
  document.querySelector('.modal-close-btn').onclick = closeModal;
}

async function deleteCaixaMovimento(id) {
  if (!confirm('Deseja excluir este movimento? Se for uma venda, ela será cancelada e o estoque devolvido.')) return;
  try {
    await API.caixa.deleteMovimento(id);
    showToast('Movimento removido', 'success'); renderCaixa();
  } catch (err) { showToast(err.message, 'error'); }
}

async function showCaixaHistorico() {
  const { data } = await API.caixa.historico();
  openModal('Histórico de caixa', data.length ? `
    <table class="data-table"><thead><tr><th>Data</th><th>Abertura</th><th>Entradas</th><th>Vendas</th><th>Saídas</th><th>Saldo</th></tr></thead>
      <tbody>${data.map(d => {
        const saldo = (d.abertura || 0) + (d.entradas || 0) + (d.vendas || 0) - (d.saidas || 0);
        return `<tr><td>${formatDate(d.dia)}</td><td>${formatCurrency(d.abertura)}</td><td>${formatCurrency(d.entradas)}</td>
          <td>${formatCurrency(d.vendas)}</td><td>${formatCurrency(d.saidas)}</td><td>${formatCurrency(saldo)}</td></tr>`;
      }).join('')}</tbody></table>`
    : '<p class="muted">Nenhum histórico de caixa registrado.</p>',
    '<button class="btn btn-outline modal-close-btn">Fechar</button>');
  document.querySelector('.modal-close-btn').onclick = closeModal;
}

function showCaixaOpcoes() {
  openModal('Opções de caixa', `
    <p class="muted">Use os botões acima da listagem para fechar/abrir o caixa, consultar o histórico e registrar entradas ou saídas.</p>
    <ul class="manual-list" style="margin-top:12px">
      <li><strong>Entrada</strong> — suprimento ou recebimento extra no caixa.</li>
      <li><strong>Saída</strong> — sangria, retirada ou pagamento em dinheiro.</li>
      <li>As vendas realizadas no PDV entram automaticamente como <strong>Venda realizada</strong>.</li>
    </ul>`,
    '<button class="btn btn-outline modal-close-btn">Fechar</button>');
  document.querySelector('.modal-close-btn').onclick = closeModal;
}

// ===================== FINANCEIRO =====================
function finTabTipo() {
  return (pageState.financeiro.tab || 'pagar') === 'receber' ? 'Receita' : 'Despesa';
}

function finPrevisaoCard(titulo, dados) {
  return `
    <div class="fin-forecast-card">
      <div class="fin-forecast-head">
        <h4>${titulo}</h4>
        <i class="fas fa-chart-line"></i>
      </div>
      <div class="fin-forecast-grid">
        <div><span>Entradas</span><strong class="text-success">${formatCurrency(dados.entradas)}</strong></div>
        <div><span>Saidas</span><strong class="text-danger">${formatCurrency(dados.saidas)}</strong></div>
        <div><span>Saldo</span><strong class="text-primary">${formatCurrency(dados.saldo)}</strong></div>
      </div>
    </div>`;
}

function finTabsHtml(active) {
  const tabs = [
    ['pagar', 'fa-file-invoice-dollar', 'Contas a pagar'],
    ['receber', 'fa-hand-holding-usd', 'Contas a receber'],
    ['bancos', 'fa-university', 'Contas bancarias'],
    ['conciliacao', 'fa-balance-scale', 'Conciliacao'],
    ['fluxo', 'fa-water', 'Fluxo de caixa'],
    ['dre', 'fa-chart-pie', 'DRE']
  ];
  return `<div class="fin-tabs">${tabs.map(([k, ico, lab]) =>
    `<button class="fin-tab ${active === k ? 'active' : ''}" data-fin-tab="${k}"><i class="fas ${ico}"></i> ${lab}</button>`
  ).join('')}</div>`;
}

function bindFinTabs(st) {
  document.querySelectorAll('[data-fin-tab]').forEach(btn => {
    btn.onclick = () => { st.tab = btn.dataset.finTab; st.page = 1; renderFinanceiro(); };
  });
}

async function renderFinanceiro() {
  const st = pageState.financeiro;
  st.tab = st.tab || 'pagar';
  if (st.tab === 'dre') return renderFinanceiroDre();
  if (st.tab === 'bancos') return renderFinanceiroBancos();
  if (st.tab === 'conciliacao') return renderFinanceiroConciliacao();
  if (st.tab === 'fluxo') return renderFinanceiroFluxo();
  const tipo = finTabTipo();
  const [stats, result] = await Promise.all([
    API.financeiro.stats(),
    API.financeiro.list({ search: st.search, page: st.page, limit: st.limit, tipo })
  ]);

  const isPagar = st.tab === 'pagar';
  document.getElementById('content').innerHTML = `
    ${pageHeader('Financeiro', 'Dashboard / <a href="#" onclick="navigate(\'financeiro\');return false">Financeiro</a>')}
    <div class="stats-row stats-row-5">
      <div class="stat-card green stat-card-icon">
        <div class="stat-info"><h4>A receber</h4><div class="stat-value">${formatCurrency(stats.a_receber)}</div></div>
        <i class="fas fa-hand-holding-usd"></i>
      </div>
      <div class="stat-card red stat-card-icon">
        <div class="stat-info"><h4>Receber vencido</h4><div class="stat-value">${formatCurrency(stats.receber_vencido)}</div></div>
        <i class="fas fa-exclamation-triangle"></i>
      </div>
      <div class="stat-card blue stat-card-icon">
        <div class="stat-info"><h4>A pagar</h4><div class="stat-value">${formatCurrency(stats.a_pagar)}</div></div>
        <i class="fas fa-file-invoice-dollar"></i>
      </div>
      <div class="stat-card orange stat-card-icon">
        <div class="stat-info"><h4>Pagar vencido</h4><div class="stat-value">${formatCurrency(stats.pagar_vencido)}</div></div>
        <i class="fas fa-sack-dollar"></i>
      </div>
      <div class="stat-card teal stat-card-icon">
        <div class="stat-info"><h4>Saldo previsto</h4><div class="stat-value">${formatCurrency(stats.saldo_previsto)}</div></div>
        <i class="fas fa-chart-line"></i>
      </div>
    </div>
    <div class="fin-forecast-row">
      ${finPrevisaoCard('Previsao 7 dias', stats.previsao7 || { entradas: 0, saidas: 0, saldo: 0 })}
      ${finPrevisaoCard('Previsao 15 dias', stats.previsao15 || { entradas: 0, saidas: 0, saldo: 0 })}
      ${finPrevisaoCard('Previsao 30 dias', stats.previsao30 || { entradas: 0, saidas: 0, saldo: 0 })}
    </div>
    ${finTabsHtml(st.tab)}
    <div class="toolbar">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input type="text" placeholder="Pesquisar..." value="${escapeHtml(st.search || '')}" id="table-search">
      </div>
      <span class="toolbar-info">${isPagar ? 'Contas a pagar' : 'Contas a receber'}: ${result.total}</span>
      <div class="toolbar-spacer"></div>
      <button class="btn btn-primary" id="table-new">
        <i class="fas fa-plus"></i> ${isPagar ? 'Nova conta a pagar' : 'Nova conta a receber'}
      </button>
    </div>
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr>
          <th>#</th><th>Descricao</th>
          <th>${isPagar ? 'Fornecedor' : 'Cliente'}</th>
          <th>Categoria</th><th>Valor</th><th>Vencimento</th><th>Status</th><th>Acoes</th>
        </tr></thead>
        <tbody id="table-body">${renderFinanceiroRows(result.data, isPagar)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindTableEvents('financeiro', result, loadFinanceiro);
  document.getElementById('table-new').onclick = () => showFinanceiroForm();
  bindFinTabs(st);
}

function drePeriodoParams(st) {
  st.periodo = st.periodo || 'mes';
  if (!st.de || !st.ate) {
    const range = relatorioDefaultRange(st.periodo);
    st.de = range.de;
    st.ate = range.ate;
  }
  return { periodo: st.periodo, de: st.de, ate: st.ate };
}

function dreLinha(l) {
  const cls = l.total ? 'dre-total' : '';
  const neg = Number(l.valor) < 0 ? 'neg' : '';
  return `<tr class="${cls}">
    <td>${escapeHtml(l.label)}</td>
    <td class="dre-valor ${neg}">${formatCurrency(l.valor)}</td>
  </tr>`;
}

function dreBucketTag(bucket) {
  return `<span class="dre-bucket dre-b-${bucket}">${escapeHtml(bucketLabelPt(bucket))}</span>`;
}

function bucketLabelPt(b) {
  const map = {
    cmv: 'CMV', imposto: 'Imposto', comercial: 'Comercial', administrativa: 'Administrativa',
    financeira: 'Financeiro', estorno_venda: 'Estorno venda', estorno_taxa: 'Estorno taxa',
    ignorar: 'Fora do DRE', receita: 'Receita', fiado: 'Fiado a receber'
  };
  return map[b] || b;
}

async function renderFinanceiroDre() {
  const st = pageState.financeiro;
  const params = drePeriodoParams(st);
  let d;
  try { d = await API.dre.get(params); }
  catch (err) {
    document.getElementById('content').innerHTML = `<div class="card"><p style="color:red">Erro: ${escapeHtml(err.message)}</p></div>`;
    return;
  }
  const s = d.resumo || {};
  const presets = [['hoje', 'Hoje'], ['7dias', '7 dias'], ['30dias', '30 dias'], ['mes', 'Mes'], ['ano', 'Ano']];
  document.getElementById('content').innerHTML = `
    ${pageHeader('Financeiro', 'Dashboard / <a href="#" onclick="navigate(\'financeiro\');return false">Financeiro</a> / DRE')}
    ${finTabsHtml('dre')}
    <div class="contador-filters">
      <div class="rep-presets">
        ${presets.map(([k, lab]) => `<button type="button" class="rep-preset ${st.periodo === k ? 'active' : ''}" data-periodo="${k}">${lab}</button>`).join('')}
      </div>
      <div class="form-group"><label>De</label><input type="date" id="dre-de" value="${st.de || ''}"></div>
      <div class="form-group"><label>Ate</label><input type="date" id="dre-ate" value="${st.ate || ''}"></div>
      <button type="button" class="btn btn-primary" id="dre-atualizar">Atualizar</button>
    </div>
    ${contadorKpis([
      { label: 'Receita Bruta', value: formatCurrency(s.receita_bruta) },
      { label: 'Receita Liquida', value: formatCurrency(s.receita_liquida) },
      { label: 'Lucro Bruto', value: formatCurrency(s.lucro_bruto) },
      { label: 'Resultado Operacional', value: formatCurrency(s.resultado_operacional) },
      { label: 'Lucro Liquido', value: formatCurrency(s.lucro_liquido) },
      { label: 'Fiado a receber', value: formatCurrency(s.fiado_receber) }
    ])}
    <div class="dre-note">
      <i class="fas fa-info-circle"></i> Regime de <strong>competencia</strong>: faturamento pela data da venda e despesas pela data de vencimento (nao pelo pagamento).
      Compras de estoque ficam fora do DRE (ativo). CMV calculado pelo custo dos itens vendidos.
      <strong>Fiado</strong> entra na Receita Bruta no dia da venda e aparece como valor a cobrar (negativo) para controle.
    </div>
    <div class="dre-layout">
      <div class="dre-panel">
        <h3>Demonstracao do Resultado (${escapeHtml(d.de)} a ${escapeHtml(d.ate)})</h3>
        <table class="dre-table">
          <tbody>
            ${(d.linhas || []).map(dreLinha).join('')}
          </tbody>
        </table>
        <div class="contador-actions">
          <button class="btn btn-primary" id="dre-txt"><i class="fas fa-file-alt"></i> Baixar TXT</button>
          <button class="btn btn-success" id="dre-csv"><i class="fas fa-file-csv"></i> Baixar CSV</button>
        </div>
      </div>
    </div>
    ${(d.fiado || []).length ? `
    <div class="table-wrapper">
      <h3 class="dre-fiado-title">Fiado a cobrar no periodo (${formatCurrency(s.fiado_receber)})</h3>
      <table class="data-table">
        <thead><tr><th>#</th><th>Cliente</th><th>Descricao</th><th>Venda</th><th>Vencimento</th><th>Status</th><th>Valor</th></tr></thead>
        <tbody>${(d.fiado || []).map(f => `<tr>
          <td>${f.id}</td>
          <td>${escapeHtml(f.cliente_nome || '-')}</td>
          <td>${escapeHtml(f.descricao || '-')}</td>
          <td>${f.venda_id ? '#' + f.venda_id : '-'}</td>
          <td>${formatDate(f.data_vencimento)}</td>
          <td>${escapeHtml(f.status || '-')}</td>
          <td class="${f.status === 'Pendente' ? 'text-danger' : ''}">${formatCurrency(f.status === 'Pendente' ? -Number(f.valor || 0) : Number(f.valor || 0))}</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>` : ''}
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr><th>#</th><th>Tipo</th><th>Descricao</th><th>Classificacao</th><th>Pessoa</th><th>Valor</th><th>Data</th></tr></thead>
        <tbody>${renderDreDetalhes(d.detalhes)}</tbody>
      </table>
    </div>
    ${(d.ignorados || []).length ? `
      <div class="card dre-ignorados">
        <h4><i class="fas fa-box-open"></i> Fora do DRE (estoque / transitorio): ${formatCurrency((d.ignorados || []).reduce((a, x) => a + Number(x.valor || 0), 0))}</h4>
        <ul>${(d.ignorados || []).map(x => `<li>${escapeHtml(x.tipo)} · ${escapeHtml(x.descricao)} · ${formatCurrency(x.valor)}</li>`).join('')}</ul>
      </div>` : ''}`;

  bindFinTabs(st);
  document.querySelectorAll('.rep-preset').forEach(btn => {
    btn.onclick = () => {
      st.periodo = btn.dataset.periodo;
      const range = relatorioDefaultRange(st.periodo);
      st.de = range.de; st.ate = range.ate;
      renderFinanceiro();
    };
  });
  document.getElementById('dre-atualizar').onclick = () => {
    st.de = document.getElementById('dre-de').value;
    st.ate = document.getElementById('dre-ate').value;
    st.periodo = 'custom';
    renderFinanceiro();
  };
  document.getElementById('dre-txt').onclick = () => baixarContadorUrl(API.dre.txtUrl(drePeriodoParams(st)));
  document.getElementById('dre-csv').onclick = () => baixarContadorUrl(API.dre.csvUrl(drePeriodoParams(st)));
}

const BANCO_TIPOS = ['Corrente', 'Poupanca', 'Caixa', 'Digital'];

async function renderFinanceiroBancos() {
  const st = pageState.financeiro;
  const result = await API.bancos.list();
  const contas = result.data || [];
  const saldo = contas.reduce((s, c) => s + (Number(c.saldo_atual) || 0), 0);
  st.contaId = st.contaId || (contas[0] && contas[0].id);
  const conta = contas.find(c => c.id === Number(st.contaId));
  let extrato = { data: [] };
  if (conta) {
    extrato = await API.bancos.extrato(conta.id, {}).catch(() => ({ data: [] }));
  }
  document.getElementById('content').innerHTML = `
    ${pageHeader('Financeiro', 'Dashboard / Financeiro / Contas bancarias')}
    ${finTabsHtml('bancos')}
    <div class="stats-row stats-row-4">
      <div class="stat-card teal"><h4>Contas</h4><div class="stat-value">${contas.length}</div></div>
      <div class="stat-card green"><h4>Saldo atual</h4><div class="stat-value">${formatCurrency(saldo)}</div></div>
    </div>
    <div class="toolbar">
      <span class="toolbar-info">Contas cadastradas</span>
      <div class="toolbar-spacer"></div>
      <button class="btn btn-primary" id="banco-new"><i class="fas fa-plus"></i> Nova conta</button>
    </div>
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr><th>#</th><th>Nome</th><th>Banco</th><th>Agencia</th><th>Conta</th><th>Tipo</th><th>Saldo</th><th>Acoes</th></tr></thead>
        <tbody>${contas.map(c => `<tr>
          <td>${c.id}</td><td>${escapeHtml(c.nome)}</td><td>${escapeHtml(c.banco || '-')}</td>
          <td>${escapeHtml(c.agencia || '-')}</td><td>${escapeHtml(c.conta || '-')}</td>
          <td>${escapeHtml(c.tipo)}</td><td>${formatCurrency(c.saldo_atual)}</td>
          <td class="actions-cell">
            <button class="btn-icon" title="Extrato" onclick="abrirExtratoBanco(${c.id})"><i class="fas fa-list"></i></button>
            <button class="btn-icon edit" onclick="showBancoForm(${c.id})"><i class="fas fa-edit"></i></button>
          </td></tr>`).join('') || '<tr class="empty-row"><td colspan="8">Nenhuma conta</td></tr>'}</tbody>
      </table>
    </div>
    ${conta ? `
    <h3 style="margin:16px 0 8px">Extrato · ${escapeHtml(conta.nome)}</h3>
    <div class="toolbar">
      <select id="banco-conta-sel">${contas.map(c => `<option value="${c.id}" ${c.id === conta.id ? 'selected' : ''}>${escapeHtml(c.nome)}</option>`).join('')}</select>
      <div class="toolbar-spacer"></div>
      <button class="btn btn-outline" id="banco-csv"><i class="fas fa-file-csv"></i> Importar CSV</button>
    </div>
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr><th>Data</th><th>Descricao</th><th>Valor</th><th>Tipo</th><th>Status</th></tr></thead>
        <tbody>${(extrato.data || []).map(e => `<tr>
          <td>${formatDate(e.data)}</td><td>${escapeHtml(e.descricao)}</td>
          <td class="${Number(e.valor) < 0 ? 'text-danger' : 'text-success'}">${formatCurrency(e.valor)}</td>
          <td>${escapeHtml(e.tipo)}</td>
          <td><span class="status-badge ${statusClass(e.status === 'Conciliado' ? 'Recebido' : e.status === 'Ignorado' ? 'Recusado' : 'Aguardando')}">${escapeHtml(e.status)}</span></td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="5">Sem lancamentos. Importe um CSV.</td></tr>'}</tbody>
      </table>
    </div>` : ''}`;
  bindFinTabs(st);
  document.getElementById('banco-new').onclick = () => showBancoForm();
  const sel = document.getElementById('banco-conta-sel');
  if (sel) sel.onchange = () => { st.contaId = Number(sel.value); renderFinanceiroBancos(); };
  const csvBtn = document.getElementById('banco-csv');
  if (csvBtn) csvBtn.onclick = () => importarCsvBanco(conta.id);
}

function abrirExtratoBanco(id) {
  pageState.financeiro.tab = 'bancos';
  pageState.financeiro.contaId = id;
  renderFinanceiroBancos();
}

async function showBancoForm(id) {
  let data = { tipo: 'Corrente', saldo_inicial: 0 };
  const contas = id ? ((await API.bancos.list()).data || []) : [];
  if (id) data = contas.find(c => c.id === id) || data;
  openModal(id ? 'Editar conta' : 'Nova conta bancaria', `
    <form id="entity-form">
      <div class="form-group"><label>Nome *</label><input name="nome" value="${escapeHtml(data.nome || '')}" required></div>
      <div class="form-row">
        <div class="form-group"><label>Banco</label><input name="banco" value="${escapeHtml(data.banco || '')}"></div>
        <div class="form-group"><label>Tipo</label>
          <select name="tipo">${BANCO_TIPOS.map(t => `<option ${data.tipo === t ? 'selected' : ''}>${t}</option>`).join('')}</select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Agencia</label><input name="agencia" value="${escapeHtml(data.agencia || '')}"></div>
        <div class="form-group"><label>Conta</label><input name="conta" value="${escapeHtml(data.conta || '')}"></div>
      </div>
      ${id ? '' : `<div class="form-group"><label>Saldo inicial</label><input name="saldo_inicial" type="number" step="0.01" value="${data.saldo_inicial || 0}"></div>`}
    </form>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button><button class="btn btn-primary" id="entity-save">Salvar</button>`);
  document.getElementById('entity-save').onclick = async () => {
    const body = Object.fromEntries(new FormData(document.getElementById('entity-form')).entries());
    body.saldo_inicial = Number(body.saldo_inicial) || 0;
    try {
      if (id) await API.bancos.update(id, body);
      else await API.bancos.create(body);
      closeModal(); showToast('Salvo', 'success'); renderFinanceiroBancos();
    } catch (err) { showToast(err.message, 'error'); }
  };
}

function importarCsvBanco(contaId) {
  openModal('Importar extrato CSV', `
    <p class="muted">Colunas: data, descricao, valor (separador virgula ou ponto-e-virgula). Valor negativo = debito.</p>
    <form id="entity-form">
      <div class="form-group"><label>CSV</label><textarea name="csv" rows="10" required placeholder="data;descricao;valor"></textarea></div>
    </form>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button><button class="btn btn-primary" id="entity-save">Importar</button>`);
  document.getElementById('entity-save').onclick = async () => {
    const csv = document.getElementById('entity-form').csv.value;
    try {
      const r = await API.bancos.importar(contaId, { csv });
      closeModal(); showToast(r.message || 'Importado', 'success'); renderFinanceiroBancos();
    } catch (err) { showToast(err.message, 'error'); }
  };
}

async function renderFinanceiroConciliacao() {
  const st = pageState.financeiro;
  const contas = ((await API.bancos.list()).data || []).filter(c => c.ativo !== 0);
  st.contaId = st.contaId || (contas[0] && contas[0].id);
  if (!st.contaId) {
    document.getElementById('content').innerHTML = `
      ${pageHeader('Financeiro', 'Dashboard / Financeiro / Conciliacao')}
      ${finTabsHtml('conciliacao')}
      <p class="muted">Cadastre uma conta bancaria na aba Contas bancarias.</p>`;
    bindFinTabs(st);
    return;
  }
  const data = await API.bancos.conciliacao({ conta_id: st.contaId });
  const sugestoes = data.sugestoes || [];
  const mapaFin = new Map((data.lancamentos || []).map(l => [l.id, l]));
  const mapaExt = new Map((data.extratos || []).map(e => [e.id, e]));
  document.getElementById('content').innerHTML = `
    ${pageHeader('Financeiro', 'Dashboard / Financeiro / Conciliacao')}
    ${finTabsHtml('conciliacao')}
    <div class="toolbar">
      <div class="form-group" style="margin:0">
        <label>Conta</label>
        <select id="conc-conta">${contas.map(c => `<option value="${c.id}" ${Number(st.contaId) === c.id ? 'selected' : ''}>${escapeHtml(c.nome)}</option>`).join('')}</select>
      </div>
      <span class="toolbar-info">${(data.extratos || []).length} em aberto · ${sugestoes.length} sugestao(oes)</span>
    </div>
    ${sugestoes.length ? `<div>${sugestoes.map(s => {
      const e = mapaExt.get(s.extrato_id) || {};
      const l = mapaFin.get(s.financeiro_id) || {};
      return `<div class="conciliacao-sugestao">
        <span>${formatDate(e.data)} ${escapeHtml(e.descricao || '')} ${formatCurrency(e.valor)} · ${escapeHtml(l.descricao || '')} (${s.score}%)</span>
        <button class="btn btn-primary" onclick="conciliarLinha(${s.extrato_id},${s.financeiro_id})">Conciliar</button>
      </div>`;
    }).join('')}</div>` : ''}
    <div class="conciliacao-grid">
      <div class="table-wrapper">
        <h3>Extrato aberto</h3>
        <table class="data-table">
          <thead><tr><th>Data</th><th>Descricao</th><th>Valor</th><th></th></tr></thead>
          <tbody>${(data.extratos || []).map(e => `<tr>
            <td>${formatDate(e.data)}</td><td>${escapeHtml(e.descricao)}</td>
            <td>${formatCurrency(e.valor)}</td>
            <td><button class="btn-icon" title="Ignorar" onclick="ignorarExtrato(${e.id})"><i class="fas fa-eye-slash"></i></button></td>
          </tr>`).join('') || '<tr class="empty-row"><td colspan="4">Nada em aberto</td></tr>'}</tbody>
        </table>
      </div>
      <div class="table-wrapper">
        <h3>Lancamentos sem conciliar</h3>
        <table class="data-table">
          <thead><tr><th>#</th><th>Descricao</th><th>Valor</th><th>Venc.</th></tr></thead>
          <tbody>${(data.lancamentos || []).map(l => `<tr>
            <td>${l.id}</td><td>${escapeHtml(l.descricao)}</td>
            <td>${formatCurrency(l.valor)}</td><td>${formatDate(l.data_vencimento)}</td>
          </tr>`).join('') || '<tr class="empty-row"><td colspan="4">Nenhum</td></tr>'}</tbody>
        </table>
      </div>
    </div>`;
  bindFinTabs(st);
  document.getElementById('conc-conta').onchange = (e) => { st.contaId = Number(e.target.value); renderFinanceiroConciliacao(); };
}

async function conciliarLinha(extratoId, financeiroId) {
  try { await API.bancos.conciliar({ extrato_id: extratoId, financeiro_id: financeiroId }); showToast('Conciliado', 'success'); renderFinanceiroConciliacao(); }
  catch (err) { showToast(err.message, 'error'); }
}
async function ignorarExtrato(id) {
  try { await API.bancos.ignorar(id); showToast('Ignorado', 'success'); renderFinanceiroConciliacao(); }
  catch (err) { showToast(err.message, 'error'); }
}

async function renderFinanceiroFluxo() {
  const st = pageState.financeiro;
  const fluxo = await API.bancos.fluxo({ dias: 30 });
  const dias = fluxo.dias || [];
  const maxAbs = Math.max(1, ...dias.map(d => Math.abs(d.saldo)));
  document.getElementById('content').innerHTML = `
    ${pageHeader('Financeiro', 'Dashboard / Financeiro / Fluxo de caixa')}
    ${finTabsHtml('fluxo')}
    <div class="stats-row stats-row-4">
      <div class="stat-card teal"><h4>Saldo inicial</h4><div class="stat-value">${formatCurrency(fluxo.saldo_inicial)}</div></div>
      <div class="stat-card green"><h4>Saldo em 30 dias</h4><div class="stat-value">${formatCurrency(dias.length ? dias[dias.length - 1].saldo : fluxo.saldo_inicial)}</div></div>
    </div>
    <p class="muted">Projecao com titulos pendentes (vencimento) sobre o saldo das contas ativas.</p>
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr><th>Data</th><th>Entradas</th><th>Saidas</th><th>Saldo</th><th></th></tr></thead>
        <tbody>${dias.map(d => `<tr>
          <td>${formatDate(d.data)}</td>
          <td class="text-success">${formatCurrency(d.entradas)}</td>
          <td class="text-danger">${formatCurrency(d.saidas)}</td>
          <td>${formatCurrency(d.saldo)}</td>
          <td><div class="fluxo-bar-wrap"><div class="fluxo-bar" style="width:${Math.min(100, Math.abs(d.saldo) / maxAbs * 100)}%;background:${d.saldo < 0 ? 'var(--danger)' : 'var(--success)'}"></div></div></td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="5">Sem dados</td></tr>'}</tbody>
      </table>
    </div>`;
  bindFinTabs(st);
}

function renderDreDetalhes(data) {
  if (!data || !data.length) return '<tr class="empty-row"><td colspan="7">Nenhum lancamento no periodo</td></tr>';
  return data.map(f => `<tr>
    <td>${f.id}</td>
    <td>${escapeHtml(f.tipo)}</td>
    <td>${escapeHtml(f.descricao || '-')}</td>
    <td>${dreBucketTag(f.bucket)}</td>
    <td>${escapeHtml(f.pessoa || '-')}</td>
    <td class="${Number(f.valor) < 0 ? 'text-danger' : ''}">${formatCurrency(f.valor)}</td>
    <td>${formatDate(f.data)}</td>
  </tr>`).join('');
}

function renderFinanceiroRows(data, isPagar) {
  const pagar = isPagar ?? ((pageState.financeiro.tab || 'pagar') === 'pagar');
  if (!data.length) return '<tr class="empty-row"><td colspan="8">Nenhum registro encontrado</td></tr>';
  return data.map(f => {
    const pessoa = pagar ? (f.fornecedor_nome || '-') : (f.cliente_nome || '-');
    const vencido = f.status === 'Pendente' && f.data_vencimento && String(f.data_vencimento).slice(0, 10) < hojeLocalIso();
    return `<tr>
      <td>${f.id}</td>
      <td>${escapeHtml(f.descricao || '-')}</td>
      <td>${escapeHtml(pessoa)}</td>
      <td>${escapeHtml(f.categoria || '-')}</td>
      <td>${formatCurrency(f.valor)}</td>
      <td>${formatDate(f.data_vencimento)}</td>
      <td><span class="status-badge ${vencido ? 'cancelada' : statusClass(f.status)}">${vencido ? 'Vencido' : f.status}</span></td>
      <td class="actions-cell">
        ${f.status !== 'Pago' ? `<button class="btn-icon view" onclick="pagarFinanceiro(${f.id})" title="Marcar como pago"><i class="fas fa-check"></i></button>` : ''}
        <button class="btn-icon edit" onclick="showFinanceiroForm(${f.id})"><i class="fas fa-edit"></i></button>
        <button class="btn-icon delete" onclick="deleteFinanceiro(${f.id})"><i class="fas fa-trash"></i></button>
      </td></tr>`;
  }).join('');
}

async function loadFinanceiro() {
  const st = pageState.financeiro;
  const isPagar = (st.tab || 'pagar') === 'pagar';
  const result = await API.financeiro.list({ search: st.search, page: st.page, limit: st.limit, tipo: finTabTipo() });
  document.getElementById('table-body').innerHTML = renderFinanceiroRows(result.data, isPagar);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadFinanceiro();
  });
  document.querySelector('.toolbar-info').textContent = `${isPagar ? 'Contas a pagar' : 'Contas a receber'}: ${result.total}`;
}

async function showFinanceiroForm(id) {
  const isPagar = (pageState.financeiro.tab || 'pagar') === 'pagar';
  let data = {};
  if (id) data = await API.financeiro.get(id);
  const tipoFixo = data.tipo || (isPagar ? 'Despesa' : 'Receita');
  const [clientes, fornecedores] = await Promise.all([API.clientes.all(), API.fornecedores.all()]);
  const pessoas = tipoFixo === 'Despesa' ? fornecedores : clientes;
  const pessoaField = tipoFixo === 'Despesa' ? 'fornecedor_id' : 'cliente_id';
  const pessoaLabel = tipoFixo === 'Despesa' ? 'Fornecedor' : 'Cliente';
  const pessoaValue = data[pessoaField] || '';
  openModal(id ? 'Editar lançamento' : (tipoFixo === 'Despesa' ? 'Nova conta a pagar' : 'Nova conta a receber'), `
    <form id="entity-form">
      <input type="hidden" name="tipo" value="${tipoFixo}">
      <div class="form-group"><label>Descrição *</label>
        <input name="descricao" value="${escapeHtml(data.descricao || '')}" required></div>
      <div class="form-row">
        <div class="form-group"><label>${pessoaLabel}</label>
          <select name="${pessoaField}"><option value="">Nenhum</option>
            ${pessoas.map(p => `<option value="${p.id}" ${pessoaValue == p.id ? 'selected' : ''}>${escapeHtml(p.nome)}</option>`).join('')}
          </select></div>
        <div class="form-group"><label>Categoria</label>
          <input name="categoria" value="${escapeHtml(data.categoria || '')}" placeholder="${tipoFixo === 'Despesa' ? 'Ex: Aluguel, energia' : 'Ex: Venda, serviço'}"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Valor *</label>
          <input name="valor" type="number" step="0.01" min="0" value="${data.valor || 0}" required></div>
        <div class="form-group"><label>Status</label>
          <select name="status">
            <option ${data.status === 'Pendente' || !data.status ? 'selected' : ''}>Pendente</option>
            <option ${data.status === 'Pago' ? 'selected' : ''}>Pago</option>
          </select></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Vencimento</label>
          <input name="data_vencimento" type="date" value="${toInputDate(data.data_vencimento)}"></div>
        <div class="form-group"><label>Pagamento</label>
          <input name="data_pagamento" type="date" value="${toInputDate(data.data_pagamento)}"></div>
      </div>
    </form>`,
    '<button class="btn btn-outline modal-close-btn">Cancelar</button><button class="btn btn-primary" id="entity-save">Salvar</button>');
  bindEntitySave(id, 'financeiro', renderFinanceiro, (body) => {
    body.valor = parseFloat(body.valor) || 0;
    body.cliente_id = body.cliente_id || null;
    body.fornecedor_id = body.fornecedor_id || null;
    if (body.status === 'Pago' && !body.data_pagamento) {
      body.data_pagamento = hojeLocalIso();
    }
  });
}

async function pagarFinanceiro(id) {
  if (!confirm('Marcar este lançamento como pago?')) return;
  try {
    const data = await API.financeiro.get(id);
    data.status = 'Pago';
    data.data_pagamento = data.data_pagamento || hojeLocalIso();
    await API.financeiro.update(id, data);
    showToast('Lançamento marcado como pago', 'success');
    renderFinanceiro();
  } catch (err) { showToast(err.message, 'error'); }
}

async function deleteFinanceiro(id) {
  if (!confirm('Deseja excluir este lançamento?')) return;
  try {
    await API.financeiro.delete(id);
    showToast('Lançamento excluído', 'success'); renderFinanceiro();
  } catch (err) { showToast(err.message, 'error'); }
}

// ===================== HISTÓRICO DE VENDAS =====================
async function renderHistoricoVendas() {
  const st = pageState['historico-vendas'];
  const result = await API.vendas.list({ search: st.search, page: st.page, limit: st.limit });
  document.getElementById('content').innerHTML = `
    ${pageHeader('Histórico de vendas', 'Dashboard / Histórico de vendas')}
    ${renderTableToolbar(st.search, `Total de vendas: ${result.total}`, '')}
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr><th>#</th><th>Cliente</th><th>Total</th><th>Desconto</th><th>Pagamento</th><th>Status</th><th>NFC-e</th><th>Vendedor</th><th>Data</th><th>Acoes</th></tr></thead>
        <tbody id="table-body">${renderVendasRows(result.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindTableEvents('historico-vendas', result, loadHistoricoVendas);
}

function renderVendasRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="10">Nenhum registro encontrado</td></tr>';
  return data.map(v => `<tr>
    <td>${v.id}</td><td>${escapeHtml(v.cliente_nome || 'Avulso')}</td><td>${formatCurrency(v.total)}</td>
    <td>${formatCurrency(v.desconto)}</td><td>${escapeHtml(v.forma_pagamento || '-')}</td>
    <td><span class="status-badge ${statusClass(v.status)}">${escapeHtml(v.status)}</span></td>
    <td>${v.nfce_status ? nfceStatusBadge(v.nfce_status) : '<span class="muted">-</span>'}</td>
    <td>${escapeHtml(v.usuario_nome || '-')}</td>
    <td>${formatDateTime(v.criado_em)}</td>
    <td class="actions-cell">
      <button class="btn-icon view" onclick="viewVenda(${v.id})" title="Detalhes"><i class="fas fa-eye"></i></button>
      <button class="btn-icon print" onclick="printCupom(${v.id})" title="Cupom / DANFE"><i class="fas fa-print"></i></button>
      ${v.status !== 'Cancelada' && (!v.nfce_status || ['erro','rejeitada'].includes(v.nfce_status)) ? `<button class="btn-icon edit" onclick="emitirNfceVenda(${v.id})" title="Emitir NFC-e"><i class="fas fa-file-invoice"></i></button>` : ''}
      ${v.status !== 'Cancelada' ? `<button class="btn-icon delete" onclick="cancelarVenda(${v.id})" title="Cancelar"><i class="fas fa-ban"></i></button>` : ''}
    </td>
  </tr>`).join('');
}

async function loadHistoricoVendas() {
  const st = pageState['historico-vendas'];
  const result = await API.vendas.list({ search: st.search, page: st.page, limit: st.limit });
  document.getElementById('table-body').innerHTML = renderVendasRows(result.data);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadHistoricoVendas();
  });
  document.querySelector('.toolbar-info').textContent = `Total de vendas: ${result.total}`;
}

async function viewVenda(id) {
  const v = await API.vendas.get(id);
  const n = v.nfce;
  openModal(`Venda #${v.id}`, `
    <p><strong>Cliente:</strong> ${escapeHtml(v.cliente_nome || 'Avulso')}</p>
    <p><strong>Total:</strong> ${formatCurrency(v.total)} | <strong>Desconto:</strong> ${formatCurrency(v.desconto)}</p>
    <p><strong>Pagamento:</strong> ${escapeHtml(v.forma_pagamento || '-')} | <strong>Data:</strong> ${formatDateTime(v.criado_em)}</p>
    <p><strong>Status:</strong> ${escapeHtml(v.status || '-')}${v.troco ? ` | <strong>Troco:</strong> ${formatCurrency(v.troco)}` : ''}</p>
    ${n ? `<div class="nfce-box">
      <p><strong>NFC-e</strong> ${nfceStatusBadge(n.status)} ${n.simulacao ? '<small class="muted">simulacao</small>' : ''}</p>
      <p>Numero ${n.numero || '-'} Serie ${n.serie || '-'} · ${escapeHtml(n.ambiente || '')}</p>
      <p>Protocolo: ${escapeHtml(n.protocolo || '-')}</p>
      <p class="nfce-chave">${chaveFormatada(n.chave)}</p>
      ${n.motivo ? `<p class="muted">${escapeHtml(n.motivo)}</p>` : ''}
    </div>` : '<p class="muted">Sem NFC-e nesta venda.</p>'}
    <table class="data-table" style="margin-top:12px">
      <thead><tr><th>Produto</th><th>Qtd</th><th>Preço</th><th>Subtotal</th></tr></thead>
      <tbody>${(v.itens || []).map(i => `<tr><td>${escapeHtml(i.produto_nome)}</td><td>${i.quantidade}</td><td>${formatCurrency(i.preco_unitario)}</td><td>${formatCurrency(i.subtotal)}</td></tr>`).join('')}
      </tbody></table>`,
    `<button class="btn btn-outline modal-close-btn">Fechar</button>
     <button class="btn btn-primary" id="venda-print">Imprimir</button>
     ${n?.xml !== undefined || n?.chave ? `<a class="btn btn-teal" id="venda-xml" href="/api/vendas/${id}/nfce.xml" target="_blank">XML</a>` : ''}
     ${v.status !== 'Cancelada' && (!n || ['erro','rejeitada'].includes(n.status)) ? '<button class="btn btn-success" id="venda-nfce">Emitir NFC-e</button>' : ''}
     ${v.status !== 'Cancelada' ? '<button class="btn btn-danger" id="venda-cancel">Cancelar venda</button>' : ''}`);
  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.getElementById('venda-print').onclick = () => { closeModal(); printCupom(id); };
  const nfceBtn = document.getElementById('venda-nfce');
  if (nfceBtn) nfceBtn.onclick = () => { closeModal(); emitirNfceVenda(id); };
  const cancelBtn = document.getElementById('venda-cancel');
  if (cancelBtn) cancelBtn.onclick = () => { closeModal(); cancelarVenda(id); };
}

async function emitirNfceVenda(id) {
  try {
    const r = await API.nfce.emitir(id);
    showToast(r.message || 'NFC-e processada', r.nfce?.status === 'autorizada' ? 'success' : 'error');
    renderHistoricoVendas();
  } catch (err) { showToast(err.message, 'error'); }
}

async function cancelarVenda(id) {
  if (!confirm('Deseja cancelar esta venda? O estoque será devolvido.')) return;
  try {
    await API.vendas.cancelar(id);
    showToast('Venda cancelada', 'success');
    renderHistoricoVendas();
  } catch (err) { showToast(err.message, 'error'); }
}

// ===================== RELATÓRIO =====================
function relatorioDefaultRange(periodo) {
  const to = new Date();
  const from = new Date();
  if (periodo === 'hoje') { /* same day */ }
  else if (periodo === '7dias') from.setDate(from.getDate() - 6);
  else if (periodo === '30dias') from.setDate(from.getDate() - 29);
  else if (periodo === 'ano') from.setMonth(0, 1);
  else from.setDate(1);
  const iso = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  return { de: iso(from), ate: iso(to) };
}

function relatorioKpi(titulo, valor, sub, icon, color) {
  return `
    <div class="rep-kpi">
      <div class="rep-kpi-body">
        <h4>${titulo}</h4>
        <div class="rep-kpi-value">${valor}</div>
        <span>${sub}</span>
      </div>
      <div class="rep-kpi-icon ${color}"><i class="fas ${icon}"></i></div>
    </div>`;
}

function relatorioLineChart(dados) {
  const w = 640, h = 260, padL = 48, padR = 16, padT = 16, padB = 36;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;
  const max = Math.max(...dados.map(d => Math.max(d.receita || 0, d.lucro || 0)), 1);
  const step = innerW / Math.max(dados.length - 1, 1);
  const y = (v) => padT + innerH - (v / max) * innerH;
  const x = (i) => padL + i * step;
  const path = (key) => dados.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d[key] || 0).toFixed(1)}`).join(' ');
  const ticks = 5;
  const grid = Array.from({ length: ticks + 1 }, (_, i) => {
    const val = max * (1 - i / ticks);
    const gy = padT + (innerH / ticks) * i;
    return `<line x1="${padL}" y1="${gy}" x2="${w - padR}" y2="${gy}" stroke="#D8E3DF" stroke-dasharray="4 4"/>
      <text x="${padL - 8}" y="${gy + 4}" text-anchor="end" fill="#5F706E" font-size="11">${val.toFixed(2).replace('.', ',')}</text>`;
  }).join('');
  const labels = dados.map((d, i) => {
    if (dados.length > 16 && i % Math.ceil(dados.length / 8) !== 0 && i !== dados.length - 1) return '';
    const lab = String(d.dia || '').slice(8, 10) + '/' + String(d.dia || '').slice(5, 7);
    return `<text x="${x(i)}" y="${h - 10}" text-anchor="middle" fill="#5F706E" font-size="10">${lab}</text>`;
  }).join('');
  if (!dados.length) return '<div class="rep-empty">Sem dados no período</div>';
  return `<svg class="rep-line-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${grid}
    <path d="${path('receita')}" fill="none" stroke="#138761" stroke-width="2.5"/>
    <path d="${path('lucro')}" fill="none" stroke="#2563EB" stroke-width="2.5"/>
    ${dados.map((d, i) => `<circle cx="${x(i)}" cy="${y(d.receita || 0)}" r="3" fill="#138761"/>`).join('')}
    ${labels}
  </svg>
  <div class="rep-legend"><span class="leg-green"></span> Receita <span class="leg-blue"></span> Lucro</div>`;
}

function relatorioDonut(formas) {
  const total = formas.reduce((s, f) => s + (f.total || 0), 0);
  if (!total) return '<div class="rep-empty">Sem vendas no período</div>';
  const colors = ['#43A047', '#1E88E5', '#FB8C00', '#8E24AA', '#E53935', '#00838F'];
  let acc = 0;
  const r = 70, c = 2 * Math.PI * r;
  const rings = formas.map((f, i) => {
    const pct = f.total / total;
    const dash = pct * c;
    const gap = c - dash;
    const offset = c * 0.25 - acc * c;
    acc += pct;
    return `<circle cx="90" cy="90" r="${r}" fill="none" stroke="${colors[i % colors.length]}"
      stroke-width="28" stroke-dasharray="${dash} ${gap}" stroke-dashoffset="${offset}"></circle>`;
  }).join('');
  const legend = formas.map((f, i) => `
    <div><span class="dot" style="background:${colors[i % colors.length]}"></span>
      ${escapeHtml(f.forma)} · ${formatCurrency(f.total)}</div>`).join('');
  return `<div class="rep-donut-wrap">
    <svg viewBox="0 0 180 180" class="rep-donut">${rings}</svg>
    <div class="rep-donut-legend">${legend}</div>
  </div>`;
}

async function renderRelatorio() {
  const st = pageState.relatorio;
  st.periodo = st.periodo || 'mes';
  if (!st.de || !st.ate) {
    const range = relatorioDefaultRange(st.periodo);
    st.de = range.de;
    st.ate = range.ate;
  }
  const r = await API.relatorio({ periodo: st.periodo, de: st.de, ate: st.ate });
  const presets = [
    ['hoje', 'Hoje'], ['7dias', '7 dias'], ['30dias', '30 dias'], ['mes', 'Mes'], ['ano', 'Ano']
  ];

  document.getElementById('content').innerHTML = `
    <div class="rep-head">
      <div>
        <h2>Relatorio geral</h2>
        <p>Visao ampla para escolher quais graficos devem ficar no sistema.</p>
      </div>
      <div class="rep-filters">
        <div class="rep-presets">
          ${presets.map(([k, lab]) => `<button class="rep-preset ${st.periodo === k ? 'active' : ''}" data-periodo="${k}">${lab}</button>`).join('')}
        </div>
        <div class="rep-dates">
          <input type="date" id="rep-de" value="${st.de}">
          <span>ate</span>
          <input type="date" id="rep-ate" value="${st.ate}">
          <button class="btn btn-primary" id="rep-atualizar">Atualizar</button>
        </div>
      </div>
    </div>
    <div class="rep-kpis">
      ${relatorioKpi('Receita', formatCurrency(r.receita), `${r.vendas_ativas} vendas ativas`, 'fa-money-bill', 'green')}
      ${relatorioKpi('Lucro', formatCurrency(r.lucro), `Ticket medio ${formatCurrency(r.ticket_medio)}`, 'fa-chart-line', 'blue')}
      ${relatorioKpi('Itens vendidos', String(r.itens_vendidos || 0), 'Quantidade somada no periodo', 'fa-shopping-cart', 'purple')}
      ${relatorioKpi('Crediario aberto', formatCurrency(r.crediario_aberto), `Vencido ${formatCurrency(r.crediario_vencido)}`, 'fa-users', 'red')}
      ${relatorioKpi('Estoque', formatCurrency(r.estoque_valor), `${r.estoque_alertas || 0} produtos em alerta`, 'fa-box', 'teal')}
      ${relatorioKpi('Suprimentos', formatCurrency(r.suprimentos), `Sangrias ${formatCurrency(r.sangrias)}`, 'fa-donate', 'green')}
      ${relatorioKpi('Ordens abertas', String(r.ordens_abertas || 0), `${r.ordens_finalizadas || 0} finalizadas`, 'fa-tools', 'orange')}
      ${relatorioKpi('Alertas', String(r.alertas || 0), 'Produtos mais urgentes no estoque', 'fa-exclamation-triangle', 'orange')}
    </div>
    <div class="rep-charts">
      <div class="card">
        <h3>Receita e lucro por dia</h3>
        <p class="muted">Grafico principal para acompanhar o periodo selecionado</p>
        ${relatorioLineChart(r.porDia || [])}
      </div>
      <div class="card">
        <h3>Formas de pagamento</h3>
        <p class="muted">Participacao na receita</p>
        ${relatorioDonut(r.formasPagamento || [])}
      </div>
    </div>
    <div class="dashboard-grid">
      <div class="card report-section">
        <h3>Produtos mais vendidos</h3>
        <table class="report-table">
          <thead><tr><th>Produto</th><th>Qtd</th><th>Total</th></tr></thead>
          <tbody>${r.produtosMaisVendidos.length ? r.produtosMaisVendidos.map(p => `
            <tr><td>${escapeHtml(p.nome)}</td><td>${p.qtd}</td><td>${formatCurrency(p.total)}</td></tr>
          `).join('') : '<tr><td colspan="3">Sem dados</td></tr>'}
          </tbody>
        </table>
      </div>
      <div class="card report-section">
        <h3>Top clientes</h3>
        <table class="report-table">
          <thead><tr><th>Cliente</th><th>Compras</th><th>Total</th></tr></thead>
          <tbody>${r.clientesTop.length ? r.clientesTop.map(c => `
            <tr><td>${escapeHtml(c.nome)}</td><td>${c.qtd}</td><td>${formatCurrency(c.total)}</td></tr>
          `).join('') : '<tr><td colspan="3">Sem dados</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>`;

  document.querySelectorAll('.rep-preset').forEach(btn => {
    btn.onclick = () => {
      st.periodo = btn.dataset.periodo;
      const range = relatorioDefaultRange(st.periodo);
      st.de = range.de;
      st.ate = range.ate;
      renderRelatorio();
    };
  });
  document.getElementById('rep-atualizar').onclick = () => {
    st.de = document.getElementById('rep-de').value;
    st.ate = document.getElementById('rep-ate').value;
    st.periodo = 'custom';
    renderRelatorio();
  };
}

// ===================== CONFIGURAÇÕES =====================
async function renderConfiguracoes() {
  const cfg = await API.config.get();
  const ufs = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];
  document.getElementById('content').innerHTML = `
    ${pageHeader('Configurações', 'Dashboard / Configurações')}
    <form id="empresa-form" class="card empresa-card">
      <div class="empresa-head">
        <i class="fas fa-building"></i>
        <div>
          <h3>Editar empresa</h3>
          <p class="muted">Atualize dados da loja, logo e contatos.</p>
        </div>
      </div>
      <div class="empresa-logo-row">
        <div class="empresa-logo-wrap">
          <img id="empresa-logo-preview" class="empresa-logo ${cfg.empresa_logo ? '' : 'hidden'}" src="${escapeHtml(cfg.empresa_logo || '')}" alt="">
          <div id="empresa-logo-placeholder" class="empresa-logo empresa-logo-ph ${cfg.empresa_logo ? 'hidden' : ''}"><i class="fas fa-store"></i></div>
          <label class="empresa-logo-btn" for="empresa-logo-file" title="Trocar logo"><i class="fas fa-camera"></i></label>
          <input type="file" id="empresa-logo-file" accept="image/png,image/jpeg" class="hidden">
          <input type="hidden" name="logo" id="empresa-logo-value" value="${escapeHtml(cfg.empresa_logo || '')}">
        </div>
        <div>
          <strong>Logo da loja</strong>
          <p class="muted">PNG ou JPG<br>Maximo de 2MB</p>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Nome da loja</label><input name="nome" value="${escapeHtml(cfg.empresa_nome || '')}" placeholder="Sistema de gestão empresarial ERP ISAC"></div>
        <div class="form-group"><label>Telefone</label><input name="telefone" value="${escapeHtml(cfg.empresa_telefone || '')}" placeholder="(00) 00000-0000"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>WhatsApp da loja</label><input name="whatsapp" value="${escapeHtml(cfg.empresa_whatsapp || '')}" placeholder="(00) 00000-0000"></div>
        <div class="form-group"><label>E-mail</label><input name="email" type="email" value="${escapeHtml(cfg.empresa_email || '')}" placeholder="email@exemplo.com"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Instagram</label><input name="instagram" value="${escapeHtml(cfg.empresa_instagram || '')}" placeholder="@instagram"></div>
        <div class="form-group"><label>Site da loja</label>
          <div class="input-with-action">
            <input value="${location.origin}/loja" readonly>
            <a class="btn-icon-square" href="/loja" target="_blank" title="Abrir vitrine"><i class="fas fa-external-link-alt"></i></a>
          </div>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Cidade</label><input name="cidade" value="${escapeHtml(cfg.empresa_cidade || '')}" placeholder="Informe a cidade"></div>
        <div class="form-group"><label>Estado</label><input name="estado" value="${escapeHtml(cfg.empresa_estado || '')}" placeholder="Informe o estado"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Endereco</label><input name="endereco" value="${escapeHtml(cfg.empresa_endereco || '')}" placeholder="Endereco completo"></div>
        <div class="form-group"><label>CNPJ</label><input name="cnpj" value="${escapeHtml(cfg.empresa_cnpj || '')}" placeholder="Informe o CNPJ"></div>
      </div>
      <div class="empresa-actions">
        <button type="submit" class="btn btn-success"><i class="fas fa-save"></i> Salvar empresa</button>
      </div>
    </form>
    <form id="config-form">
      <div class="card">
        <h3>Cupom fiscal</h3>
        <div class="form-group"><label>Título</label><input name="cupom_titulo" value="${escapeHtml(cfg.cupom_titulo || '')}"></div>
        <div class="form-group"><label>Cabeçalho</label><textarea name="cupom_cabecalho" rows="3">${escapeHtml(cfg.cupom_cabecalho || '')}</textarea></div>
        <div class="form-group"><label>Rodapé</label><textarea name="cupom_rodape" rows="2">${escapeHtml(cfg.cupom_rodape || '')}</textarea></div>
      </div>
      <div class="card">
        <h3>PDV</h3>
        <div class="form-group">
          <label class="check-label"><input type="checkbox" id="cfg-perguntar" ${cfg.perguntar_quantidade === '1' ? 'checked' : ''}> Perguntar quantidade ao adicionar produto</label>
        </div>
        <div class="form-row form-row-3">
          <div class="form-group"><label>Taxa cartão crédito (%)</label><input name="taxa_credito" type="number" step="0.01" value="${escapeHtml(cfg.taxa_credito || '0')}"></div>
          <div class="form-group"><label>Taxa cartão débito (%)</label><input name="taxa_debito" type="number" step="0.01" value="${escapeHtml(cfg.taxa_debito || '0')}"></div>
          <div class="form-group"><label>Taxa PIX (%)</label><input name="taxa_pix" type="number" step="0.01" value="${escapeHtml(cfg.taxa_pix || '0')}"></div>
        </div>
        <p class="muted">As taxas da operadora sao descontadas do valor liquido no Financeiro. O cliente paga o total da venda, sem acrescimo.</p>
        <h4 style="margin:16px 0 8px">Chave PIX</h4>
        <p class="muted">Ao finalizar a venda com PIX, o PDV gera o QR Code (copia e cola) com o valor da venda.</p>
        <div class="form-group"><label>Chave PIX</label>
          <input name="pix_chave" value="${escapeHtml(cfg.pix_chave || '')}" placeholder="CPF, CNPJ, e-mail, celular ou chave aleatoria"></div>
        <div class="form-row">
          <div class="form-group"><label>Nome no PIX</label><input name="pix_nome" value="${escapeHtml(cfg.pix_nome || '')}" placeholder="${escapeHtml(cfg.empresa_nome || 'Nome da loja')}"></div>
          <div class="form-group"><label>Cidade no PIX</label><input name="pix_cidade" value="${escapeHtml(cfg.pix_cidade || '')}" placeholder="${escapeHtml(cfg.empresa_cidade || cfg.nfce_municipio || 'Cidade')}"></div>
        </div>
      </div>
      <div class="card">
        <h3>NFC-e</h3>
        <p class="muted">Credencie a empresa na SEFAZ, obtenha o CSC (token + ID) e o certificado digital A1 (.pfx). Homologacao primeiro; so va para producao apos testes.</p>
        ${cfg.nfce_pronta === '1'
          ? '<p class="nfce-ok">Pronta para transmitir a SEFAZ.</p>'
          : `<p class="nfce-warn">Pendencias: ${escapeHtml(cfg.nfce_pronta_erros || 'preencha os dados fiscais')}</p>`}
        <div class="form-group">
          <label class="check-label"><input type="checkbox" id="cfg-nfce" ${cfg.nfce_habilitada === '1' ? 'checked' : ''}> Habilitar NFC-e</label>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Ambiente</label>
            <select name="nfce_ambiente">
              <option value="homologacao" ${cfg.nfce_ambiente !== 'producao' ? 'selected' : ''}>Homologacao</option>
              <option value="producao" ${cfg.nfce_ambiente === 'producao' ? 'selected' : ''}>Producao</option>
            </select></div>
          <div class="form-group"><label>UF</label>
            <select name="nfce_uf">${ufs.map(u => `<option ${cfg.nfce_uf === u ? 'selected' : ''}>${u}</option>`).join('')}</select></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>CNPJ</label><input name="nfce_cnpj" value="${escapeHtml(cfg.nfce_cnpj || '')}" placeholder="00.000.000/0000-00"></div>
          <div class="form-group"><label>Inscricao estadual</label><input name="nfce_ie" value="${escapeHtml(cfg.nfce_ie || '')}"></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Razao social</label><input name="nfce_razao_social" value="${escapeHtml(cfg.nfce_razao_social || '')}"></div>
          <div class="form-group"><label>Nome fantasia</label><input name="nfce_nome_fantasia" value="${escapeHtml(cfg.nfce_nome_fantasia || '')}"></div>
        </div>
        <div class="form-group"><label>Logradouro</label><input name="nfce_logradouro" value="${escapeHtml(cfg.nfce_logradouro || '')}"></div>
        <div class="form-row-3">
          <div class="form-group"><label>Numero</label><input name="nfce_numero" value="${escapeHtml(cfg.nfce_numero || '')}"></div>
          <div class="form-group"><label>Bairro</label><input name="nfce_bairro" value="${escapeHtml(cfg.nfce_bairro || '')}"></div>
          <div class="form-group"><label>CEP</label><input name="nfce_cep" value="${escapeHtml(cfg.nfce_cep || '')}"></div>
        </div>
        <div class="form-row-3">
          <div class="form-group"><label>Municipio</label><input name="nfce_municipio" value="${escapeHtml(cfg.nfce_municipio || '')}"></div>
          <div class="form-group"><label>Codigo IBGE</label><input name="nfce_codigo_municipio" value="${escapeHtml(cfg.nfce_codigo_municipio || '')}" placeholder="2410306"></div>
          <div class="form-group"><label>Telefone</label><input name="nfce_telefone" value="${escapeHtml(cfg.nfce_telefone || '')}"></div>
        </div>
        <div class="form-row-3">
          <div class="form-group"><label>CRT</label>
            <select name="nfce_crt">
              <option value="1" ${cfg.nfce_crt !== '3' && cfg.nfce_crt !== '2' ? 'selected' : ''}>1 - Simples Nacional</option>
              <option value="2" ${cfg.nfce_crt === '2' ? 'selected' : ''}>2 - Simples excesso</option>
              <option value="3" ${cfg.nfce_crt === '3' ? 'selected' : ''}>3 - Regime normal</option>
            </select></div>
          <div class="form-group"><label>Serie NFC-e</label><input name="nfce_serie" type="number" min="1" value="${escapeHtml(cfg.nfce_serie || '1')}"></div>
          <div class="form-group"><label>Ultimo numero</label><input name="nfce_numero_atual" type="number" min="0" value="${escapeHtml(cfg.nfce_numero_atual || '0')}" readonly title="Controlado pelo sistema"></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>CSC ID</label><input name="nfce_csc_id" value="${escapeHtml(cfg.nfce_csc_id || '')}" placeholder="ID do token SEFAZ"></div>
          <div class="form-group"><label>CSC token</label><input name="nfce_csc_token" type="password" placeholder="${cfg.nfce_csc_token === '1' ? 'Token ja salvo (deixe em branco para manter)' : 'Token CSC'}" autocomplete="new-password"></div>
        </div>
        <div class="form-group"><label>Certificado A1 (.pfx)</label>
          <input type="file" id="cfg-pfx" accept=".pfx,.p12">
          <input type="hidden" name="nfce_certificado_pfx" id="cfg-pfx-b64" value="">
          <small class="muted">${cfg.nfce_certificado_nome ? `Atual: ${escapeHtml(cfg.nfce_certificado_nome)} validade ${escapeHtml(cfg.nfce_certificado_validade || '-')}` : 'Nenhum certificado enviado'}</small>
        </div>
        <div class="form-group"><label>Senha do certificado</label>
          <input name="nfce_certificado_senha" type="password" placeholder="${cfg.nfce_certificado_senha === '1' ? 'Senha ja salva (deixe em branco para manter)' : 'Senha do PFX'}" autocomplete="new-password"></div>
        <div class="form-group">
          <label class="check-label"><input type="checkbox" id="cfg-nfce-auto" ${cfg.nfce_emitir_automatico === '1' ? 'checked' : ''}> Emitir automaticamente ao finalizar no PDV (F7)</label>
        </div>
        <div class="form-group">
          <label class="check-label"><input type="checkbox" id="cfg-nfce-sim" ${cfg.nfce_simulacao === '1' ? 'checked' : ''}> Modo simulacao (nao transmite a SEFAZ; use para treinar o fluxo)</label>
        </div>
      </div>
      <div class="card">
        <h3>WhatsApp Business (Cloud API)</h3>
        <p class="muted">Ao mudar uma OS para Pronta para entrega, o sistema envia um modelo aprovado pela Meta somente aos clientes que autorizaram mensagens. Crie um modelo com 3 variáveis no corpo, nesta ordem: nome do cliente, número/aparelho da OS e valor.</p>
        <div class="form-group">
          <label class="check-label"><input type="checkbox" id="cfg-whatsapp" ${cfg.whatsapp_habilitado === '1' ? 'checked' : ''}> Enviar automaticamente aviso de OS pronta</label>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Phone Number ID</label><input name="whatsapp_phone_number_id" value="${escapeHtml(cfg.whatsapp_phone_number_id || '')}" placeholder="ID do número no WhatsApp Manager"></div>
          <div class="form-group"><label>Nome do modelo aprovado</label><input name="whatsapp_template_name" value="${escapeHtml(cfg.whatsapp_template_name || 'os_pronta')}" placeholder="os_pronta"></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Idioma do modelo</label><input name="whatsapp_template_language" value="${escapeHtml(cfg.whatsapp_template_language || 'pt_BR')}" placeholder="pt_BR"></div>
          <div class="form-group"><label>Token de acesso permanente</label>
            <input name="whatsapp_access_token" type="password" placeholder="${cfg.whatsapp_access_token === '1' ? 'Token já salvo (deixe em branco para manter)' : 'Token da Meta'}" autocomplete="new-password">
          </div>
        </div>
        <p class="muted">${cfg.whatsapp_configurada === '1' ? 'Credenciais e modelo informados.' : 'Preencha as credenciais da Meta e salve para habilitar o envio. O token não é exibido após salvar.'}</p>
      </div>
      <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Salvar configurações</button>
    </form>
    <div class="zona-critica">
      <div class="zona-critica-info">
        <div class="zona-critica-icon"><i class="fas fa-exclamation-triangle"></i></div>
        <div>
          <h3>Zona critica</h3>
          <p>Apaga vendas, clientes, produtos, usuarios, configuracoes e imagens. Os dados da empresa serao preservados quando existirem.</p>
        </div>
      </div>
      <button type="button" class="btn-zona-critica" id="btn-apagar-banco"><i class="fas fa-trash"></i> Apagar banco de dados</button>
    </div>`;
  document.getElementById('empresa-logo-file').onchange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { showToast('Logo deve ter no maximo 2MB', 'error'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      document.getElementById('empresa-logo-value').value = reader.result;
      const preview = document.getElementById('empresa-logo-preview');
      preview.src = reader.result;
      preview.classList.remove('hidden');
      document.getElementById('empresa-logo-placeholder')?.classList.add('hidden');
    };
    reader.readAsDataURL(file);
  };
  document.getElementById('empresa-form').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const saved = await API.empresa.save(Object.fromEntries(fd));
      aplicarEmpresa(saved);
      showToast('Empresa salva', 'success');
    } catch (err) { showToast(err.message, 'error'); }
  };
  document.getElementById('cfg-pfx').onchange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { document.getElementById('cfg-pfx-b64').value = String(reader.result || ''); };
    reader.readAsDataURL(file);
  };
  document.getElementById('config-form').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = Object.fromEntries(fd);
    body.perguntar_quantidade = document.getElementById('cfg-perguntar').checked ? '1' : '0';
    body.nfce_habilitada = document.getElementById('cfg-nfce').checked ? '1' : '0';
    body.nfce_emitir_automatico = document.getElementById('cfg-nfce-auto').checked ? '1' : '0';
    body.nfce_simulacao = document.getElementById('cfg-nfce-sim').checked ? '1' : '0';
    body.whatsapp_habilitado = document.getElementById('cfg-whatsapp').checked ? '1' : '0';
    if (!body.nfce_csc_token) delete body.nfce_csc_token;
    if (!body.nfce_certificado_senha) delete body.nfce_certificado_senha;
    if (!body.nfce_certificado_pfx) delete body.nfce_certificado_pfx;
    if (!body.whatsapp_access_token) delete body.whatsapp_access_token;
    try {
      const saved = await API.config.save(body);
      erpConfig = { ...erpConfig, ...saved };
      showToast('Configurações salvas', 'success');
      renderConfiguracoes();
    } catch (err) { showToast(err.message, 'error'); }
  };
  document.getElementById('btn-apagar-banco').onclick = () => showApagarBanco();
}

function showApagarBanco() {
  openModal('Zona critica', `
    <p class="zona-critica-warn">Esta acao apaga vendas, clientes, produtos, usuarios, configuracoes e imagens. Nao da para desfazer.</p>
    <p class="muted" style="margin-bottom:14px">Os dados da empresa serao preservados quando existirem. O administrador logado sera recriado para voce entrar de novo.</p>
    <div class="form-group"><label>Digite APAGAR para confirmar</label>
      <input id="apagar-confirmar" autocomplete="off" placeholder="APAGAR"></div>
    <div class="form-group"><label>Senha do administrador</label>
      <input id="apagar-senha" type="password" autocomplete="current-password"></div>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button>
     <button class="btn btn-danger" id="apagar-banco-ok"><i class="fas fa-trash"></i> Apagar banco de dados</button>`);
  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.getElementById('apagar-banco-ok').onclick = async () => {
    const confirmar = document.getElementById('apagar-confirmar').value;
    const senha = document.getElementById('apagar-senha').value;
    if (String(confirmar || '').trim().toUpperCase() !== 'APAGAR') {
      showToast('Digite APAGAR para confirmar', 'error');
      return;
    }
    if (!senha) { showToast('Informe a senha do administrador', 'error'); return; }
    const btn = document.getElementById('apagar-banco-ok');
    btn.disabled = true;
    try {
      await API.config.apagarBanco({
        confirmar,
        senha,
        usuario_id: currentUser && currentUser.id
      });
      closeModal();
      showToast('Banco de dados apagado', 'success');
      currentUser = null;
      localStorage.removeItem('erp_user');
      document.getElementById('app').classList.add('hidden');
      document.getElementById('login-screen').classList.remove('hidden');
      document.getElementById('ai-chat')?.classList.add('hidden');
      document.getElementById('ai-chat-panel')?.classList.add('hidden');
    } catch (err) {
      showToast(err.message, 'error');
      btn.disabled = false;
    }
  };
}

function contadorPeriodoParams(st) {
  st.periodo = st.periodo || 'mes';
  if (!st.de || !st.ate) {
    const range = relatorioDefaultRange(st.periodo);
    st.de = range.de;
    st.ate = range.ate;
  }
  const p = { periodo: st.periodo, de: st.de, ate: st.ate };
  if (st.search) p.search = st.search;
  if (st.status) p.status = st.status;
  if (st.page) p.page = st.page;
  if (st.limit) p.limit = st.limit;
  return p;
}

function contadorFiltrosHtml(st, extra = '') {
  const presets = [['hoje', 'Hoje'], ['7dias', '7 dias'], ['30dias', '30 dias'], ['mes', 'Mes'], ['ano', 'Ano']];
  return `
    <div class="contador-filters">
      <div class="rep-presets">
        ${presets.map(([k, lab]) => `<button type="button" class="rep-preset ${st.periodo === k ? 'active' : ''}" data-periodo="${k}">${lab}</button>`).join('')}
      </div>
      <div class="form-group"><label>De</label><input type="date" id="cnt-de" value="${st.de || ''}"></div>
      <div class="form-group"><label>Ate</label><input type="date" id="cnt-ate" value="${st.ate || ''}"></div>
      ${extra}
      <button type="button" class="btn btn-primary" id="cnt-atualizar">Atualizar</button>
    </div>`;
}

function bindContadorFiltros(pageKey, extraRead) {
  const st = pageState[pageKey];
  document.querySelectorAll('.rep-preset').forEach(btn => {
    btn.onclick = () => {
      st.periodo = btn.dataset.periodo;
      const range = relatorioDefaultRange(st.periodo);
      st.de = range.de; st.ate = range.ate; st.page = 1;
      renderPage();
    };
  });
  document.getElementById('cnt-atualizar').onclick = () => {
    st.de = document.getElementById('cnt-de').value;
    st.ate = document.getElementById('cnt-ate').value;
    st.periodo = 'custom';
    st.page = 1;
    if (extraRead) extraRead(st);
    renderPage();
  };
}

async function baixarContadorUrl(url) {
  try {
    const response = await fetch(url, { credentials: 'same-origin' });
    if (!response.ok) {
      const text = await response.text();
      let data = {};
      try { data = text ? JSON.parse(text) : {}; } catch {}
      throw new Error(data.error || 'Falha ao baixar o arquivo do contador');
    }
    const blob = await response.blob();
    const disposition = response.headers.get('Content-Disposition') || '';
    const filename = disposition.match(/filename="([^"]+)"/i)?.[1] || 'relatorio-contador';
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
    showToast('Download iniciado', 'success');
  } catch (err) {
    showToast(err.message || 'Falha ao baixar o arquivo do contador', 'error');
  }
}

function contadorKpis(items) {
  const colors = ['blue', 'green', 'teal', 'orange', 'red', 'purple'];
  return `<div class="contador-kpis">${items.map((it, i) => `
    <div class="stat-card ${colors[i % colors.length]}"><h4>${it.label}</h4><div class="stat-value">${it.value}</div></div>
  `).join('')}</div>`;
}

async function renderContadorNfe() {
  const st = pageState['contador-nfe'];
  st.limit = st.limit || 15;
  st.page = st.page || 1;
  let result;
  try { result = await API.contador.nfe(contadorPeriodoParams(st)); }
  catch (err) {
    document.getElementById('content').innerHTML = `<div class="card"><p style="color:red">Erro: ${escapeHtml(err.message)}</p></div>`;
    return;
  }
  const r = result.resumo || {};
  document.getElementById('content').innerHTML = `
    ${pageHeader('Listar NFC-e emitidas', 'Dashboard / Contador / Listar NFC-e emitidas')}
    ${contadorFiltrosHtml(st, `
      <div class="form-group"><label>Status</label>
        <select id="cnt-status">
          <option value="">Todos</option>
          ${['autorizada','cancelada','pendente','rejeitada','erro'].map(s => `<option value="${s}" ${st.status === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label>Busca</label><input type="text" id="cnt-search" value="${escapeHtml(st.search || '')}" placeholder="Numero, chave, cliente"></div>
    `)}
    ${contadorKpis([
      { label: 'Notas', value: String(r.qtd || 0) },
      { label: 'Autorizadas', value: String(r.autorizadas || 0) },
      { label: 'Canceladas', value: String(r.canceladas || 0) },
      { label: 'Valor', value: formatCurrency(r.valor) }
    ])}
    <div class="toolbar">
      <span class="toolbar-info">${result.total} NFC-e no periodo ${result.de} a ${result.ate}</span>
      <div class="toolbar-spacer"></div>
      <button class="btn btn-teal" id="cnt-zip"><i class="fas fa-file-archive"></i> Baixar XML NFC-e (ZIP)</button>
    </div>
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr><th>#</th><th>Numero</th><th>Serie</th><th>Cliente</th><th>Chave</th><th>Status</th><th>Valor</th><th>Emissao</th><th>Acoes</th></tr></thead>
        <tbody id="table-body">${renderContadorNfeRows(result.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindContadorFiltros('contador-nfe', (s) => {
    s.status = document.getElementById('cnt-status').value;
    s.search = document.getElementById('cnt-search').value.trim();
  });
  document.getElementById('cnt-zip').onclick = () => baixarContadorUrl(API.contador.xmlZipUrl(contadorPeriodoParams(st)));
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; renderContadorNfe();
  });
}

function renderContadorNfeRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="9">Nenhuma NFC-e no periodo</td></tr>';
  return data.map(n => `<tr>
    <td>${n.id}</td>
    <td>${n.numero || '-'}</td>
    <td>${n.serie || '-'}</td>
    <td>${escapeHtml(n.cliente_nome || 'Avulso')}</td>
    <td class="nfce-chave">${chaveFormatada(n.chave)}</td>
    <td>${nfceStatusBadge(n.status)}</td>
    <td>${formatCurrency(n.venda_total)}</td>
    <td>${formatDateTime(n.dh_emi || n.criado_em)}</td>
    <td class="actions-cell">
      ${n.venda_id ? `<button class="btn-icon view" onclick="viewVenda(${n.venda_id})" title="Venda"><i class="fas fa-eye"></i></button>
      <button class="btn-icon print" onclick="printCupom(${n.venda_id})" title="DANFE"><i class="fas fa-print"></i></button>` : ''}
      ${n.tem_xml && n.venda_id ? `<a class="btn-icon view" href="/api/vendas/${n.venda_id}/nfce.xml" title="XML" download><i class="fas fa-file-code"></i></a>` : ''}
    </td>
  </tr>`).join('');
}

async function renderContadorCompras() {
  const st = pageState['contador-compras'];
  st.limit = st.limit || 15;
  st.page = st.page || 1;
  let result;
  try { result = await API.contador.compras(contadorPeriodoParams(st)); }
  catch (err) {
    document.getElementById('content').innerHTML = `<div class="card"><p style="color:red">Erro: ${escapeHtml(err.message)}</p></div>`;
    return;
  }
  const r = result.resumo || {};
  document.getElementById('content').innerHTML = `
    ${pageHeader('Relatorio de Compras', 'Dashboard / Contador / Relatorio de Compras')}
    ${contadorFiltrosHtml(st, `<div class="form-group"><label>Busca</label><input type="text" id="cnt-search" value="${escapeHtml(st.search || '')}" placeholder="Descricao, fornecedor"></div>`)}
    ${contadorKpis([
      { label: 'Lancamentos', value: String(r.qtd || 0) },
      { label: 'Total', value: formatCurrency(r.total) },
      { label: 'Pago', value: formatCurrency(r.pago) },
      { label: 'Pendente', value: formatCurrency(r.pendente) }
    ])}
    <div class="contador-mini">
      <div class="card"><h4>Por fornecedor</h4><ul>${(result.porFornecedor || []).map(f => `<li><span>${escapeHtml(f.fornecedor)}</span><strong>${formatCurrency(f.total)}</strong></li>`).join('') || '<li class="muted">Sem dados</li>'}</ul></div>
      <div class="card"><h4>Por categoria</h4><ul>${(result.porCategoria || []).map(f => `<li><span>${escapeHtml(f.categoria)}</span><strong>${formatCurrency(f.total)}</strong></li>`).join('') || '<li class="muted">Sem dados</li>'}</ul></div>
    </div>
    <div class="toolbar">
      <span class="toolbar-info">${result.total} compras de ${result.de} a ${result.ate}</span>
      <div class="toolbar-spacer"></div>
      <button class="btn btn-success" id="cnt-csv"><i class="fas fa-file-csv"></i> Exportar CSV</button>
    </div>
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr><th>#</th><th>Descricao</th><th>Fornecedor</th><th>Categoria</th><th>Valor</th><th>Vencimento</th><th>Pagamento</th><th>Status</th></tr></thead>
        <tbody>${(result.data || []).length ? result.data.map(f => `<tr>
          <td>${f.id}</td><td>${escapeHtml(f.descricao || '-')}</td>
          <td>${escapeHtml(f.fornecedor_nome || '-')}</td><td>${escapeHtml(f.categoria || '-')}</td>
          <td>${formatCurrency(f.valor)}</td><td>${formatDate(f.data_vencimento)}</td>
          <td>${formatDate(f.data_pagamento)}</td>
          <td><span class="status-badge ${statusClass(f.status)}">${escapeHtml(f.status || '-')}</span></td>
        </tr>`).join('') : '<tr class="empty-row"><td colspan="8">Nenhuma compra no periodo</td></tr>'}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindContadorFiltros('contador-compras', (s) => { s.search = document.getElementById('cnt-search').value.trim(); });
  document.getElementById('cnt-csv').onclick = () => baixarContadorUrl(API.contador.comprasCsvUrl(contadorPeriodoParams(st)));
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; renderContadorCompras();
  });
}

function renderContadorXmlGrupo(titulo, rows, colunas) {
  if (!rows.length) return `<div class="card"><h4>${titulo}</h4><p class="muted">Nenhum XML no periodo</p></div>`;
  return `<div class="card">
    <h4>${titulo} (${rows.length})</h4>
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr>${colunas.map(c => `<th>${c}</th>`).join('')}</tr></thead>
        <tbody>${rows.slice(0, 20).map(n => `<tr>
          <td>${n.numero || '-'}/${n.serie || '-'}</td>
          <td class="nfce-chave">${chaveFormatada(n.chave)}</td>
          <td>${escapeHtml(n.status || '-')}</td>
          <td>${formatDateTime(n.data)}</td>
          <td>${escapeHtml(n.destinatario || n.emitente || '-')}</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
    ${rows.length > 20 ? `<p class="muted">Mostrando 20 de ${rows.length}. O ZIP inclui todos.</p>` : ''}
  </div>`;
}

async function renderContadorXml() {
  const st = pageState['contador-xml'];
  let result;
  try { result = await API.contador.xmlFiscal(contadorPeriodoParams(st)); }
  catch (err) {
    document.getElementById('content').innerHTML = `<div class="card"><p style="color:red">Erro: ${escapeHtml(err.message)}</p></div>`;
    return;
  }
  const r = result.resumo || {};
  document.getElementById('content').innerHTML = `
    ${pageHeader('Pacote XML fiscal', 'Dashboard / Contador / Pacote XML fiscal')}
    ${contadorFiltrosHtml(st)}
    ${contadorKpis([
      { label: 'NFC-e', value: String(r.nfce || 0) },
      { label: 'NF-e 55', value: String(r.nfe || 0) },
      { label: 'NFS-e', value: String(r.nfse || 0) },
      { label: 'Entradas', value: String(r.entradas || 0) },
      { label: 'Total', value: String(r.total || 0) }
    ])}
    <div class="contador-panel">
      <h3>ZIP unico para o escritorio</h3>
      <p>Gera um ZIP com pastas <strong>NFCe/</strong>, <strong>NFe/</strong>, <strong>NFSe/</strong> e <strong>Entradas/</strong>, mais MANIFESTO.txt.</p>
      <ul>
        <li>NFC-e do PDV, NF-e modelo 55, NFS-e e XML de entrada (compras)</li>
        <li>So entram notas que ja possuem XML gravado no periodo</li>
        <li>NF-e e NFS-e desta entrega sao simuladas (sem SEFAZ/prefeitura)</li>
        <li>O ZIP so de NFC-e continua em Listar NFC-e emitidas</li>
      </ul>
      <div class="contador-actions">
        <button class="btn btn-primary" id="cnt-zip"><i class="fas fa-file-archive"></i> Baixar pacote fiscal (${r.total || 0} XML)</button>
      </div>
    </div>
    ${renderContadorXmlGrupo('NFC-e (PDV)', result.nfce || [], ['Numero', 'Chave', 'Status', 'Emissao', 'Cliente'])}
    ${renderContadorXmlGrupo('NF-e modelo 55', result.nfe || [], ['Numero', 'Chave', 'Status', 'Emissao', 'Destinatario'])}
    ${renderContadorXmlGrupo('NFS-e', result.nfse || [], ['Numero', 'Chave', 'Status', 'Emissao', 'Destinatario'])}
    ${renderContadorXmlGrupo('NF-e de entrada', result.entradas || [], ['Numero', 'Chave', 'Status', 'Emissao', 'Emitente'])}`;
  bindContadorFiltros('contador-xml');
  document.getElementById('cnt-zip').onclick = () => baixarContadorUrl(API.contador.xmlFiscalZipUrl(contadorPeriodoParams(st)));
}

async function renderContadorExtrato() {
  const st = pageState['contador-extrato'];
  let result;
  try { result = await API.contador.extrato(contadorPeriodoParams(st)); }
  catch (err) {
    document.getElementById('content').innerHTML = `<div class="card"><p style="color:red">Erro: ${escapeHtml(err.message)}</p></div>`;
    return;
  }
  const r = result.resumo || {};
  document.getElementById('content').innerHTML = `
    ${pageHeader('Download extrato', 'Dashboard / Contador / Download extrato')}
    ${contadorFiltrosHtml(st)}
    ${contadorKpis([
      { label: 'Vendas', value: formatCurrency(r.vendas_total) },
      { label: 'Receitas', value: formatCurrency(r.financeiro_receitas) },
      { label: 'Despesas', value: formatCurrency(r.financeiro_despesas) },
      { label: 'Saldo', value: formatCurrency(r.saldo) }
    ])}
    <div class="contador-panel">
      <h3>Extrato contabil</h3>
      <p>Consolida vendas, movimentos de caixa e lancamentos financeiros do periodo ${result.de} a ${result.ate} (${escapeHtml(result.empresa || '')}).</p>
      <ul>
        <li>${(result.vendas || []).length} vendas · ${(result.caixa || []).length} movimentos de caixa · ${(result.financeiro || []).length} lancamentos</li>
        <li>TXT para conferencia impressa; CSV para planilha</li>
      </ul>
      <div class="contador-actions">
        <button class="btn btn-primary" id="cnt-txt"><i class="fas fa-file-alt"></i> Baixar TXT</button>
        <button class="btn btn-success" id="cnt-csv"><i class="fas fa-file-csv"></i> Baixar CSV</button>
      </div>
    </div>
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr><th>Tipo</th><th>ID</th><th>Descricao</th><th>Valor</th><th>Data</th></tr></thead>
        <tbody>
          ${(result.vendas || []).slice(0, 8).map(v => `<tr><td>Venda</td><td>${v.id}</td><td>${escapeHtml(v.cliente_nome || 'Avulso')} · ${escapeHtml(v.forma_pagamento || '')}</td><td>${formatCurrency(v.total)}</td><td>${formatDateTime(v.criado_em)}</td></tr>`).join('')}
          ${(result.financeiro || []).slice(0, 8).map(f => `<tr><td>${escapeHtml(f.tipo)}</td><td>${f.id}</td><td>${escapeHtml(f.descricao || '-')}</td><td>${formatCurrency(f.valor)}</td><td>${formatDate(f.data_pagamento || f.data_vencimento)}</td></tr>`).join('')}
          ${!(result.vendas || []).length && !(result.financeiro || []).length ? '<tr class="empty-row"><td colspan="5">Nenhum movimento no periodo</td></tr>' : ''}
        </tbody>
      </table>
    </div>`;
  bindContadorFiltros('contador-extrato');
  document.getElementById('cnt-txt').onclick = () => baixarContadorUrl(API.contador.extratoTxtUrl(contadorPeriodoParams(st)));
  document.getElementById('cnt-csv').onclick = () => baixarContadorUrl(API.contador.extratoCsvUrl(contadorPeriodoParams(st)));
}

async function renderContadorSped() {
  const st = pageState['contador-sped'];
  if (!st.mes) st.mes = hojeLocalIso().slice(0, 7);
  let result;
  try { result = await API.contador.sped({ mes: st.mes }); }
  catch (err) {
    document.getElementById('content').innerHTML = `<div class="card"><p style="color:red">Erro: ${escapeHtml(err.message)}</p></div>`;
    return;
  }
  const r = result.resumo || {};
  document.getElementById('content').innerHTML = `
    ${pageHeader('SPED Fiscal', 'Dashboard / Contador / SPED Fiscal')}
    <div class="contador-filters">
      <div class="form-group"><label>Mes de apuracao</label><input type="month" id="cnt-mes" value="${st.mes}"></div>
      <button type="button" class="btn btn-primary" id="cnt-atualizar">Atualizar</button>
    </div>
    ${contadorKpis([
      { label: 'Notas no mes', value: String(r.qtd || 0) },
      { label: 'Autorizadas', value: String(r.autorizadas || 0) },
      { label: 'Valor', value: formatCurrency(r.valor) },
      { label: 'Registros', value: String(r.registros || 0) }
    ])}
    <div class="contador-panel">
      <h3>Arquivo EFD ICMS/IPI</h3>
      <p>Gera o SPED Fiscal (layout simplificado blocos 0, C, H e 9) com as NFC-e do mes ${escapeHtml(result.mes || st.mes)}.</p>
      <ul>
        <li>Empresa: ${escapeHtml(r.empresa || '-')} · CNPJ ${escapeHtml(r.cnpj || '-')} · IE ${escapeHtml(r.ie || '-')}</li>
        <li>Periodo ${result.de} a ${result.ate} · ${r.itens || 0} itens (C170)</li>
        <li>Arquivo texto no padrao |registro|campos| para o contador importar no PVA</li>
        <li>Preencha razao social, CNPJ, IE e endereco em Configuracoes / NFC-e antes de enviar a SEFAZ</li>
      </ul>
      <div class="contador-actions">
        <button class="btn btn-primary" id="cnt-sped"><i class="fas fa-file-download"></i> Baixar SPED (${escapeHtml(result.nome || 'sped-fiscal.txt')})</button>
      </div>
    </div>`;
  document.getElementById('cnt-atualizar').onclick = () => {
    st.mes = document.getElementById('cnt-mes').value;
    renderContadorSped();
  };
  document.getElementById('cnt-sped').onclick = () => baixarContadorUrl(API.contador.spedTxtUrl({ mes: st.mes }));
}

function renderContadorPacote() {
  const st = pageState['contador-pacote'] || (pageState['contador-pacote'] = {});
  if (!st.de || !st.ate) {
    const range = relatorioDefaultRange('mes');
    st.de = range.de;
    st.ate = range.ate;
  }
  document.getElementById('content').innerHTML = `
    ${pageHeader('Pacote completo para o contador', 'Dashboard / Contador / Pacote completo')}
    <div class="contador-panel">
      <p>Gera em um único ZIP os XMLs fiscais disponíveis, NFC-e emitidas, compras, extrato CSV/TXT e SPED fiscal simplificado do período.</p>
      <div class="form-row">
        <div class="form-group"><label>De</label><input type="date" id="cnt-pacote-de" value="${escapeHtml(st.de)}"></div>
        <div class="form-group"><label>Até</label><input type="date" id="cnt-pacote-ate" value="${escapeHtml(st.ate)}"></div>
      </div>
      <p class="muted">O SPED incluído é simplificado e deve ser conferido pelo contador antes de qualquer transmissão. Períodos de até 24 meses.</p>
      <button class="btn btn-primary" id="cnt-pacote-download"><i class="fas fa-file-archive"></i> Baixar pacote completo</button>
    </div>`;
  document.getElementById('cnt-pacote-download').onclick = () => {
    st.de = document.getElementById('cnt-pacote-de').value;
    st.ate = document.getElementById('cnt-pacote-ate').value;
    if (!st.de || !st.ate || st.de > st.ate) {
      showToast('Informe um período válido', 'error');
      return;
    }
    baixarContadorUrl(API.contador.pacoteUrl({ de: st.de, ate: st.ate }));
  };
}

function renderImplantacaoGuiada() {
  const etapas = [
    { id: 'empresa', titulo: 'Cadastrar dados da empresa', descricao: 'Informe nome, contatos, CNPJ e dados fiscais em Configurações.', pagina: 'configuracoes', botao: 'Abrir configurações' },
    { id: 'produtos', titulo: 'Importar produtos da planilha', descricao: 'Use Produtos → Importar para enviar Excel, CSV ou outro formato suportado.', pagina: 'produtos', botao: 'Abrir produtos' },
    { id: 'clientes', titulo: 'Cadastrar clientes e autorizações', descricao: 'Registre telefone e marque a autorização de WhatsApp apenas quando concedida pelo cliente.', pagina: 'clientes', botao: 'Abrir clientes' },
    { id: 'whatsapp', titulo: 'Conectar WhatsApp Business', descricao: 'Configure Phone Number ID, token e modelo aprovado pela Meta em Configurações.', pagina: 'configuracoes', botao: 'Configurar WhatsApp' },
    { id: 'os', titulo: 'Ativar fluxo de ordens de serviço', descricao: 'Cadastre uma OS; ao marcá-la pronta, o ERP tenta enviar o aviso automático quando houver autorização.', pagina: 'ordens-servico', botao: 'Abrir ordens de serviço' },
    { id: 'contador', titulo: 'Preparar entrega ao contador', descricao: 'Escolha o período e baixe o ZIP consolidado com relatórios e documentos disponíveis.', pagina: 'contador-pacote', botao: 'Abrir pacote do contador' },
    { id: 'backup', titulo: 'Criar o primeiro backup', descricao: 'Gere uma cópia antes de iniciar a operação com dados reais.', pagina: 'backup', botao: 'Abrir backup' }
  ];
  const key = `erp-isac-implantacao-${currentUser?.id || 'usuario'}`;
  let concluidas = [];
  try {
    const salvas = JSON.parse(localStorage.getItem(key) || '[]');
    if (Array.isArray(salvas)) concluidas = salvas.filter(id => etapas.some(e => e.id === id));
  } catch { concluidas = []; }
  const percentual = Math.round(concluidas.length / etapas.length * 100);
  document.getElementById('content').innerHTML = `
    ${pageHeader('Implantação guiada', 'Dashboard / Implantação guiada')}
    <div class="card">
      <h3>Configure o ERP passo a passo</h3>
      <p class="muted">Abra cada módulo, conclua a configuração e marque a etapa. O progresso fica salvo neste navegador.</p>
      <div class="stat-value">${concluidas.length} de ${etapas.length} etapas · ${percentual}%</div>
      <div class="setup-progress"><div style="width:${percentual}%"></div></div>
    </div>
    ${etapas.map((etapa, index) => `
      <div class="card">
        <div class="card-head">
          <h3>${index + 1}. ${escapeHtml(etapa.titulo)}</h3>
          <span class="status-badge ${concluidas.includes(etapa.id) ? 'compra-recebido' : 'compra-aguardando'}">${concluidas.includes(etapa.id) ? 'Concluída' : 'Pendente'}</span>
        </div>
        <p>${escapeHtml(etapa.descricao)}</p>
        <div class="contador-actions">
          <button class="btn btn-outline" data-setup-open="${etapa.id}">${escapeHtml(etapa.botao)}</button>
          <button class="btn ${concluidas.includes(etapa.id) ? 'btn-success' : 'btn-primary'}" data-setup-done="${etapa.id}">
            ${concluidas.includes(etapa.id) ? 'Desmarcar etapa' : 'Marcar concluída'}
          </button>
        </div>
      </div>`).join('')}`;
  document.querySelectorAll('[data-setup-open]').forEach(button => {
    button.onclick = () => navigate(etapas.find(e => e.id === button.dataset.setupOpen).pagina);
  });
  document.querySelectorAll('[data-setup-done]').forEach(button => {
    button.onclick = () => {
      const id = button.dataset.setupDone;
      concluidas = concluidas.includes(id) ? concluidas.filter(item => item !== id) : [...concluidas, id];
      localStorage.setItem(key, JSON.stringify(concluidas));
      renderImplantacaoGuiada();
    };
  });
}

const IMPRESSORA_PADRAO = { largura: '80mm', escala: 100, barras: 1, modo: 'Termica' };
let impressoraAtivaCache = null;

async function carregarImpressoraAtiva() {
  try { impressoraAtivaCache = await API.impressoras.ativa(); }
  catch { impressoraAtivaCache = null; }
  return impressoraAtivaCache;
}

function impressoraPrintCfg() {
  const p = impressoraAtivaCache || {};
  const largura = p.largura || IMPRESSORA_PADRAO.largura;
  const escala = Math.min(200, Math.max(50, parseInt(p.escala, 10) || 100));
  const mapa = { '58mm': '58mm', '80mm': '80mm', A4: '210mm' };
  return { largura, escala, page: mapa[largura] || '80mm', modo: p.modo || '' };
}

function aplicarEstiloImpressao() {
  const cfg = impressoraPrintCfg();
  let tag = document.getElementById('print-printer-style');
  if (!tag) {
    tag = document.createElement('style');
    tag.id = 'print-printer-style';
    document.head.appendChild(tag);
  }
  const w = cfg.largura === 'A4' ? '190mm' : cfg.largura;
  const size = cfg.largura === 'A4' ? 'A4' : cfg.largura;
  tag.textContent = `@media print {
    @page { size: ${size}; margin: 4mm; }
    .print-area { padding: 4px !important; }
    .cupom, .etiqueta-preco, .etiqueta-barcode {
      width: ${w} !important;
      max-width: ${w} !important;
      transform: scale(${cfg.escala / 100});
      transform-origin: top left;
      font-size: ${cfg.largura === '58mm' ? '11px' : cfg.largura === 'A4' ? '13px' : '12px'} !important;
    }
  }`;
  document.getElementById('print-area')?.setAttribute('data-papel', cfg.largura);
}

function selectOptions(list, atual, extra) {
  const vals = extra ? [extra, ...list.filter(v => v !== extra)] : list;
  const cur = atual || vals[0];
  return vals.map(v => `<option value="${escapeHtml(v)}" ${v === cur ? 'selected' : ''}>${escapeHtml(v)}</option>`).join('');
}

function renderImpressorasRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="10">Nenhum registro encontrado</td></tr>';
  return data.map(p => `<tr>
    <td>${p.id}</td>
    <td>${escapeHtml(p.nome)}</td>
    <td>${escapeHtml(p.tipo || '-')}</td>
    <td>${escapeHtml(p.modo || '-')}</td>
    <td>${escapeHtml(p.envio || p.tipo || '-')}</td>
    <td>${escapeHtml(p.largura || '-')}</td>
    <td>${p.escala || 100}%</td>
    <td>${p.barras ? 'Sim' : 'Nao'}</td>
    <td><span class="status-badge ${p.ativa ? 'ativo' : 'inativo'}">${p.ativa ? 'Ativa' : 'Inativa'}</span></td>
    <td class="actions-cell">
      <button class="btn-icon edit" onclick="showImpressoraForm(${p.id})"><i class="fas fa-edit"></i></button>
      <button class="btn-icon delete" onclick="deleteImpressora(${p.id})"><i class="fas fa-trash"></i></button>
    </td></tr>`).join('');
}

async function renderImpressoras() {
  const st = pageState.impressoras;
  const result = await API.impressoras.list({ search: st.search, page: st.page, limit: st.limit });
  document.getElementById('content').innerHTML = `
    ${pageHeader('Impressoras adicionadas', 'Dashboard / Impressoras adicionadas')}
    <div class="toolbar">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input type="text" placeholder="Pesquisar..." value="${escapeHtml(st.search || '')}" id="table-search">
      </div>
      <span class="toolbar-info">Total de impressoras: ${result.total}</span>
      <div class="toolbar-spacer"></div>
      <button class="btn btn-primary" id="table-new">Adicionar</button>
    </div>
    <div class="table-wrapper">
      <table class="data-table">
        <thead><tr>
          <th>#</th><th>Nome</th><th>Tipo</th><th>modo</th><th>Envio</th>
          <th>Larg papel</th><th>Escala</th><th>Barras</th><th>Status</th><th>Acoes</th>
        </tr></thead>
        <tbody id="table-body">${renderImpressorasRows(result.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>`;
  bindTableEvents('impressoras', result, loadImpressoras);
  document.getElementById('table-new').onclick = () => showImpressoraForm();
}

async function loadImpressoras() {
  const st = pageState.impressoras;
  const result = await API.impressoras.list({ search: st.search, page: st.page, limit: st.limit });
  document.getElementById('table-body').innerHTML = renderImpressorasRows(result.data);
  renderPagination(document.getElementById('table-pagination'), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; loadImpressoras();
  });
  document.querySelector('.toolbar-info').textContent = `Total de impressoras: ${result.total}`;
}

async function showImpressoraForm(id) {
  const [opcoes, data] = await Promise.all([
    API.impressoras.opcoes(),
    id ? API.impressoras.get(id) : Promise.resolve({})
  ]);
  const nomes = opcoes.nomes || ['Nenhum', 'Generica'];
  const tipos = opcoes.tipos || ['Nenhum', 'Wi-Fi', 'Bluetooth', 'USB'];
  const modos = opcoes.modos || ['Nenhum', 'Termica', 'Jato de tinta'];
  const larguras = opcoes.larguras || ['58mm', '80mm', 'A4'];
  const portas = opcoes.portas || ['Nenhum'];
  const escala = data.escala || 100;
  const ativa = data.ativa !== 0;
  const nomeAtual = data.nome || 'Nenhum';
  const nomesSel = nomes.includes(nomeAtual) ? nomes : [...nomes, nomeAtual];
  document.getElementById('content').innerHTML = `
    <div class="impressora-form-wrap">
      <button type="button" class="impressora-close" id="impressora-cancelar-x" title="Fechar">&times;</button>
      <div class="page-header">
        <h2>${id ? 'Editar impressora' : 'Cadastrar nova impressora'}</h2>
        <div class="breadcrumb">Dashboard / <span class="breadcrumb-link">${id ? 'Editar impressora' : 'Cadastrar nova impressora'}</span></div>
      </div>
      <form id="impressora-form" class="impressora-form">
        <div class="form-row">
          <div class="form-group"><label>Selecione a impressora</label>
            <select name="nome" id="imp-nome">${selectOptions(nomesSel, nomeAtual)}</select></div>
          <div class="form-group"><label>Tipo de conexao</label>
            <select name="tipo">${selectOptions(tipos, data.tipo || 'Nenhum')}</select></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Modo de impressao</label>
            <select name="modo">${selectOptions(modos, data.modo || 'Nenhum')}</select></div>
          <div class="form-group"><label>Largura do Papel</label>
            <select name="largura">${selectOptions(larguras, data.largura || '58mm')}</select></div>
        </div>
        <div class="form-group">
          <label>Escala do cupom e PDF: <span id="imp-escala-val">${escala}%</span></label>
          <div class="impressora-scale">
            <input type="range" name="escala" id="imp-escala" min="50" max="200" step="5" value="${escala}">
            <strong id="imp-escala-pct">${escala}%</strong>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Porta da impressora</label>
            <select name="porta">${selectOptions(portas, data.porta || 'Nenhum')}</select></div>
          <div class="form-group">
            <label>Impressora ativa?</label>
            <div class="impressora-ativa-row">
              <label class="impressora-switch">
                <input type="checkbox" id="imp-ativa" ${ativa ? 'checked' : ''}>
                <span class="impressora-switch-ui"><span>Ativa</span></span>
              </label>
            </div>
          </div>
        </div>
        <div class="form-group">
          <label class="check-label"><input type="checkbox" id="imp-barras" ${data.barras !== 0 ? 'checked' : ''}> Imprimir codigo de barras no cupom</label>
        </div>
        <div class="impressora-form-actions">
          <button type="button" class="btn btn-outline" id="impressora-cancelar">Cancelar</button>
          <button type="submit" class="btn btn-primary">Salvar</button>
        </div>
      </form>
    </div>`;
  const range = document.getElementById('imp-escala');
  const syncEscala = () => {
    const v = range.value + '%';
    document.getElementById('imp-escala-val').textContent = v;
    document.getElementById('imp-escala-pct').textContent = v;
  };
  range.oninput = syncEscala;
  document.getElementById('impressora-cancelar').onclick = () => navigate('impressoras');
  document.getElementById('impressora-cancelar-x').onclick = () => navigate('impressoras');
  document.getElementById('impressora-form').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = {
      nome: fd.get('nome'),
      tipo: fd.get('tipo'),
      modo: fd.get('modo'),
      largura: fd.get('largura'),
      escala: parseInt(fd.get('escala'), 10) || 100,
      porta: fd.get('porta'),
      ativa: document.getElementById('imp-ativa').checked ? 1 : 0,
      barras: document.getElementById('imp-barras').checked ? 1 : 0
    };
    try {
      if (id) await API.impressoras.update(id, body);
      else await API.impressoras.create(body);
      await carregarImpressoraAtiva();
      showToast('Impressora salva', 'success');
      navigate('impressoras');
    } catch (err) { showToast(err.message, 'error'); }
  };
}

async function deleteImpressora(id) {
  if (!confirm('Deseja excluir esta impressora?')) return;
  try {
    await API.impressoras.delete(id);
    await carregarImpressoraAtiva();
    showToast('Impressora excluida', 'success');
    renderImpressoras();
  } catch (err) { showToast(err.message, 'error'); }
}

function formatBackupSize(n) {
  const v = Number(n) || 0;
  if (v < 1024) return `${v} B`;
  if (v < 1024 * 1024) return `${(v / 1024).toFixed(1)} KB`;
  return `${(v / (1024 * 1024)).toFixed(2)} MB`;
}

function renderBackupRows(data) {
  if (!data.length) return '<tr class="empty-row"><td colspan="5">Nenhum backup encontrado</td></tr>';
  return data.map(b => `<tr>
    <td>${b.id}</td>
    <td>${escapeHtml(b.nome)}</td>
    <td>${formatDateTime(b.criado_em)}</td>
    <td>${escapeHtml(b.tamanho_fmt || formatBackupSize(b.tamanho))}</td>
    <td class="actions-cell">
      <button class="btn-icon view" title="Baixar" onclick="baixarBackup(${b.id})"><i class="fas fa-download"></i></button>
      <button class="btn-icon edit" title="Restaurar" onclick="confirmarRestaurarBackup(${b.id})"><i class="fas fa-undo"></i></button>
      <button class="btn-icon delete" title="Excluir" onclick="excluirBackup(${b.id})"><i class="fas fa-trash"></i></button>
    </td></tr>`).join('');
}

async function renderBackup() {
  const st = pageState.backup;
  let status = {};
  let result = { data: [], total: 0, page: 1, totalPages: 1, limit: st.limit || 15 };
  try {
    [result, status] = await Promise.all([
      API.backups.list({ search: st.search, page: st.page, limit: st.limit }),
      API.backups.status()
    ]);
  } catch (err) {
    document.getElementById('content').innerHTML = `<div class="card"><p style="color:red">Erro: ${escapeHtml(err.message)}</p></div>`;
    return;
  }
  const versao = status.versao || '1.0.0';
  const instalada = status.versao_instalada || '';
  const verificado = status.versao_verificada_em ? formatDateTime(status.versao_verificada_em) : 'Nenhuma verificacao';
  const ultimo = status.ultimo_backup ? formatDateTime(status.ultimo_backup) : 'Nenhum realizado';
  const msg = status.mensagem || '';
  document.getElementById('content').innerHTML = `
    <div class="page-header">
      <h2>Gerenciar Backup</h2>
      <div class="breadcrumb">Dashboard / <span class="breadcrumb-link">Gerenciar Backup</span></div>
    </div>
    <div class="backup-status-row">
      <div class="backup-status-card">
        <div class="backup-status-icon green"><i class="fas fa-shield-alt"></i></div>
        <div>
          <strong>Status</strong>
          <span>Dados protegidos</span>
        </div>
      </div>
      <div class="backup-status-card">
        <div class="backup-status-icon blue"><i class="fas fa-clock"></i></div>
        <div>
          <strong>Ultimo backup</strong>
          <span>${escapeHtml(ultimo)}</span>
        </div>
      </div>
      <div class="backup-status-card">
        <div class="backup-status-icon teal"><i class="fas fa-cloud-download-alt"></i></div>
        <div>
          <strong>Versao atual: ${escapeHtml(versao)}</strong>
          <span>Verificada: ${escapeHtml(verificado)}</span>
          <span>Instalada: ${escapeHtml(instalada || 'Nenhuma registrada')}</span>
        </div>
      </div>
    </div>
    <div class="backup-actions-row">
      <div class="backup-panel">
        <div class="backup-panel-head">
          <div class="backup-panel-icon green"><i class="fas fa-download"></i></div>
          <div>
            <strong>Fazer Backup</strong>
            <span>Gera pacote completo ou somente banco.</span>
          </div>
        </div>
        <ul>
          <li>Realiza uma copia completa do banco de dados</li>
          <li>Permite salvar .zip completo ou .db somente banco</li>
          <li>Garante seguranca contra perda de dados</li>
          <li>Pode ser restaurado posteriormente em caso de falha</li>
        </ul>
        <button class="btn btn-success btn-block" id="backup-realizar"><i class="fas fa-database"></i> Iniciar Backup</button>
      </div>
      <div class="backup-panel">
        <div class="backup-panel-head">
          <div class="backup-panel-icon orange"><i class="fas fa-upload"></i></div>
          <div>
            <strong>Restaurar Backup</strong>
            <span>Substitui e atualiza o banco restaurado.</span>
          </div>
        </div>
        <ul>
          <li>Substitui completamente o banco de dados atual</li>
          <li>Restaura vendas, usuarios, configuracoes e imagens</li>
          <li>Verifica tabelas e colunas automaticamente</li>
          <li>Pode desfazer alteracoes feitas apos o backup</li>
        </ul>
        <p class="backup-warn">Atencao: esta acao nao pode ser desfeita</p>
        <button class="btn btn-block backup-btn-restore" id="backup-importar"><i class="fas fa-upload"></i> Selecionar Arquivo</button>
      </div>
      <div class="backup-panel">
        <div class="backup-panel-head">
          <div class="backup-panel-icon teal"><i class="fas fa-desktop"></i></div>
          <div>
            <strong>Atualizar Aplicativo</strong>
            <span>Busca nova versao online.</span>
          </div>
        </div>
        <ul>
          <li>Verifica se existe uma nova versao publicada</li>
          <li>Baixa e instala o atualizador assinado</li>
          <li>Usa a release oficial configurada no sistema</li>
          <li>Versao atual: ${escapeHtml(versao)}</li>
        </ul>
        <p class="backup-update-msg" id="backup-update-msg">${escapeHtml(msg || 'Clique para consultar a versao mais recente.')}</p>
        <button class="btn btn-block backup-btn-update" id="backup-atualizar"><i class="fas fa-cloud-download-alt"></i> Buscar atualizacoes</button>
      </div>
    </div>
    <div class="backup-tip">
      <strong>Dica de Seguranca</strong>
      <ul>
        <li>Feche o sistema por ele mesmo</li>
        <li>Faca backup antes de restaurar ou atualizar</li>
        <li>Passe o arquivo .zip para pendrive ou nuvem</li>
      </ul>
    </div>
    ${result.total ? `<div class="table-wrapper" style="margin-top:16px">
      <table class="data-table">
        <thead><tr><th>ID</th><th>Nome</th><th>Data</th><th>Tamanho</th><th>Acoes</th></tr></thead>
        <tbody id="table-body">${renderBackupRows(result.data)}</tbody>
      </table>
      <div id="table-pagination"></div>
    </div>` : ''}
    <input type="file" id="backup-file" class="hidden" accept=".zip,.db,application/zip,application/x-sqlite3">`;
  if (result.total) {
    const pag = document.getElementById('table-pagination');
    if (pag) {
      renderPagination(pag, result.page, result.totalPages, result.total, result.limit, (p, l) => {
        st.page = p; st.limit = l; loadBackups();
      });
    }
  }
  document.getElementById('backup-realizar').onclick = () => showRealizarBackup();
  document.getElementById('backup-importar').onclick = () => document.getElementById('backup-file').click();
  document.getElementById('backup-atualizar').onclick = () => verificarAtualizacaoApp();
  document.getElementById('backup-file').onchange = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    await restaurarBackupArquivo(file);
  };
}

async function loadBackups() {
  const st = pageState.backup;
  const body = document.getElementById('table-body');
  if (!body) { renderBackup(); return; }
  const result = await API.backups.list({ search: st.search, page: st.page, limit: st.limit });
  body.innerHTML = renderBackupRows(result.data);
  const pag = document.getElementById('table-pagination');
  if (pag) {
    renderPagination(pag, result.page, result.totalPages, result.total, result.limit, (p, l) => {
      st.page = p; st.limit = l; loadBackups();
    });
  }
}

function showRealizarBackup() {
  openModal('Realizar backup', `
    <p class="muted" style="margin-bottom:14px">O backup completo gera um ZIP com o banco. O backup so do banco baixa o arquivo SQLite.</p>
    <div class="form-group"><label>Tipo</label>
      <select id="backup-tipo">
        <option value="completo">Completo (ZIP com erp.db)</option>
        <option value="banco">Somente banco (erp.db)</option>
      </select>
    </div>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button>
     <button class="btn btn-primary" id="backup-ok">Realizar backup</button>`);
  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.getElementById('backup-ok').onclick = async () => {
    const btn = document.getElementById('backup-ok');
    btn.disabled = true;
    try {
      const r = await API.backups.criar({ tipo: document.getElementById('backup-tipo').value });
      closeModal();
      showToast(r.message || 'Backup realizado', 'success');
      if (r.id) baixarBackup(r.id);
      renderBackup();
    } catch (err) {
      showToast(err.message, 'error');
      btn.disabled = false;
    }
  };
}

function baixarBackup(id) {
  const a = document.createElement('a');
  a.href = API.backups.downloadUrl(id);
  a.download = '';
  document.body.appendChild(a);
  a.click();
  a.remove();
  showToast('Download iniciado', 'success');
}

function confirmarRestaurarBackup(id) {
  openModal('Restaurar backup', `
    <p class="zona-critica-warn">Esta acao substitui o banco atual pelo backup #${id}. Nao da para desfazer.</p>
    <div class="form-group"><label>Senha do administrador *</label><input type="password" id="backup-senha" required></div>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button>
     <button class="btn btn-danger" id="backup-restore-ok">Restaurar</button>`);
  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.getElementById('backup-restore-ok').onclick = async () => {
    const senha = document.getElementById('backup-senha').value;
    if (!senha) { showToast('Informe a senha', 'error'); return; }
    const btn = document.getElementById('backup-restore-ok');
    btn.disabled = true;
    try {
      const r = await API.backups.restaurar(id, { senha, usuario_id: currentUser && currentUser.id });
      closeModal();
      showToast(r.message || 'Backup restaurado', 'success');
      setTimeout(() => location.reload(), 800);
    } catch (err) {
      showToast(err.message, 'error');
      btn.disabled = false;
    }
  };
}

async function restaurarBackupArquivo(file) {
  if (file.size > 80 * 1024 * 1024) { showToast('Arquivo deve ter no maximo 80MB', 'error'); return; }
  openModal('Restaurar de arquivo', `
    <p class="zona-critica-warn">Substitui o banco atual por ${escapeHtml(file.name)}. Nao da para desfazer.</p>
    <div class="form-group"><label>Senha do administrador *</label><input type="password" id="backup-senha" required></div>`,
    `<button class="btn btn-outline modal-close-btn">Cancelar</button>
     <button class="btn btn-danger" id="backup-restore-ok">Restaurar</button>`);
  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.getElementById('backup-restore-ok').onclick = async () => {
    const senha = document.getElementById('backup-senha').value;
    if (!senha) { showToast('Informe a senha', 'error'); return; }
    const btn = document.getElementById('backup-restore-ok');
    btn.disabled = true;
    try {
      const conteudo = await arquivoParaBase64(file);
      const r = await API.backups.restaurarArquivo({
        senha,
        usuario_id: currentUser && currentUser.id,
        conteudo,
        encoding: 'base64',
        nome: file.name
      });
      closeModal();
      showToast(r.message || 'Backup restaurado', 'success');
      setTimeout(() => location.reload(), 800);
    } catch (err) {
      showToast(err.message, 'error');
      btn.disabled = false;
    }
  };
}

async function excluirBackup(id) {
  if (!confirm('Deseja excluir este backup?')) return;
  try {
    await API.backups.delete(id);
    showToast('Backup excluido', 'success');
    loadBackups();
  } catch (err) { showToast(err.message, 'error'); }
}

async function verificarAtualizacaoApp() {
  const btn = document.getElementById('backup-atualizar');
  const msg = document.getElementById('backup-update-msg');
  if (btn) btn.disabled = true;
  try {
    const r = await API.backups.verificarAtualizacao();
    if (msg) msg.textContent = r.mensagem || 'Consulta concluida';
    showToast(r.mensagem || 'Consulta concluida', r.tem_nova ? '' : 'success');
  } catch (err) { showToast(err.message, 'error'); }
  if (btn) btn.disabled = false;
}

async function renderManual() {
  document.getElementById('content').innerHTML = `
    ${pageHeader('Manual', 'Dashboard / Manual')}
    <div class="card manual-card">
      <h3>Como usar o ERP ISAC</h3>
      <ol class="manual-list">
        <li><strong>Login</strong> — No primeiro acesso, crie o administrador. Depois, entre com seu e-mail e senha; as telas disponiveis dependem do perfil de acesso.</li>
        <li><strong>Dashboard</strong> — Acompanhe vendas, estoque, OS e contas. Troque o período do gráfico.</li>
        <li><strong>Caixa</strong> — Abra o caixa com um valor inicial antes de vender. O total do caixa e o dinheiro fisico: saldo inicial + entradas em dinheiro + vendas em dinheiro - saidas em dinheiro. Cartao e PIX ficam separados e nao alteram esse numerario. Ao fechar, o saldo esperado considera apenas dinheiro; o total de vendas continua somando todas as formas. Sangria e suprimento lancam no Financeiro.</li>
        <li><strong>Vendas</strong> — Busque produtos por nome, codigo, marca, aplicacao, descricao, categoria ou ID; os termos podem estar em qualquer ordem e sem acentos. Um ano dentro de uma faixa (ex.: 2010 em 2009-2012) tambem encontra o produto. Use a lupa para buscar por categoria ou OS. Finalize com Dinheiro, cartao, PIX ou Fiado; em dinheiro, cartao ou PIX, o valor recebido deve cobrir o total. O troco aparece quando o valor em dinheiro supera o total. No PIX, o QR Code aparece no F7.</li>
        <li><strong>Clientes / Fornecedores</strong> — Cadastre, edite e pesquise registros com paginação.</li>
        <li><strong>Produtos</strong> — Cadastre Marca, Referencia e Aplicacao / Compativel com para identificar pecas por veiculo/modelo/ano. Tipos: Produto, Servico (sem estoque), Kit (baixa componentes) e Pesavel (quantidade decimal); doses podem consumir parte do estoque de uma garrafa. Importar/Exportar aceita Excel, CSV, TXT, JSON, XML, SQL, HTML e Markdown; itens com mesmo codigo ou nome sao atualizados.</li>
        <li><strong>Categorias</strong> — Cadastre grupos de produtos, selecione-os no cadastro e filtre a lista por categoria.</li>
        <li><strong>Estoque</strong> — Pesquise por nome, codigo, marca, referencia, categoria ou localizacao; filtre por categoria, situacao e tipo; registre entrada, ajuste ou inventario.</li>
        <li><strong>Pedidos de compras</strong> — Crie pedidos, aprove e receba. Ao receber, o estoque e atualizado. Tambem e possivel importar XML de NF-e, associar os produtos e informar fator de conversao.</li>
        <li><strong>Gerência</strong> — Aprovacao de orcamentos, compras, conferencia de caixa, inventario e consulta de estoque (Administrador e Gerente).</li>
        <li><strong>R.H.</strong> — Cadastre funcionarios, grades horarias e folhas de ponto; Administrador e Gerente tem acesso.</li>
        <li><strong>Ordens de serviço</strong> — Veiculo, celular, notebook e outros; pecas (baixa estoque), lucro e cobranca no PDV/NFC-e.</li>
        <li><strong>Financeiro</strong> — Vendas a vista entram pagas; Fiado vira contas a receber. Taxas de cartao/PIX e sangria/suprimento lancam sozinhos. Abas: contas bancarias (CSV), conciliacao, fluxo 30 dias e DRE (competencia, TXT/CSV).</li>
        <li><strong>CRM</strong> — Funil kanban (Lead a Perdido) com probabilidade editavel, filtros, timeline e WhatsApp/e-mail. Orcamento do PDV avanca o card.</li>
        <li><strong>Contratos</strong> — Recorrencia e MRR. Faturar lanca Receita no Financeiro. Encerre antes de excluir.</li>
        <li><strong>Loja digital e integrações</strong> — A vitrine publica fica em /loja e envia pedidos pelo WhatsApp. Webhooks de plataformas de e-commerce podem criar vendas e baixar estoque.</li>
        <li><strong>NF-e / NFS-e</strong> — Rascunho e autorizacao simulada (sem SEFAZ/prefeitura). Baixe o XML.</li>
        <li><strong>Producao</strong> — OP com BOM do kit. Concluir baixa insumos e entra o acabado. Curva ABC do mes.</li>
        <li><strong>Histórico</strong> — Consulte vendas, imprima cupom/DANFE, emita NFC-e ou cancele (estoque volta automaticamente).</li>
        <li><strong>Relatório</strong> — Veja faturamento mensal, produtos mais vendidos e top clientes.</li>
        <li><strong>Contador</strong> — NFC-e do PDV, pacote XML fiscal (NFC-e, NF-e 55, NFS-e e entradas), extrato e SPED para o escritorio.</li>
        <li><strong>Gerenciar Backup</strong> — Realize, baixe, restaure ou exclua copias do banco. Verifique atualizacao do aplicativo.</li>
        <li><strong>Impressoras</strong> — Cadastre conexao (Wi-Fi, Bluetooth, USB), modo (termica ou jato de tinta) e largura (58mm, 80mm ou A4) para cupom e NFC-e.</li>
        <li><strong>Configurações</strong> — Personalize cupom, taxas, chave PIX e NFC-e; use a Zona crítica para apagar o banco.</li>
        <li><strong>Acesso</strong> — O sistema nao exige ativacao ou chave de licenca. Login e permissoes do perfil continuam controlando o acesso.</li>
        <li><strong>Assistente IA</strong> — O botao azul no canto inferior direito responde duvidas identificando o modulo e a sessao.</li>
      </ol>
    </div>
    <div class="card">
      <h3>Atalhos do cabeçalho</h3>
      <ul class="manual-list">
        <li>Sino: notificações de estoque baixo, OS pronta e contas atrasadas.</li>
        <li>Engrenagem: abre Configurações.</li>
        <li>Interruptor: tema claro/escuro.</li>
        <li>Calculadora e tela cheia: ferramentas rápidas.</li>
      </ul>
    </div>`;
}

function initAssistenteChat() {
  const root = document.getElementById('ai-chat');
  const panel = document.getElementById('ai-chat-panel');
  const toggle = document.getElementById('ai-chat-toggle');
  const closeBtn = document.getElementById('ai-chat-close');
  const form = document.getElementById('ai-chat-form');
  const input = document.getElementById('ai-chat-input');
  const box = document.getElementById('ai-chat-messages');
  if (!root || !panel || !form || box.dataset.ready) return;
  box.dataset.ready = '1';

  const chips = [
    'Como vender no PDV?',
    'Como cobrar uma OS?',
    'Como abrir o caixa?',
    'Quais niveis de acesso existem?'
  ];
  const addMsg = (role, texto, meta) => {
    const el = document.createElement('div');
    el.className = `ai-msg ${role}`;
    el.innerHTML = `${meta ? `<span class="ai-msg-meta">${escapeHtml(meta)}</span>` : ''}${escapeHtml(texto)}`;
    box.appendChild(el);
    box.scrollTop = box.scrollHeight;
  };
  addMsg('bot', 'Ola! Sou o assistente do ERP ISAC. Pergunte sobre o modulo ou a sessao em que estiver com duvida.');
  const chipWrap = document.createElement('div');
  chipWrap.className = 'ai-chat-chips';
  chipWrap.innerHTML = chips.map(c => `<button type="button" class="ai-chip">${escapeHtml(c)}</button>`).join('');
  box.appendChild(chipWrap);
  chipWrap.querySelectorAll('.ai-chip').forEach(btn => {
    btn.onclick = () => { input.value = btn.textContent; form.requestSubmit(); };
  });

  toggle.onclick = () => panel.classList.toggle('hidden');
  closeBtn.onclick = () => panel.classList.add('hidden');
  form.onsubmit = async (e) => {
    e.preventDefault();
    const pergunta = input.value.trim();
    if (!pergunta) return;
    input.value = '';
    addMsg('user', pergunta);
    const wait = document.createElement('div');
    wait.className = 'ai-msg bot';
    wait.textContent = 'Consultando o sistema...';
    box.appendChild(wait);
    box.scrollTop = box.scrollHeight;
    try {
      const r = await API.assistente(pergunta, currentPage);
      wait.remove();
      const meta = r.modulo ? `${r.modulo}${r.sessao ? ' / ' + r.sessao : ''}` : '';
      addMsg('bot', r.texto || 'Nao consegui responder agora.', meta);
    } catch (err) {
      wait.remove();
      addMsg('bot', err.message || 'Falha ao consultar o assistente.');
    }
  };
}

// ===================== HELPERS =====================
function bindTableEvents(pageKey, result, reloadFn) {
  const st = pageState[pageKey];
  const pagId = pageKey === 'ordens-servico' ? 'os-pagination' : 'table-pagination';
  renderPagination(document.getElementById(pagId), result.page, result.totalPages, result.total, result.limit, (p, l) => {
    st.page = p; st.limit = l; reloadFn();
  });
  document.getElementById('table-search').oninput = debounce((e) => {
    st.search = e.target.value; st.page = 1; reloadFn();
  }, 400);
}

function bindEntitySave(id, apiKey, rerender, transform) {
  document.querySelector('.modal-close-btn').onclick = closeModal;
  document.getElementById('entity-save').onclick = async () => {
    const form = document.getElementById('entity-form');
    if (form && !form.reportValidity()) return;
    const fd = new FormData(form);
    const body = Object.fromEntries(fd);
    try { if (transform) transform(body); }
    catch (err) { showToast(err.message, 'error'); return; }
    if (body.preco !== undefined) body.preco = parseFloat(body.preco);
    if (body.preco_custo !== undefined) body.preco_custo = parseFloat(body.preco_custo);
    if (body.estoque !== undefined) body.estoque = parseFloat(body.estoque);
    if (body.estoque_minimo !== undefined) body.estoque_minimo = parseInt(body.estoque_minimo);
    if (body.estoque_consumo !== undefined) body.estoque_consumo = parseFloat(body.estoque_consumo) || 0;
    if (body.estoque_origem_id !== undefined) body.estoque_origem_id = body.estoque_origem_id || null;
    if (body.fornecedor_id !== undefined) body.fornecedor_id = body.fornecedor_id || null;
    if (body.cliente_id !== undefined) body.cliente_id = body.cliente_id || null;
    try {
      if (id) await API[apiKey].update(id, body);
      else await API[apiKey].create(body);
      closeModal(); showToast('Salvo com sucesso!', 'success'); rerender();
    } catch (err) { showToast(err.message, 'error'); }
  };
}
