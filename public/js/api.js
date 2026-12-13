const API = {
  async request(url, options = {}) {
    let res;
    try {
      res = await fetch(`/api${url}`, {
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        ...options,
        body: options.body ? JSON.stringify(options.body) : undefined
      });
    } catch {
      throw new Error('Não foi possível conectar ao servidor');
    }
    const text = await res.text();
    let data = {};
    try { data = text ? JSON.parse(text) : {}; }
    catch { throw new Error(res.ok ? 'Resposta inválida do servidor' : 'Erro na requisição'); }
    if (res.status === 402 && typeof window.mostrarBloqueioLicenca === 'function') {
      window.mostrarBloqueioLicenca(data.licenca || data);
    }
    if (res.status === 401 && url !== '/auth/login' && typeof window.erpSessaoExpirada === 'function') {
      window.erpSessaoExpirada();
    }
    if (!res.ok) throw new Error(data.error || 'Erro na requisição');
    return data;
  },

  login: (email, senha) => API.request('/auth/login', { method: 'POST', body: { email, senha } }),
  setupStatus: () => API.request('/auth/setup-status'),
  setupAdmin: (data) => API.request('/auth/setup', { method: 'POST', body: data }),
  me: () => API.request('/auth/me'),
  logout: () => API.request('/auth/logout', { method: 'POST', body: {} }),
  licenca: {
    get: () => API.request('/licenca'),
    ativar: (chave) => API.request('/licenca/ativar', { method: 'POST', body: { chave } }),
    validar: (chave) => API.request('/licenca/validar', { method: 'POST', body: { chave } }),
    gerar: (d) => API.request('/licenca/gerar', { method: 'POST', body: d || {} })
  },
  dashboard: () => API.request('/dashboard'),
  charts: (periodo) => API.request(`/dashboard/charts?periodo=${periodo || 'semana'}`),
  notificacoes: () => API.request('/notificacoes'),
  assistente: (pergunta, pagina) => API.request('/assistente', { method: 'POST', body: { pergunta, pagina } }),
  config: {
    get: () => API.request('/config'),
    save: (d) => API.request('/config', { method: 'PUT', body: d }),
    apagarBanco: (d) => API.request('/config/apagar-banco', { method: 'POST', body: d })
  },
  empresa: {
    get: () => API.request('/empresa'),
    save: (d) => API.request('/empresa', { method: 'PUT', body: d })
  },
  pix: {
    qr: (p) => API.request(`/pix/qr?${new URLSearchParams(p || {})}`)
  },
  nfce: {
    status: () => API.request('/nfce/status'),
    emitir: (id, d) => API.request(`/vendas/${id}/nfce`, { method: 'POST', body: d || {} }),
    get: (id) => API.request(`/vendas/${id}/nfce`),
    xml: (id) => `/api/vendas/${id}/nfce.xml`,
    cancelar: (id, justificativa) => API.request(`/vendas/${id}/nfce/cancelar`, { method: 'POST', body: { justificativa } })
  },

  clientes: {
    list: (p) => API.request(`/clientes?${new URLSearchParams(p)}`),
    all: () => API.request('/clientes/all'),
    get: (id) => API.request(`/clientes/${id}`),
    create: (d) => API.request('/clientes', { method: 'POST', body: d }),
    update: (id, d) => API.request(`/clientes/${id}`, { method: 'PUT', body: d }),
    delete: (id) => API.request(`/clientes/${id}`, { method: 'DELETE' })
  },

  fornecedores: {
    list: (p) => API.request(`/fornecedores?${new URLSearchParams(p)}`),
    all: () => API.request('/fornecedores/all'),
    get: (id) => API.request(`/fornecedores/${id}`),
    create: (d) => API.request('/fornecedores', { method: 'POST', body: d }),
    update: (id, d) => API.request(`/fornecedores/${id}`, { method: 'PUT', body: d }),
    delete: (id) => API.request(`/fornecedores/${id}`, { method: 'DELETE' })
  },

  categorias: {
    list: (p) => API.request(`/categorias?${new URLSearchParams(p)}`),
    all: () => API.request('/categorias/all'),
    get: (id) => API.request(`/categorias/${id}`),
    create: (d) => API.request('/categorias', { method: 'POST', body: d }),
    update: (id, d) => API.request(`/categorias/${id}`, { method: 'PUT', body: d }),
    delete: (id) => API.request(`/categorias/${id}`, { method: 'DELETE' })
  },

  estoque: {
    list: (p) => API.request(`/estoque?${new URLSearchParams(p)}`)
  },

  compras: {
    list: (p) => API.request(`/compras?${new URLSearchParams(p || {})}`),
    get: (id) => API.request(`/compras/${id}`),
    create: (d) => API.request('/compras', { method: 'POST', body: d }),
    update: (id, d) => API.request(`/compras/${id}`, { method: 'PUT', body: d }),
    delete: (id) => API.request(`/compras/${id}`, { method: 'DELETE' }),
    aprovar: (id) => API.request(`/compras/${id}/aprovar`, { method: 'POST', body: {} }),
    recusar: (id) => API.request(`/compras/${id}/recusar`, { method: 'POST', body: {} }),
    receber: (id) => API.request(`/compras/${id}/receber`, { method: 'POST', body: {} }),
    xmlList: (p) => API.request(`/compras/xml?${new URLSearchParams(p || {})}`),
    xmlGet: (id) => API.request(`/compras/xml/${id}`),
    xmlImport: (d) => API.request('/compras/xml/import', { method: 'POST', body: d }),
    xmlSefaz: () => API.request('/compras/xml/sefaz', { method: 'POST', body: {} }),
    xmlSalvar: (id, d) => API.request(`/compras/xml/${id}`, { method: 'PUT', body: d }),
    xmlConfirmar: (id, d) => API.request(`/compras/xml/${id}/confirmar`, { method: 'POST', body: d || {} })
  },

  ecommerce: {
    config: () => API.request('/ecommerce/config'),
    saveConfig: (d) => API.request('/ecommerce/config', { method: 'PUT', body: d }),
    tokens: () => API.request('/ecommerce/tokens'),
    criarToken: (d) => API.request('/ecommerce/tokens', { method: 'POST', body: d }),
    deleteToken: (id) => API.request(`/ecommerce/tokens/${id}`, { method: 'DELETE' }),
    pedidos: (p) => API.request(`/ecommerce/pedidos?${new URLSearchParams(p || {})}`),
    importar: (d) => API.request('/ecommerce/pedidos', { method: 'POST', body: d }),
    log: (p) => API.request(`/ecommerce/log?${new URLSearchParams(p || {})}`)
  },

  rh: {
    grades: {
      list: (p) => API.request(`/rh/grades?${new URLSearchParams(p || {})}`),
      all: () => API.request('/rh/grades/all'),
      get: (id) => API.request(`/rh/grades/${id}`),
      create: (d) => API.request('/rh/grades', { method: 'POST', body: d }),
      update: (id, d) => API.request(`/rh/grades/${id}`, { method: 'PUT', body: d }),
      delete: (id) => API.request(`/rh/grades/${id}`, { method: 'DELETE' })
    },
    funcionarios: {
      list: (p) => API.request(`/rh/funcionarios?${new URLSearchParams(p || {})}`),
      all: () => API.request('/rh/funcionarios/all'),
      get: (id) => API.request(`/rh/funcionarios/${id}`),
      create: (d) => API.request('/rh/funcionarios', { method: 'POST', body: d }),
      update: (id, d) => API.request(`/rh/funcionarios/${id}`, { method: 'PUT', body: d }),
      delete: (id) => API.request(`/rh/funcionarios/${id}`, { method: 'DELETE' })
    },
    pontos: {
      list: (p) => API.request(`/rh/pontos?${new URLSearchParams(p || {})}`),
      create: (d) => API.request('/rh/pontos', { method: 'POST', body: d }),
      delete: (id) => API.request(`/rh/pontos/${id}`, { method: 'DELETE' })
    },
    folha: (p) => API.request(`/rh/folhas?${new URLSearchParams(p || {})}`)
  },

  gerencia: {
    orcamentos: (p) => API.request(`/gerencia/orcamentos?${new URLSearchParams(p || {})}`),
    orcamento: (id) => API.request(`/gerencia/orcamentos/${id}`),
    aprovarOrcamento: (id) => API.request(`/gerencia/orcamentos/${id}/aprovar`, { method: 'POST', body: {} }),
    recusarOrcamento: (id) => API.request(`/gerencia/orcamentos/${id}/recusar`, { method: 'POST', body: {} }),
    converterOrcamento: (id, d) => API.request(`/gerencia/orcamentos/${id}/converter`, { method: 'POST', body: d || {} }),
    fechamentos: (p) => API.request(`/gerencia/fechamentos?${new URLSearchParams(p || {})}`),
    conferirFechamento: (id, d) => API.request(`/gerencia/fechamentos/${id}/conferir`, { method: 'POST', body: d || {} }),
    inventario: (p) => API.request(`/gerencia/inventario?${new URLSearchParams(p || {})}`),
    salvarInventario: (d) => API.request('/gerencia/inventario', { method: 'POST', body: d }),
    estoque: (p) => API.request(`/gerencia/estoque?${new URLSearchParams(p || {})}`)
  },

  crm: {
    list: (p) => API.request(`/crm?${new URLSearchParams(p || {})}`),
    get: (id) => API.request(`/crm/${id}`),
    create: (d) => API.request('/crm', { method: 'POST', body: d }),
    update: (id, d) => API.request(`/crm/${id}`, { method: 'PUT', body: d }),
    mover: (id, etapa) => API.request(`/crm/${id}/mover`, { method: 'POST', body: { etapa } }),
    ganhar: (id) => API.request(`/crm/${id}/ganhar`, { method: 'POST', body: {} }),
    perder: (id) => API.request(`/crm/${id}/perder`, { method: 'POST', body: {} }),
    delete: (id) => API.request(`/crm/${id}`, { method: 'DELETE' }),
    config: () => API.request('/crm/config'),
    saveConfig: (d) => API.request('/crm/config', { method: 'PUT', body: d }),
    interacoes: (id) => API.request(`/crm/${id}/interacoes`),
    addInteracao: (id, d) => API.request(`/crm/${id}/interacoes`, { method: 'POST', body: d })
  },

  contratos: {
    list: (p) => API.request(`/contratos?${new URLSearchParams(p || {})}`),
    get: (id) => API.request(`/contratos/${id}`),
    create: (d) => API.request('/contratos', { method: 'POST', body: d }),
    update: (id, d) => API.request(`/contratos/${id}`, { method: 'PUT', body: d }),
    faturar: (id) => API.request(`/contratos/${id}/faturar`, { method: 'POST', body: {} }),
    reajustar: (id, d) => API.request(`/contratos/${id}/reajustar`, { method: 'POST', body: d || {} }),
    delete: (id) => API.request(`/contratos/${id}`, { method: 'DELETE' })
  },

  bancos: {
    list: () => API.request('/bancos'),
    create: (d) => API.request('/bancos', { method: 'POST', body: d }),
    update: (id, d) => API.request(`/bancos/${id}`, { method: 'PUT', body: d }),
    delete: (id) => API.request(`/bancos/${id}`, { method: 'DELETE' }),
    extrato: (id, p) => API.request(`/bancos/${id}/extrato?${new URLSearchParams(p || {})}`),
    importar: (id, d) => API.request(`/bancos/${id}/extrato`, { method: 'POST', body: d }),
    conciliacao: (p) => API.request(`/conciliacao?${new URLSearchParams(p || {})}`),
    conciliar: (d) => API.request('/conciliacao', { method: 'POST', body: d }),
    ignorar: (id) => API.request('/conciliacao/ignorar', { method: 'POST', body: { extrato_id: id } }),
    fluxo: (p) => API.request(`/fluxo?${new URLSearchParams(p || {})}`)
  },

  nfe: {
    list: (p) => API.request(`/nfe?${new URLSearchParams(p || {})}`),
    get: (id) => API.request(`/nfe/${id}`),
    create: (d) => API.request('/nfe', { method: 'POST', body: d }),
    emitir: (id) => API.request(`/nfe/${id}/emitir`, { method: 'POST', body: {} }),
    cancelar: (id) => API.request(`/nfe/${id}/cancelar`, { method: 'POST', body: {} }),
    xmlUrl: (id) => `/api/nfe/${id}/xml`,
    daVenda: (id) => API.request(`/nfe/da-venda/${id}`, { method: 'POST', body: {} })
  },

  nfse: {
    list: (p) => API.request(`/nfse?${new URLSearchParams(p || {})}`),
    get: (id) => API.request(`/nfse/${id}`),
    create: (d) => API.request('/nfse', { method: 'POST', body: d }),
    emitir: (id) => API.request(`/nfse/${id}/emitir`, { method: 'POST', body: {} }),
    cancelar: (id) => API.request(`/nfse/${id}/cancelar`, { method: 'POST', body: {} }),
    xmlUrl: (id) => `/api/nfse/${id}/xml`,
    daOs: (id) => API.request(`/nfse/da-os/${id}`, { method: 'POST', body: {} })
  },

  producao: {
    list: (p) => API.request(`/producao?${new URLSearchParams(p || {})}`),
    get: (id) => API.request(`/producao/${id}`),
    create: (d) => API.request('/producao', { method: 'POST', body: d }),
    iniciar: (id) => API.request(`/producao/${id}/iniciar`, { method: 'POST', body: {} }),
    concluir: (id) => API.request(`/producao/${id}/concluir`, { method: 'POST', body: {} }),
    cancelar: (id) => API.request(`/producao/${id}/cancelar`, { method: 'POST', body: {} }),
    curvaAbc: (p) => API.request(`/curva-abc?${new URLSearchParams(p || {})}`)
  },

  produtos: {
    list: (p) => API.request(`/produtos?${new URLSearchParams(p)}`),
    all: () => API.request('/produtos/all'),
    get: (id) => API.request(`/produtos/${id}`),
    byCodigo: (codigo) => API.request(`/produtos/codigo/${encodeURIComponent(codigo)}`),
    create: (d) => API.request('/produtos', { method: 'POST', body: d }),
    update: (id, d) => API.request(`/produtos/${id}`, { method: 'PUT', body: d }),
    delete: (id) => API.request(`/produtos/${id}`, { method: 'DELETE' }),
    estoque: (id, d) => API.request(`/produtos/${id}/estoque`, { method: 'POST', body: d }),
    movimentos: (id) => API.request(`/produtos/${id}/estoque`),
    promocoes: (id) => API.request(`/produtos/${id}/promocoes`),
    addPromocao: (id, d) => API.request(`/produtos/${id}/promocoes`, { method: 'POST', body: d }),
    formatos: () => API.request('/produtos/formatos'),
    importar: (d) => API.request('/produtos/import', { method: 'POST', body: d }),
    exportUrl: (formato) => `/api/produtos/export?formato=${encodeURIComponent(formato || 'csv')}`,
    modeloUrl: (formato) => `/api/produtos/modelo?formato=${encodeURIComponent(formato || 'csv')}`
  },
  promocoes: {
    list: () => API.request('/promocoes'),
    update: (id, d) => API.request(`/promocoes/${id}`, { method: 'PUT', body: d }),
    delete: (id) => API.request(`/promocoes/${id}`, { method: 'DELETE' })
  },

  ordensServico: {
    stats: () => API.request('/ordens-servico/stats'),
    list: (p) => API.request(`/ordens-servico?${new URLSearchParams(p)}`),
    get: (id) => API.request(`/ordens-servico/${id}`),
    create: (d) => API.request('/ordens-servico', { method: 'POST', body: d }),
    update: (id, d) => API.request(`/ordens-servico/${id}`, { method: 'PUT', body: d }),
    delete: (id) => API.request(`/ordens-servico/${id}`, { method: 'DELETE' }),
    addItem: (id, d) => API.request(`/ordens-servico/${id}/itens`, { method: 'POST', body: d }),
    removeItem: (id, itemId) => API.request(`/ordens-servico/${id}/itens/${itemId}`, { method: 'DELETE' })
  },

  usuarios: {
    list: (p) => API.request(`/usuarios?${new URLSearchParams(p)}`),
    get: (id) => API.request(`/usuarios/${id}`),
    create: (d) => API.request('/usuarios', { method: 'POST', body: d }),
    update: (id, d) => API.request(`/usuarios/${id}`, { method: 'PUT', body: d }),
    delete: (id) => API.request(`/usuarios/${id}`, { method: 'DELETE' })
  },
  perfis: {
    list: () => API.request('/perfis'),
    get: (id) => API.request(`/perfis/${id}`),
    update: (id, d) => API.request(`/perfis/${id}`, { method: 'PUT', body: d })
  },

  caixa: {
    status: () => API.request('/caixa/status'),
    abrir: (d) => API.request('/caixa/abrir', { method: 'POST', body: d }),
    fechar: () => API.request('/caixa/fechar', { method: 'POST' }),
    historico: () => API.request('/caixa/historico'),
    movimentos: (p) => API.request(`/caixa/movimentos?${new URLSearchParams(p || {})}`),
    movimento: (id) => API.request(`/caixa/movimentos/${id}`),
    createMovimento: (d) => API.request('/caixa/movimentos', { method: 'POST', body: d }),
    updateMovimento: (id, d) => API.request(`/caixa/movimentos/${id}`, { method: 'PUT', body: d }),
    deleteMovimento: (id) => API.request(`/caixa/movimentos/${id}`, { method: 'DELETE' })
  },

  vendas: {
    list: (p) => API.request(`/vendas?${new URLSearchParams(p)}`),
    get: (id) => API.request(`/vendas/${id}`),
    create: (d) => API.request('/vendas', { method: 'POST', body: d }),
    cancelar: (id, justificativa) => API.request(`/vendas/${id}/cancelar`, { method: 'POST', body: { justificativa } })
  },

  orcamentos: {
    list: (p) => API.request(`/orcamentos?${new URLSearchParams(p || {})}`),
    get: (id) => API.request(`/orcamentos/${id}`),
    create: (d) => API.request('/orcamentos', { method: 'POST', body: d }),
    delete: (id) => API.request(`/orcamentos/${id}`, { method: 'DELETE' })
  },

  financeiro: {
    list: (p) => API.request(`/financeiro?${new URLSearchParams(p)}`),
    get: (id) => API.request(`/financeiro/${id}`),
    stats: () => API.request('/financeiro/stats'),
    inadimplencia: (id) => API.request(`/financeiro/cliente/${id}/inadimplencia`),
    create: (d) => API.request('/financeiro', { method: 'POST', body: d }),
    update: (id, d) => API.request(`/financeiro/${id}`, { method: 'PUT', body: d }),
    delete: (id) => API.request(`/financeiro/${id}`, { method: 'DELETE' })
  },

  relatorio: (p) => API.request(`/relatorio?${new URLSearchParams(p || {})}`),

  dre: {
    get: (p) => API.request(`/dre?${new URLSearchParams(p || {})}`),
    txtUrl: (p) => `/api/dre.txt?${new URLSearchParams(p || {})}`,
    csvUrl: (p) => `/api/dre.csv?${new URLSearchParams(p || {})}`
  },

  contador: {
    nfe: (p) => API.request(`/contador/nfe?${new URLSearchParams(p || {})}`),
    xmlZipUrl: (p) => `/api/contador/nfe/xml.zip?${new URLSearchParams(p || {})}`,
    xmlFiscal: (p) => API.request(`/contador/xml-fiscal?${new URLSearchParams(p || {})}`),
    xmlFiscalZipUrl: (p) => `/api/contador/xml-fiscal.zip?${new URLSearchParams(p || {})}`,
    compras: (p) => API.request(`/contador/compras?${new URLSearchParams(p || {})}`),
    comprasCsvUrl: (p) => `/api/contador/compras.csv?${new URLSearchParams(p || {})}`,
    extrato: (p) => API.request(`/contador/extrato?${new URLSearchParams(p || {})}`),
    extratoTxtUrl: (p) => `/api/contador/extrato.txt?${new URLSearchParams(p || {})}`,
    extratoCsvUrl: (p) => `/api/contador/extrato.csv?${new URLSearchParams(p || {})}`,
    sped: (p) => API.request(`/contador/sped?${new URLSearchParams(p || {})}`),
    spedTxtUrl: (p) => `/api/contador/sped.txt?${new URLSearchParams(p || {})}`
  },

  impressoras: {
    list: (p) => API.request(`/impressoras?${new URLSearchParams(p || {})}`),
    opcoes: () => API.request('/impressoras/opcoes'),
    ativa: () => API.request('/impressoras/ativa'),
    get: (id) => API.request(`/impressoras/${id}`),
    create: (d) => API.request('/impressoras', { method: 'POST', body: d }),
    update: (id, d) => API.request(`/impressoras/${id}`, { method: 'PUT', body: d }),
    delete: (id) => API.request(`/impressoras/${id}`, { method: 'DELETE' })
  },

  backups: {
    list: (p) => API.request(`/backups?${new URLSearchParams(p || {})}`),
    status: () => API.request('/backups/status'),
    criar: (d) => API.request('/backups', { method: 'POST', body: d || {} }),
    downloadUrl: (id) => `/api/backups/${id}/download`,
    restaurar: (id, d) => API.request(`/backups/${id}/restaurar`, { method: 'POST', body: d }),
    restaurarArquivo: (d) => API.request('/backups/restaurar-arquivo', { method: 'POST', body: d }),
    delete: (id) => API.request(`/backups/${id}`, { method: 'DELETE' }),
    verificarAtualizacao: () => API.request('/backups/verificar-atualizacao', { method: 'POST', body: {} })
  }
};

