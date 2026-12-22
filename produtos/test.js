const assert = require('assert');
const db = require('../database');
const tipos = require('./tipos');

const produtoTesteBusca = {
  nome: 'PASTILHA FREIO TR',
  marca: 'Marca Fictícia',
  aplicacao: 'XRE 300 2009-2012, NX 400, Falcon',
  descricao: 'Pastilha dianteira',
  categoria: 'Freios',
  codigo: 'PAST-123'
};
assert.strictEqual(tipos.produtoCorrespondeBusca(produtoTesteBusca, 'pastilha Falcon'), true);
assert.strictEqual(tipos.produtoCorrespondeBusca(produtoTesteBusca, 'Falcon pastilha'), true);
assert.strictEqual(tipos.produtoCorrespondeBusca(produtoTesteBusca, 'Marca Fictícia pastilha'), true);
assert.strictEqual(tipos.produtoCorrespondeBusca(produtoTesteBusca, 'MÁRCA FÍCTÍCIA pastilha'), true);
assert.strictEqual(tipos.produtoCorrespondeBusca(produtoTesteBusca, 'pastilha XRE 2010'), true);
assert.strictEqual(tipos.produtoCorrespondeBusca(produtoTesteBusca, 'freio'), true);
assert.strictEqual(tipos.produtoCorrespondeBusca(produtoTesteBusca, 'pastilha Honda'), false);

function perto(a, b, msg) {
  assert.ok(Math.abs(Number(a) - Number(b)) < 0.005, `${msg}: esperado ${b}, obtido ${a}`);
}

assert.strictEqual(tipos.normalizarTipo('Serviço'), 'servico');
assert.strictEqual(tipos.normalizarTipo('PESAVEL'), 'pesavel');
assert.strictEqual(tipos.normalizarTipo('kit'), 'kit');
assert.strictEqual(tipos.normalizarTipo(''), 'produto');
assert.strictEqual(tipos.controlaEstoque({ tipo: 'servico' }), false);
assert.strictEqual(tipos.controlaEstoque({ tipo: 'produto', controla_estoque: 1 }), true);
assert.strictEqual(tipos.ehFracionado({ tipo: 'pesavel' }), true);
assert.strictEqual(tipos.ehFracionado({ tipo: 'produto', fracionado: 1 }), true);
assert.strictEqual(tipos.calcularEstoqueDisponivel({ tipo: 'servico' }), null);
perto(tipos.calcularEstoqueDisponivel({ tipo: 'pesavel', estoque: 1.25, controla_estoque: 1 }), 1.25, 'pesavel');