function formatCurrency(v) {
  return 'R$' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function parseDate(d) {
  if (!d) return null;
  if (d instanceof Date) return isNaN(d) ? null : d;
  const raw = String(d).trim();
  const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/);
  if (m) {
    return new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
  }
  const dt = new Date(raw);
  return isNaN(dt) ? null : dt;
}

function formatDate(d) {
  const dt = parseDate(d);
  if (!dt) return d || '-';
  return dt.toLocaleDateString('pt-BR');
}

function formatDateTime(d) {
  const dt = parseDate(d);
  if (!dt) return d || '-';
  return dt.toLocaleString('pt-BR');
}

function hojeLocalIso() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function escapeHtml(v) {
  return String(v ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function toInputDate(d) {
  if (!d) return '';
  return String(d).slice(0, 10);
}

function statusClass(status) {
  const map = {
    'Aberta': 'aberta', 'Em andamento': 'andamento',
    'Pronta para entrega': 'pronta', 'Entregue': 'entregue',
    'Cancelada': 'cancelada', 'Pendente': 'pendente',
    'Pago': 'pago', 'Concluída': 'pago',
    'Aguardando': 'compra-aguardando', 'Aprovado': 'compra-aprovado',
    'Recusado': 'compra-recusado', 'Recebido': 'compra-recebido',
    'Aberto': 'compra-aguardando', 'Convertido': 'compra-recebido'
  };
  return map[status] || 'aberta';
}

function showToast(msg, type = '') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast ' + type;
  t.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.add('hidden'), 3000);
}