const MARK = 'TIPO-TESTE';
const tx = db.transaction(() => {
  const ins = db.prepare(`INSERT INTO produtos (nome, codigo, descricao, preco, preco_custo, estoque, estoque_minimo, categoria, tipo, controla_estoque, fracionado, unidade, ativo)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`);
  const garrafa = ins.run(`${MARK} Garrafa`, 'TIPO-GARRAFA', '', 80, 40, 2, 0, 'Teste', 'produto', 1, 0, 'UN').lastInsertRowid;
  const pecaA = ins.run(`${MARK} Peca A`, 'TIPO-PECA-A', '', 10, 4, 5, 0, 'Teste', 'produto', 1, 0, 'UN').lastInsertRowid;
  const pecaB = ins.run(`${MARK} Peca B`, 'TIPO-PECA-B', '', 15, 6, 3, 0, 'Teste', 'produto', 1, 0, 'UN').lastInsertRowid;
  const servico = ins.run(`${MARK} Formatacao`, 'TIPO-SERV', '', 80, 0, 0, 0, 'Teste', 'servico', 0, 0, 'UN').lastInsertRowid;
  const pesavel = ins.run(`${MARK} Queijo`, 'TIPO-KG', '', 40, 20, 1.5, 0, 'Teste', 'pesavel', 1, 1, 'KG').lastInsertRowid;
  const kit = ins.run(`${MARK} Combo`, 'TIPO-KIT', '', 30, 10, 0, 0, 'Teste', 'kit', 1, 0, 'UN').lastInsertRowid;
  const pastilha = ins.run('PASTILHA FREIO TR', 'ACEITE-PASTILHA', 'Pastilha dianteira', 100, 50, 5, 0, 'Freios', 'produto', 1, 0, 'UN').lastInsertRowid;
  db.prepare('UPDATE produtos SET marca=?, aplicacao=? WHERE id=?')
    .run('Marca Fictícia', 'XRE 300 2009-2012, NX 400, Falcon', pastilha);
  const pastilhaSalva = db.prepare('SELECT * FROM produtos WHERE id=?').get(pastilha);
  assert.strictEqual(pastilhaSalva.marca, 'Marca Fictícia');
  assert.strictEqual(pastilhaSalva.aplicacao, 'XRE 300 2009-2012, NX 400, Falcon');
  assert.strictEqual(tipos.produtoCorrespondeBusca(pastilhaSalva, 'pastilha Falcon'), true);
  assert.strictEqual(tipos.produtoCorrespondeBusca(pastilhaSalva, 'Falcon pastilha'), true);
  assert.strictEqual(tipos.produtoCorrespondeBusca(pastilhaSalva, 'Marca Fictícia pastilha'), true);
  assert.strictEqual(tipos.produtoCorrespondeBusca(pastilhaSalva, 'pastilha XRE 2010'), true);
  assert.strictEqual(db.prepare('SELECT aplicacao FROM produtos WHERE id=?').get(garrafa).aplicacao, null);
  db.prepare('INSERT INTO produto_composicao (produto_id, item_id, quantidade) VALUES (?,?,?)').run(kit, pecaA, 2);
  db.prepare('INSERT INTO produto_composicao (produto_id, item_id, quantidade) VALUES (?,?,?)').run(kit, pecaB, 1);

  const kitRow = {
    id: kit, tipo: 'kit', controla_estoque: 1,
    composicao: [
      { quantidade: 2, produto: { tipo: 'produto', estoque: 5, controla_estoque: 1 } },
      { quantidade: 1, produto: { tipo: 'produto', estoque: 3, controla_estoque: 1 } }
    ]
  };
  assert.strictEqual(tipos.calcularEstoqueDisponivel(kitRow, {
    itensKit: kitRow.composicao
  }), 2, 'kit limitado pelo item A (5/2=2)');

  function estoqueDe(id) {
    return Number(db.prepare('SELECT estoque FROM produtos WHERE id = ?').get(id).estoque);
  }

  function baixarUnidade(prod, quantidade) {
    const consumo = Number(prod.estoque_consumo) || 0;
    const origemId = prod.estoque_origem_id && consumo > 0 ? prod.estoque_origem_id : null;
    const alvoId = origemId || prod.id;
    const qtdBaixa = tipos.arred(origemId ? quantidade * consumo : quantidade);
    const alvo = db.prepare('SELECT estoque FROM produtos WHERE id = ?').get(alvoId);
    const anterior = Number(alvo?.estoque) || 0;
    if (anterior + 1e-9 < qtdBaixa) throw new Error('Estoque insuficiente');
    const novo = tipos.arred(anterior - qtdBaixa);
    db.prepare('UPDATE produtos SET estoque = ? WHERE id = ?').run(novo, alvoId);
    return novo;
  }

  baixarUnidade({ id: pecaA }, 2);
  baixarUnidade({ id: pecaB }, 1);
  perto(estoqueDe(pecaA), 3, 'kit baixa peca A');
  perto(estoqueDe(pecaB), 2, 'kit baixa peca B');

  baixarUnidade({ id: pesavel }, 0.25);
  perto(estoqueDe(pesavel), 1.25, 'pesavel baixa 0,25');

  const estServ = estoqueDe(servico);
  perto(estServ, 0, 'servico sem estoque');

  perto(estoqueDe(garrafa), 2, 'garrafa intacta no teste de kit');

  console.log('TIPOS OK: servico/kit/pesavel');

  const CAT = 'CAT-TESTE';
  const catIns = db.prepare('INSERT INTO produto_categorias (nome, descricao, ativo) VALUES (?,?,1)');
  const catId = catIns.run(`${CAT} Bebidas`, 'Grupo de teste').lastInsertRowid;
  const catRow = db.prepare('SELECT * FROM produto_categorias WHERE id = ?').get(catId);
  assert.strictEqual(catRow.nome, `${CAT} Bebidas`);
  const dup = db.prepare('SELECT id FROM produto_categorias WHERE lower(nome) = lower(?) AND ativo = 1').get(`${CAT} Bebidas`);
  assert.ok(dup);
  const prodCat = ins.run(`${CAT} Prod`, 'CAT-P1', '', 10, 4, 1, 0, `${CAT} Bebidas`, 'produto', 1, 0, 'UN').lastInsertRowid;
  db.prepare('UPDATE produto_categorias SET nome=? WHERE id=?').run(`${CAT} Drinks`, catId);
  db.prepare('UPDATE produtos SET categoria = ? WHERE lower(IFNULL(categoria,\'\')) = lower(?)').run(`${CAT} Drinks`, `${CAT} Bebidas`);
  const prodAfter = db.prepare('SELECT categoria FROM produtos WHERE id = ?').get(prodCat);
  assert.strictEqual(prodAfter.categoria, `${CAT} Drinks`);
  const usados = db.prepare('SELECT COUNT(*) as c FROM produtos WHERE ativo = 1 AND lower(IFNULL(categoria,\'\')) = lower(?)').get(`${CAT} Drinks`).c;
  assert.ok(usados >= 1, 'categoria em uso nao deve ser excluida');
  console.log('CATEGORIAS OK: cadastro e rename nos produtos');

  const estoqueMod = require('./estoque');
  assert.strictEqual(estoqueMod.situacaoDe({ tipo: 'servico' }), 'nao_controla');
  assert.strictEqual(estoqueMod.situacaoDe({ tipo: 'produto', controla_estoque: 1, estoque: 10, estoque_minimo: 2 }), 'ok');
  assert.strictEqual(estoqueMod.situacaoDe({ tipo: 'produto', controla_estoque: 1, estoque: 2, estoque_minimo: 2 }), 'baixo');
  assert.strictEqual(estoqueMod.situacaoDe({ tipo: 'produto', controla_estoque: 1, estoque: 0, estoque_minimo: 2 }), 'zerado');
  perto(estoqueMod.valorEstoque({ tipo: 'produto', estoque: 4, preco_custo: 2.5 }), 10, 'valor estoque');
  assert.strictEqual(estoqueMod.valorEstoque({ tipo: 'servico', estoque: 4, preco_custo: 2.5 }), 0);
  const resumo = estoqueMod.resumir([
    { situacao: 'ok', valor_estoque: 10 },
    { situacao: 'baixo', valor_estoque: 4 },
    { situacao: 'zerado', valor_estoque: 0 },
    { situacao: 'nao_controla', valor_estoque: 0 }
  ]);
  assert.strictEqual(resumo.itens, 4);
  assert.strictEqual(resumo.ok, 1);
  assert.strictEqual(resumo.baixo, 1);
  assert.strictEqual(resumo.zerado, 1);
  perto(resumo.valor, 14, 'resumo valor');
  const EST = 'EST-TESTE';
  const estOk = ins.run(`${EST} Ok`, 'EST-OK', '', 20, 5, 8, 2, `${CAT} Drinks`, 'produto', 1, 0, 'UN').lastInsertRowid;
  const estBaixo = ins.run(`${EST} Baixo`, 'EST-BAIXO', '', 20, 5, 1, 2, `${CAT} Drinks`, 'produto', 1, 0, 'UN').lastInsertRowid;
  const estZero = ins.run(`${EST} Zero`, 'EST-ZERO', '', 20, 5, 0, 2, `${CAT} Drinks`, 'produto', 1, 0, 'UN').lastInsertRowid;
  db.prepare('UPDATE produtos SET marca=?, localizacao=? WHERE id=?').run('MarcaX', 'Prateleira Z', estOk);
  const rowOk = db.prepare('SELECT * FROM produtos WHERE id = ?').get(estOk);
  const rowBaixo = db.prepare('SELECT * FROM produtos WHERE id = ?').get(estBaixo);
  const rowZero = db.prepare('SELECT * FROM produtos WHERE id = ?').get(estZero);
  assert.strictEqual(estoqueMod.situacaoDe(rowOk), 'ok');
  assert.strictEqual(estoqueMod.situacaoDe(rowBaixo), 'baixo');
  assert.strictEqual(estoqueMod.situacaoDe(rowZero), 'zerado');
  const buscaLocal = db.prepare("SELECT id FROM produtos WHERE ativo = 1 AND IFNULL(localizacao,'') LIKE ?").all('%Prateleira Z%');
  assert.ok(buscaLocal.some(r => r.id === estOk), 'busca por localizacao');
  console.log('ESTOQUE OK: situacao, valor, busca por local');

  throw new Error('__ROLLBACK__');
});

let ok = false;
try {
  tx();
} catch (e) {
  if (e.message === '__ROLLBACK__') ok = true;
  else throw e;
}
assert.ok(ok, 'transacao deveria ter feito rollback');
console.log('Todos os testes de tipos de produto passaram (rollback aplicado, banco intacto).');