function openModal(title, body, footer) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = body;
  document.getElementById('modal-footer').innerHTML = footer || '';
  document.getElementById('modal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modal').classList.add('hidden');
  document.querySelector('.modal-box')?.classList.remove('wide', 'xl');
}

function renderPagination(container, page, totalPages, total, limit, onChange) {
  container.innerHTML = `
    <div class="pagination">
      <div class="pagination-left">
        <span>Exibir</span>
        <select id="page-limit">${[15, 30, 50].map(n => `<option value="${n}" ${n == limit ? 'selected' : ''}>${n}</option>`).join('')}</select>
      </div>
      <div class="pagination-info">Página ${page}/${totalPages} | ${total} registros</div>
      <div class="pagination-btns">
        <button id="page-prev" ${page <= 1 ? 'disabled' : ''}><i class="fas fa-chevron-left"></i></button>
        <button id="page-next" ${page >= totalPages ? 'disabled' : ''}><i class="fas fa-chevron-right"></i></button>
      </div>
    </div>`;
  container.querySelector('#page-limit').onchange = (e) => onChange(1, +e.target.value);
  container.querySelector('#page-prev').onclick = () => onChange(page - 1, limit);
  container.querySelector('#page-next').onclick = () => onChange(page + 1, limit);
}

function renderTableToolbar(search, totalLabel, btnLabel, onSearch, onNew) {
  return `
    <div class="toolbar">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input type="text" placeholder="Pesquisar..." value="${search || ''}" id="table-search">
      </div>
      <span class="toolbar-info">${totalLabel}</span>
      <div class="toolbar-spacer"></div>
      ${btnLabel ? `<button class="btn btn-primary" id="table-new"><i class="fas fa-plus"></i> ${btnLabel}</button>` : ''}
    </div>`;
}

function debounce(fn, ms) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}
