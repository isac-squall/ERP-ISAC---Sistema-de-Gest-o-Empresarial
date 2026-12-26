module.exports = [
  {
    id: 'login',
    modulo: 'Login',
    sessao: 'Acesso ao sistema',
    pagina: 'login',
    titulo: 'Como entrar no ERP ISAC',
    keywords: 'login entrar senha email acesso autenticacao sair logout usuario',
    conteudo: `O acesso e feito na tela inicial com e-mail e senha individuais. Na primeira abertura de uma base sem administrador ativo, crie o administrador na tela inicial. Use uma senha exclusiva com pelo menos 10 caracteres. Se as credenciais estiverem erradas, o sistema exibe Credenciais invalidas. Para sair, use o menu do usuario no canto superior direito e clique em Sair.`,
    passos: [
      'Abra o sistema no navegador.',
      'Informe e-mail e senha.',
      'Clique em Entrar.',
      'O menu lateral mostra apenas as telas liberadas para o cargo.'
    ]
  },
  {
    id: 'dashboard',
    modulo: 'Dashboard',
    sessao: 'Visao geral',
    pagina: 'dashboard',
    titulo: 'Painel inicial com indicadores',
    keywords: 'dashboard inicio metricas resumo vendas estoque os contas grafico atalho atrasado saldo',
    conteudo: `O Dashboard e a tela inicial. No topo ha atalhos (Nova venda, Cadastrar cliente, Nova OS, Contas a receber). Mostra vendas do dia e do mes, saldo liquido (a receber menos a pagar), clientes, produtos, estoque baixo, OS abertas e prontas, contas e vendas recentes. Listas de contas atrasadas e OS prontas abrem WhatsApp para cobrar ou avisar o cliente. O grafico de receita (Semana, Mes, Ano) sempre mostra o eixo, mesmo sem movimento. Use o sino no cabecalho para alertas.`,
    passos: [
      'Acesse Dashboard no menu lateral.',
      'Use os botoes de acao rapida no topo.',
      'Confira atrasados e OS prontas; clique no WhatsApp para avisar o cliente.',
      'Troque Semana/Mes/Ano no grafico de receita.',
      'Clique no sino para ver notificacoes.'
    ]
  },
  {
    id: 'vendas-pdv',
    modulo: 'Realizar vendas',
    sessao: 'PDV e carrinho',
    pagina: 'vendas',
    titulo: 'Como vender no caixa',
    keywords: 'venda pdv caixa livre carrinho item produto finalizar f7 f8 f3 aba cliente visitante nfce nota fiscal fiado crediario margem taxa pix qrcode chave',
    conteudo: `A tela Realizar vendas e o PDV. O caixa precisa estar aberto; se estiver fechado, o sistema pede para ir em Gerenciar caixa. A venda comeca vazia (Caixa livre). Busque o item, monte o carrinho, escolha o cliente (padrao Visitante) e finalize com F7. Formas de pagamento: Dinheiro, Cartao Debito, Cartao Credito, PIX e Fiado. Ao escolher PIX, o PDV gera o QR Code da chave cadastrada em Configuracoes (copia e cola com o valor). Venda a vista lanca Receita Pago no Financeiro; Fiado exige cliente cadastrado e gera Contas a receber. Taxas de cartao/PIX descontam o liquido. Cliente inadimplente recebe alerta. O painel mostra margem estimada (preco menos custo). Se a NFC-e estiver habilitada, o F7 pode emitir a nota automaticamente.`,
    passos: [
      'Abra o caixa em Gerenciar caixa.',
      'Entre em Realizar vendas.',
      'Se quiser, clique no botao Visitante para selecionar o cliente.',
      'Busque o produto, categoria ou ordem de servico na lupa.',
      'Ajuste quantidades no carrinho.',
      'Pressione F7, escolha o pagamento e confirme. No PIX, mostre o QR Code ao cliente.',
      'Imprima o cupom se desejar.'
    ]
  },
  {
    id: 'vendas-lupa',
    modulo: 'Realizar vendas',
    sessao: 'Lupa de busca',
    pagina: 'vendas',
    titulo: 'Buscar produto, categoria ou ordem de servico',
    keywords: 'lupa buscar pesquisa produto categoria ordem servico os notebook celular placa peca dropdown',
    conteudo: `A lupa do PDV abre o menu BUSCAR EM com tres opcoes. Produto: nome, codigo de barras, SKU ou ID. Categoria: lista produtos da categoria digitada. Ordem de servico: cliente, placa, modelo, problema ou numero da OS. Clique na seta ao lado da lupa, escolha o tipo, digite e clique no resultado para adicionar ao carrinho. A OS entra com cada peca e servico lancados (estoque da peca ja foi baixado na OS). Ordens Entregue ou Cancelada nao entram na cobranca. A mesma OS nao pode ser adicionada duas vezes.`,
    passos: [
      'Clique na lupa com a seta no campo de busca.',
      'Escolha Produto, Categoria ou Ordem de servico.',
      'Digite o termo (ex.: notebook, celular, OS 2).',
      'Clique no resultado para colocar no carrinho.',
      'No caso de OS, o cliente da ordem e preenchido automaticamente se a aba estiver em Visitante.'
    ]
  },
  {
    id: 'vendas-os',
    modulo: 'Realizar vendas',
    sessao: 'Cobrar ordem de servico',
    pagina: 'vendas',
    titulo: 'Cobrar OS no caixa',
    keywords: 'cobrar os ordem servico notebook celular peca placa lucro valor previsto entregue finalizar nfce',
    conteudo: `Para cobrar uma OS, use a lupa em Ordem de servico. O PDV puxa pecas e servicos da OS (tag OS em cada linha). Estoque da peca ja foi baixado ao lancar na OS, nao baixa de novo no caixa. Ao finalizar (F7), a ordem vai para Entregue e pode emitir NFC-e. Se a venda for cancelada, a OS volta para Pronta para entrega (peca nao retorna ao estoque). Servicos avulsos (sem OS) tambem podem ser lancados pelo F8 na aba Servico.`,
    passos: [
      'Na lupa, escolha Ordem de servico.',
      'Selecione a OS (placa, cliente ou numero).',
      'Confira pecas e servicos no carrinho.',
      'Finalize com F7 (NFC-e se habilitada).',
      'A OS passa para status Entregue.'
    ]
  },
  {
    id: 'vendas-atalhos',
    modulo: 'Realizar vendas',
    sessao: 'Atalhos e acoes',
    pagina: 'vendas',
    titulo: 'Atalhos do PDV',
    keywords: 'atalho f7 f8 f6 f3 ctrl pdf orcamento historico pedido cancelar',
    conteudo: `F7 finaliza a venda. F8 abre Produto / servico para buscar produto ou lancar um servico avulso. F6 mostra historico de pedidos e permite repetir. F3 cancela a venda atual e limpa o carrinho. PDF imprime o pedido da aba. Orcamento salva e imprime um orcamento com os itens atuais.`,
    passos: [
      'F7: finalizar venda.',
      'F8: produto ou servico avulso.',
      'F6: historico de pedidos.',
      'F3: cancelar venda da aba.',
      'Ctrl+T / Ctrl+W: nova aba / fechar aba.'
    ]
  },
  {
    id: 'caixa',
    modulo: 'Gerenciar caixa',
    sessao: 'Abertura e fechamento',
    pagina: 'caixa',
    titulo: 'Abrir, movimentar e fechar o caixa',
    keywords: 'caixa abrir fechar entrada saida suprimento sangria movimento historico saldo financeiro',
    conteudo: `Em Gerenciar caixa voce abre o caixa com valor inicial antes de vender. O total do caixa representa o dinheiro fisico: saldo inicial + entradas em dinheiro + vendas em dinheiro - saidas em dinheiro. Vendas e estornos de cartao/PIX aparecem separados e nao alteram esse numerario. Ao fechar, o saldo esperado considera somente os movimentos em dinheiro; o total de vendas continua incluindo todas as formas. Use Entrada (suprimento) e Saida (sangria): esses lancamentos alimentam Receita/Despesa no Financeiro em tempo real. Historico mostra sessoes anteriores. Sem caixa aberto o PDV nao vende. No PDV, o valor recebido deve cobrir o total em dinheiro, cartao ou PIX; o troco e calculado quando o valor recebido em dinheiro supera o total.`,
    passos: [
      'Abra Gerenciar caixa.',
      'Clique em Abrir caixa e informe o valor inicial.',
      'Lance Entrada ou Saida quando precisar.',
      'Ao final do dia clique em Fechar caixa.',
      'Consulte Historico para sessoes passadas.'
    ]
  },
  {
    id: 'financeiro',
    modulo: 'Financeiro',
    sessao: 'Contas a pagar e receber',
    pagina: 'financeiro',
    titulo: 'Contas a pagar, receber e previsao',
    keywords: 'financeiro pagar receber conta vencido saldo previsao despesa receita pdv fiado taxa sangria dre resultado',
    conteudo: `O Financeiro tem abas Contas a pagar, Contas a receber e DRE. Os cards mostram a receber, receber vencido, a pagar, pagar vencido e saldo previsto, alem de previsao em 7, 15 e 30 dias. Vendas a vista do PDV entram como Receita Pago; Fiado entra como Contas a receber. Taxas de cartao/PIX geram Despesa Taxa operadora. Sangria e suprimento do Caixa tambem lancam sozinhos. Cadastre descricao, cliente ou fornecedor, categoria, valor, vencimento e status. Marque como pago ou pendente. Lancamentos vencidos entram nas notificacoes e no alerta do PDV.`,
    passos: [
      'Abra Financeiro no menu.',
      'Escolha Contas a pagar, Contas a receber ou a aba DRE.',
      'Clique em Nova conta e preencha os dados.',
      'Altere o status quando pagar ou receber.',
      'Acompanhe as previsoes e os valores vencidos.'
    ]
  },
  {
    id: 'dre',
    modulo: 'Financeiro',
    sessao: 'DRE - Demonstracao do Resultado',
    pagina: 'financeiro',
    titulo: 'Resultado do exercicio (DRE) por competencia',
    keywords: 'dre demonstracao resultado exercicio lucro prejuizo receita bruta liquida cmv lucro bruto despesa operacional lajir margem competencia fiado receber cobrar cliente',
    conteudo: `A aba DRE no Financeiro monta a Demonstracao do Resultado no regime de competencia: o faturamento entra pela data da venda e as despesas pela data de vencimento, independentemente do pagamento (diferente do extrato, que e de caixa). Receita Bruta = vendas de produtos + servicos (OS) + outras receitas; Deducoes = descontos, impostos sobre vendas e estornos; depois CMV (custo dos itens vendidos), Despesas administrativas e comerciais (inclui taxas de operadora), Resultado Operacional (LAJIR), Resultado Financeiro e Lucro/Prejuizo Liquido. Venda fiado entra na Receita Bruta no dia da venda e aparece na linha Fiado a receber (a cobrar) em negativo, com o nome do cliente, para controle de cobranca (o titulo vence em 30 dias). Compras de estoque ficam fora do DRE (vao para o ativo) e aparecem na secao Fora do DRE. A classificacao usa a categoria do lancamento (imposto, aluguel, energia, taxa, juros, estoque, etc.). Filtre por periodo e baixe TXT ou CSV para o contador.`,
    passos: [
      'Abra Financeiro e clique na aba DRE.',
      'Escolha o periodo (Hoje, 7 dias, 30 dias, Mes, Ano) ou informe De e Ate.',
      'Confira as linhas da DRE, o card Fiado a receber e a tabela de clientes a cobrar.',
      'Veja o detalhamento por categoria e os itens Fora do DRE.',
      'Baixe TXT ou CSV para enviar ao contador.'
    ]
  },
  {
    id: 'clientes',
    modulo: 'Clientes',
    sessao: 'Cadastro',
    pagina: 'clientes',
    titulo: 'Cadastrar e pesquisar clientes',
    keywords: 'cliente cadastro cpf telefone whatsapp email endereco pesquisar editar excluir',
    conteudo: `Em Clientes voce cadastra nome, CPF/CNPJ, telefone (WhatsApp), e-mail e endereco. A lista tem busca e paginacao. Marque Cliente autorizou receber avisos pelo WhatsApp somente quando houver consentimento; isso habilita o aviso automatico quando uma OS fica pronta. O icone do WhatsApp ao lado do telefone abre a conversa manualmente. O cliente pode ser selecionado no PDV no botao Visitante. Ordens de servico e contas a receber tambem usam o cadastro de clientes.`,
    passos: [
      'Abra Clientes.',
      'Clique em Novo Cliente.',
      'Preencha os dados, inclusive o telefone/WhatsApp, e salve.',
      'Use a busca para localizar e editar.',
      'Clique no icone do WhatsApp para falar com o cliente.',
      'No PDV, clique em Visitante para vincular o cliente a venda.'
    ]
  },
  {
    id: 'produtos',
    modulo: 'Produtos',
    sessao: 'Estoque e cadastro',
    pagina: 'produtos',
    titulo: 'Produtos, compatibilidade, estoque e promocao',
    keywords: 'produto estoque preco codigo barras sku marca referencia aplicacao compativel veiculo modelo ano categoria categorias cadastro promocao foto minimo importar exportar csv excel xlsx xml json sql dose garrafa bebida consumo servico kit pesavel composicao fracionado',
    conteudo: `Produtos controla nome, codigo de barras, descricao, preco de venda, preco de custo, estoque, estoque minimo, categoria, fornecedor, foto e promocao. O cadastro tambem inclui Marca, Referencia e Aplicacao / Compativel com para relacionar pecas a veiculos, modelos e anos. A busca aceita termos em qualquer ordem, ignora acentos e pesquisa nome, marca, aplicacao, descricao, categoria, codigo e ID; um ano dentro de uma faixa (por exemplo, 2010 em 2009-2012) tambem encontra o produto. A categoria vem do cadastro em Categorias (menu lateral ou botao na toolbar de Produtos): nome, descricao e quantidade de produtos. No formulario do produto escolha a categoria no select (botao + cria na hora). A lista de produtos filtra por categoria. Renomear a categoria atualiza os produtos; so e possivel excluir se nenhum produto ativo estiver nela. No cadastro escolha o tipo: Produto (estoque proprio), Servico (nao controla estoque), Kit (composicao; a venda baixa cada item) ou Pesavel (quantidade decimal, unidade KG). Estoque baixo gera alerta no sino. Ajuste de estoque registra movimento. No PDV o estoque e baixado na venda e devolvido se a venda for cancelada. Para bebidas por dose, cadastre a garrafa com estoque em unidades e a dose com Produzido a partir de = garrafa e Consumo por unidade = 1/doses (ex.: 20 doses = 0,05). A venda da dose baixa a fração da garrafa. Importar e Exportar na toolbar (e em Opcoes) aceitam Excel, CSV, TXT, JSON, XML, SQL, HTML e Markdown. Na importacao, produto com o mesmo codigo de barras ou o mesmo nome e atualizado; os demais sao cadastrados. Campos obrigatorios: nome, codigo, preco e estoque. Use Exportar > Baixar modelo para o layout.`,
    passos: [
      'Abra Categorias para cadastrar os grupos de estoque, ou use o botao Categorias em Produtos.',
      'Abra Produtos e clique em Adicionar ou use Importar.',
      'Escolha o tipo: Produto, Servico, Kit ou Pesavel.',
      'Informe nome, preco, estoque e escolha a categoria no select.',
      'Preencha Marca, Referencia e Aplicacao / Compativel com; informe modelos e anos, se aplicavel.',
      'Combine termos na busca; ela ignora acentos e encontra anos dentro de faixas, como 2010 em 2009-2012.',
      'Para dose: escolha a garrafa em Produzido a partir de e o consumo (ex.: 0,05).',
      'Para kit: adicione os itens da composicao com a quantidade de cada um.',
      'Se quiser, cadastre codigo de barras para a lupa do PDV.',
      'Use Importar/Exportar para planilha, CSV, JSON, XML ou SQL.',
      'Use o menu de acoes para estoque, promocao ou edicao.',
      'Mantenha o estoque minimo para receber alertas.',
      'Use o filtro Todas as categorias na lista de produtos.'
    ]
  },
  {
    id: 'categorias',
    modulo: 'Categorias',
    sessao: 'Estoque e cadastro',
    pagina: 'categorias',
    titulo: 'Categorias de estoque',
    keywords: 'categoria categorias estoque grupo classificacao produto filtro cadastro',
    conteudo: `Categorias de estoque organiza os produtos em grupos (ex.: Bebidas, Informatica, Pecas). Cada categoria tem nome e descricao opcional. O cadastro do produto usa um select com essas categorias. A lista de produtos filtra por categoria. Ao renomear, os produtos vinculados acompanham. Nao e possivel excluir uma categoria que ainda tenha produtos ativos. Nomes ja usados no campo texto antigo sao migrados automaticamente.`,
    passos: [
      'Abra Categorias no menu ou o botao Categorias em Produtos.',
      'Clique em Nova categoria e informe o nome.',
      'No cadastro do produto, escolha a categoria no select.',
      'Na lista de produtos, use o filtro Todas as categorias.'
    ]
  },
  {
    id: 'estoque',
    modulo: 'Estoque',
    sessao: 'Busca de itens',
    pagina: 'estoque',
    titulo: 'Consultar e ajustar o estoque',
    keywords: 'estoque busca saldo minimo situacao zerado baixo inventario ajuste entrada localizacao marca categoria',
    conteudo: `A aba Estoque lista os itens com saldo, minimo, local, custo e valor (quantidade x custo). Cards no topo: quantidade de itens, valor a custo, estoque baixo e sem estoque. A pesquisa cobre nome, codigo, marca, referencia, categoria e localizacao. Filtros: categoria, situacao (Em estoque, Estoque baixo, Sem estoque, Nao controla) e tipo (Produto, Pesavel, Kit, Servico). Servico nao controla estoque; Kit mostra o saldo pela composicao; dose mostra as doses restantes da garrafa. No menu de acoes: editar, compra/entrada, ajustar estoque e inventario. O valor de estoque usa o preco de custo (nao o de venda).`,
    passos: [
      'Abra Estoque no menu ou o botao Estoque em Produtos.',
      'Use a busca (nome, codigo, marca ou local).',
      'Filtre por categoria, situacao ou tipo.',
      'No menu do item, registre entrada, ajuste ou inventario.'
    ]
  },
  {
    id: 'loja',
    modulo: 'Loja digital',
    sessao: 'Catalogo e WhatsApp',
    pagina: 'configuracoes',
    titulo: 'Site para anunciar produtos e pedir no WhatsApp',
    keywords: 'loja site vitrine catalogo digital whatsapp pedido carrinho produto anunciar',
    conteudo: `A loja digital fica em /loja (sem login). Mostra os produtos ativos com foto, preco, promocao e categorias. O cliente monta o carrinho, informa nome e WhatsApp e envia o pedido para o WhatsApp da loja cadastrado em Configuracoes. Kits nao entram na vitrine. No cadastro de Clientes, o icone do WhatsApp abre conversa com o telefone do cliente.`,
    passos: [
      'Em Configuracoes, preencha o WhatsApp da loja e Salvar empresa.',
      'Cadastre produtos com foto, preco e categoria.',
      'Abra /loja (link Site da loja em Configuracoes).',
      'O cliente adiciona itens, preenche nome e WhatsApp e clica em Pedir no WhatsApp.',
      'Para falar com um cliente cadastrado, use o icone do WhatsApp em Clientes.'
    ]
  },
  {
    id: 'compras',
    modulo: 'Pedidos de compras',
    sessao: 'Compras e recebimento',
    pagina: 'compras',
    titulo: 'Pedir, aprovar e receber mercadoria',
    keywords: 'compra compras pedido fornecedor aprovar recusar receber estoque conta pagar boleto xml nfe sefaz depara fator conversao',
    conteudo: `Pedidos de compras controla a compra de mercadoria. Abas: Todos, Aguardando, Aprovados, Recusados e Recebidos. Crie o pedido com fornecedor e itens, aprove e Receber (entra estoque, atualiza custo e lanca conta a pagar). Tambem da para Importar XML da NF-e do fornecedor: o sistema le emitente, chave, NCM, CFOP, EAN e impostos; associa de/para (produto novo ou vinculo ao cadastro); fator de conversao (ex.: CX 12 = 12 UN); margem/preco de venda; Confirmar entrada atualiza estoque na hora. Buscar SEFAZ e simulacao local (sem consulta real a SEFAZ). A chave da nota nao importa duas vezes. Acesso: Administrador e Gerente.`,
    passos: [
      'Abra Pedidos de compras no menu.',
      'Clique em Importar XML e selecione o arquivo .xml da NF-e, ou Buscar SEFAZ (simulacao).',
      'Na associacao de/para, vincule cada item ao produto ou deixe Cadastrar novo.',
      'Ajuste o fator (caixa para unidade) e a margem/preco de venda.',
      'Clique em Confirmar entrada: estoque, custo e conta a pagar sao atualizados.'
    ]
  },
  {
    id: 'rh-funcionarios',
    modulo: 'R.H.',
    sessao: 'Funcionarios',
    pagina: 'rh-funcionarios',
    titulo: 'Cadastrar funcionarios e vincular grade',
    keywords: 'rh recursos humanos funcionario cargo salario admissao cpf grade horaria equipe colaborador',
    conteudo: `Em R.H. > Funcionarios voce cadastra nome, CPF, cargo, telefone, e-mail, data de admissao, salario e a grade horaria. Status Ativo/Inativo. A lista mostra grade vinculada e permite abrir a folha de ponto do funcionario. Excluir desativa o cadastro. Acesso: Administrador e Gerente.`,
    passos: [
      'Abra R.H. > Funcionarios.',
      'Clique em Novo Funcionario.',
      'Preencha nome, cargo, admissao, salario e a grade.',
      'Salve. Use o relogio na linha para ver a folha de ponto.'
    ]
  },
  {
    id: 'rh-pontos',
    modulo: 'R.H.',
    sessao: 'Folhas de ponto',
    pagina: 'rh-pontos',
    titulo: 'Registrar ponto e acompanhar a folha',
    keywords: 'rh ponto batida folha jornada extra banco horas entrada saida intervalo funcionario',
    conteudo: `Folhas de ponto registram batidas (Entrada, Inicio intervalo, Fim intervalo, Saida). Filtre por funcionario e periodo. Com um funcionario selecionado, os cards mostram previsto, trabalhado, extras e saldo/banco conforme a grade. Extra e o que passar da jornada do dia. Banco de horas so conta se a grade permitir.`,
    passos: [
      'Abra R.H. > Folhas de Ponto.',
      'Clique em Registrar ponto, escolha funcionario, data, horario e tipo.',
      'Filtre por funcionario e datas para ver a folha.',
      'Exclua uma batida se foi lancada errada.'
    ]
  },
  {
    id: 'rh-grades',
    modulo: 'R.H.',
    sessao: 'Grades horarias',
    pagina: 'rh-grades',
    titulo: 'Cadastrar grade horario de trabalho',
    keywords: 'rh grade horaria jornada comercial flexivel banco horas intervalo localizacao unidade equipe',
    conteudo: `Grades horarias definem a jornada dos funcionarios. Cadastro no estilo SimpleDot: Nome, Status Ativo/Inativo, Tipo Comercial ou Flexivel, horas previstas por dia/semana/mes, limite de horas por dia, intervalo minimo, banco de horas, exigir localizacao e exigir estar perto da unidade. Breadcrumb: Dashboard / R.H. / Grades Horarias / Novo. Botoes Voltar e Salvar. Grade flexivel calcula o saldo pelas batidas. Nao exclui grade em uso por funcionario ativo.`,
    passos: [
      'Abra R.H. > Grades Horarias.',
      'Clique em Nova grade.',
      'Informe nome, status, tipo e as horas.',
      'Defina banco de horas e regras de localizacao.',
      'Salve e vincule a grade no cadastro do funcionario.'
    ]
  },
  {
    id: 'ecommerce',
    modulo: 'Loja online',
    sessao: 'API e webhooks',
    pagina: 'ecommerce',
    titulo: 'Integrar WooCommerce, Shopify, Nuvemshop, VTEX ou Mercado Livre',
    keywords: 'ecommerce loja virtual webhook api shopify woocommerce nuvemshop vtex mercadolivre mercado livre meli estoque pedido cliente sincronizar',
    conteudo: `Loja online recebe pedidos da vitrine (WooCommerce, Shopify, Nuvemshop, VTEX, Mercado Livre ou API generica). Pedido pago cadastra/atualiza o cliente, gera venda no ERP e baixa o estoque. O SKU da loja deve ser o codigo de barras do produto (ou o campo sku_ecommerce). Cancelamento/estorno devolve o estoque. O mesmo id externo nao gera venda duplicada. Autenticacao: HMAC/secret da plataforma ou Bearer erp_live_.... Mercado Livre: cole o Access Token; a notificacao so traz o id — o ERP consulta GET /orders/{id} na API. Nao exige caixa aberto. Acesso: Administrador e Gerente.`,
    passos: [
      'Abra Loja online no menu.',
      'Cole o segredo da plataforma (ou o Access Token do Mercado Livre) e Salvar conexao.',
      'Cadastre o webhook na loja apontando para a URL exibida.',
      'No Mercado Livre, use POST /api/webhooks/mercadolivre (topico orders_v2).',
      'Ou gere um token Bearer e envie POST /api/webhooks/generico.',
      'Confira Pedidos e o log de webhooks.'
    ]
  },
  {
    id: 'ordens-servico',
    modulo: 'Ordens de servico',
    sessao: 'Gestao de OS',
    pagina: 'ordens-servico',
    titulo: 'Abrir e acompanhar ordens de servico',
    keywords: 'ordem servico os oficina peca servico baixa estoque placa km lucro historico moto whatsapp cadastrar cliente',
    conteudo: `Ordens de servico para oficina e assistencia: escolha o tipo de aparelho (Veiculo, Celular, Notebook, Tablet, TV, Console ou Outro). Veiculo: placa e km. Celular/tablet: IMEI, serial e senha. Notebook e outros: serial, senha e acessorios. No form da OS, o botao + cadastra cliente na hora (nome, telefone, CPF/CNPJ) sem ir ao modulo de Clientes. Ao lancar peca do estoque, a quantidade e baixada na hora; ao remover o item, o estoque volta. Servico nao baixa estoque. O card mostra custo, venda e lucro. Historico lista outras OS do mesmo IMEI, serial, placa ou cliente. Status: Aberta, Em andamento, Pronta para entrega, Entregue, Cancelada. Ao mudar para Pronta para entrega, o WhatsApp Business envia o modelo aprovado se estiver configurado e o cliente tiver autorizado. Falhas aparecem no sino e podem ser reenviadas pela OS. O botao Abrir WhatsApp continua como alternativa manual. Para cobrar, va em Realizar vendas, lupa, Ordem de servico: o PDV puxa os itens e segue ate a NFC-e.`,
    passos: [
      'Abra Ordens de servico e clique em Novo Servico.',
      'Selecione o cliente ou clique em + para cadastrar nome, telefone e CPF/CNPJ; marque a autorizacao de WhatsApp somente se o cliente concordou.',
      'Escolha o tipo (veiculo, celular, notebook...) e preencha marca, modelo e identificacao (placa, IMEI ou serial).',
      'Salve e lance pecas (baixa estoque) e servicos.',
      'Confira o card de lucro e o historico do aparelho.',
      'Configure o WhatsApp Business, habilite o envio e marque Pronta para entrega; se houver falha, corrija a configuracao e reenvie.'
    ]
  },
  {
    id: 'usuarios',
    modulo: 'Usuarios',
    sessao: 'Acessos e perfis',
    pagina: 'usuarios',
    titulo: 'Usuarios e niveis de acesso',
    keywords: 'usuario senha cargo perfil permissao administrador gerente vendedor caixa',
    conteudo: `Usuarios cadastra nome, e-mail, celular, nascimento, CPF, tipo PF/PJ, senha e nivel de acesso. Niveis padrao: Administrador (tudo), Gerente (sem usuarios e configuracoes), Vendedor (vendas, clientes, produtos, OS e historico) e Caixa (PDV, caixa, clientes e historico). O menu lateral esconde telas sem permissao. Perfil de acesso define quais paginas cada cargo ve.`,
    passos: [
      'Abra Usuarios (somente quem tem permissao).',
      'Clique em Novo Usuario.',
      'Escolha o nivel de acesso.',
      'Defina senha e salve.',
      'Use Perfil de acesso para marcar as telas do cargo.'
    ]
  },
  {
    id: 'fornecedores',
    modulo: 'Fornecedores',
    sessao: 'Cadastro',
    pagina: 'fornecedores',
    titulo: 'Cadastrar fornecedores',
    keywords: 'fornecedor cnpj telefone email produto conta pagar',
    conteudo: `Fornecedores guarda nome, CNPJ, telefone, e-mail e endereco. Podem ser vinculados a produtos e a contas a pagar no Financeiro.`,
    passos: [
      'Abra Fornecedores.',
      'Clique em Novo Fornecedor e preencha os dados.',
      'Vincule o fornecedor ao produto, se desejar.',
      'Use o fornecedor nas contas a pagar.'
    ]
  },
  {
    id: 'historico-vendas',
    modulo: 'Historico de vendas',
    sessao: 'Consulta e cancelamento',
    pagina: 'historico-vendas',
    titulo: 'Consultar, imprimir e cancelar vendas',
    keywords: 'historico venda cupom cancelar estoque consulta pedido nfce danfe xml emitir',
    conteudo: `O Historico de vendas lista vendas com cliente, total, pagamento, status e NFC-e. E possivel abrir o detalhe, imprimir o cupom ou DANFE, baixar o XML, emitir NFC-e de venda antiga e cancelar. No cancelamento o estoque volta, OS cobrada retorna para Pronta para entrega e a NFC-e autorizada e cancelada na SEFAZ (ou em simulacao).`,
    passos: [
      'Abra Historico de vendas.',
      'Pesquise por cliente, numero ou forma de pagamento.',
      'Imprima o DANFE ou baixe o XML se houver NFC-e.',
      'Cancele somente se a venda deve ser desfeita.'
    ]
  },
  {
    id: 'relatorio',
    modulo: 'Relatorio geral',
    sessao: 'Indicadores e graficos',
    pagina: 'relatorio',
    titulo: 'Relatorio de faturamento e rankings',
    keywords: 'relatorio faturamento lucro ticket estoque grafico periodo ranking produto cliente',
    conteudo: `O Relatorio geral mostra receita, lucro, ticket medio, itens vendidos, crediario, estoque, suprimentos, sangrias, OS e alertas. Filtros: Hoje, 7 dias, 30 dias, Mes, Ano ou intervalo de/ate. Ha graficos por dia, formas de pagamento, produtos mais vendidos e top clientes.`,
    passos: [
      'Abra Relatorio geral.',
      'Escolha o periodo ou as datas.',
      'Clique em Atualizar.',
      'Leia os cards e os graficos.'
    ]
  },
  {
    id: 'contador-nfe',
    modulo: 'Contador',
    sessao: 'Listar NFC-e emitidas',
    pagina: 'contador-nfe',
    titulo: 'Listar NFC-e emitidas no periodo',
    keywords: 'contador nfe nfce nota fiscal listar emitidas chave protocolo xml danfe',
    conteudo: `O menu Contador (submenu recolhivel) reune as funcoes fiscais. Listar NFC-e emitidas mostra numero, serie, cliente, chave, status, valor e data das NFC-e do PDV. Filtros: Hoje, 7 dias, 30 dias, Mes, Ano ou de/ate, alem de status e busca. Acoes: ver a venda, imprimir DANFE e baixar o XML. Tambem gera ZIP so com NFC-e do periodo. Acesso: Administrador e Gerente.`,
    passos: [
      'Abra Contador no menu e clique em Listar NFC-e emitidas.',
      'Escolha o periodo ou as datas.',
      'Filtre por status se quiser so autorizadas.',
      'Use o olho, a impressora ou o XML na linha.',
      'Clique em Baixar XMLs (ZIP) para o pacote do periodo.'
    ]
  },
  {
    id: 'contador-compras',
    modulo: 'Contador',
    sessao: 'Relatorio de Compras',
    pagina: 'contador-compras',
    titulo: 'Relatorio de compras e despesas',
    keywords: 'contador compras despesa fornecedor relatorio csv pagar',
    conteudo: `Relatorio de Compras lista as despesas do Financeiro no periodo, com totais pago e pendente, ranking por fornecedor e por categoria. Exporta CSV (UTF-8 com BOM) para o contador. Os lancamentos vem de Contas a pagar.`,
    passos: [
      'Abra Contador > Relatorio de Compras.',
      'Escolha o periodo.',
      'Confira os cards e os rankings.',
      'Clique em Exportar CSV se precisar enviar ao contador.'
    ]
  },
  {
    id: 'contador-xml',
    modulo: 'Contador',
    sessao: 'Pacote XML fiscal',
    pagina: 'contador-xml',
    titulo: 'Baixar pacote XML fiscal em ZIP',
    keywords: 'contador xml nfe nfce nfse zip download arquivo sefaz entrada compras pacote fiscal',
    conteudo: `Pacote XML fiscal gera um ZIP unico com pastas NFCe/, NFe/, NFSe/ e Entradas/, mais MANIFESTO.txt. Inclui NFC-e do PDV, NF-e modelo 55, NFS-e e XML de entrada (compras) que ja possuem XML gravado no periodo. NF-e e NFS-e desta entrega sao simuladas (sem SEFAZ/prefeitura). O ZIP so de NFC-e continua em Listar NFC-e emitidas.`,
    passos: [
      'Abra Contador > Pacote XML fiscal.',
      'Escolha o periodo.',
      'Confira os totais de NFC-e, NF-e, NFS-e e entradas.',
      'Clique em Baixar pacote fiscal.',
      'Envie o ZIP ao escritorio.'
    ]
  },
  {
    id: 'contador-extrato',
    modulo: 'Contador',
    sessao: 'Download extrato',
    pagina: 'contador-extrato',
    titulo: 'Baixar extrato contabil',
    keywords: 'contador extrato txt csv caixa vendas financeiro saldo',
    conteudo: `Download extrato consolida vendas, movimentos de caixa e lancamentos financeiros do periodo. Baixa TXT (conferencia impressa) ou CSV (planilha). Os cards mostram vendas, receitas, despesas e saldo.`,
    passos: [
      'Abra Contador > Download extrato.',
      'Escolha o periodo.',
      'Confira o saldo.',
      'Baixe TXT ou CSV.'
    ]
  },
  {
    id: 'contador-sped',
    modulo: 'Contador',
    sessao: 'SPED Fiscal',
    pagina: 'contador-sped',
    titulo: 'Gerar arquivo SPED Fiscal',
    keywords: 'contador sped fiscal efd icms ipi pva sefaz bloco c100 c170',
    conteudo: `SPED Fiscal gera o arquivo EFD ICMS/IPI (layout simplificado, blocos 0, C, H e 9) com as NFC-e do mes de apuracao. Inclui 0000/0005 da empresa, C100 por nota e C170 pelos itens. Preencha razao social, CNPJ, IE e endereco em Configuracoes / NFC-e antes de enviar ao PVA. O arquivo e texto no padrao |registro|campos|.`,
    passos: [
      'Preencha CNPJ, IE e endereco em Configuracoes.',
      'Abra Contador > SPED Fiscal.',
      'Escolha o mes de apuracao.',
      'Clique em Baixar SPED.',
      'Entregue o .txt ao contador para importar no PVA.'
    ]
  },
  {
    id: 'contador-pacote',
    modulo: 'Contador',
    sessao: 'Pacote completo em um clique',
    pagina: 'contador-pacote',
    titulo: 'Baixar pacote completo para o contador',
    keywords: 'contador pacote completo um clique zip xml compras extrato sped nfce',
    conteudo: `Contador > Pacote completo (1 clique) gera um ZIP do periodo com os XMLs fiscais disponiveis, CSV de NFC-e emitidas, compras CSV, extrato CSV/TXT e SPED fiscal simplificado de cada mes. O periodo pode ter ate 24 meses. O SPED simplificado deve ser revisado pelo contador antes de qualquer transmissao.`,
    passos: [
      'Abra Contador > Pacote completo (1 clique).',
      'Escolha as datas inicial e final.',
      'Clique em Baixar pacote completo e encaminhe o ZIP ao contador.'
    ]
  },
  {
    id: 'backup',
    modulo: 'Gerenciar Backup',
    sessao: 'Copias de seguranca',
    pagina: 'backup',
    titulo: 'Fazer, baixar e restaurar backup',
    keywords: 'backup restaurar copiar banco zip sqlite atualizacao versao gerenciar backup',
    conteudo: `Gerenciar Backup lista as copias do banco (ID, nome, data, tamanho). Realizar backup gera ZIP completo (erp.db + manifesto) ou so o SQLite, gravado em backups/. Baixar, restaurar (senha do admin, substitui o banco) e excluir. Restaurar arquivo aceita .zip ou .db. Verificar atualizacao consulta a ultima release no GitHub. So o Administrador ve esta tela.`,
    passos: [
      'Abra Gerenciar Backup no menu (somente admin).',
      'Clique em Realizar backup e escolha Completo ou Somente banco.',
      'Use baixar, restaurar (com senha) ou excluir na linha.',
      'Restaurar arquivo envia um .zip ou .db do computador.',
      'Verificar atualizacao consulta se ha versao nova.'
    ]
  },
  {
    id: 'impressoras',
    modulo: 'Impressoras',
    sessao: 'Cadastro para notas',
    pagina: 'impressoras',
    titulo: 'Cadastrar impressora do cupom e NFC-e',
    keywords: 'impressora wifi bluetooth usb termica jato tinta 58mm 80mm a4 cupom danfe papel conexao',
    conteudo: `Impressoras adicionadas cadastra o equipamento usado na emissao de cupom e NFC-e. Tipo de conexao: Wi-Fi, Bluetooth, USB ou Rede. Modo: Termica, Jato de tinta ou Laser. Largura do papel: 58mm, 80mm ou A4. A escala ajusta o tamanho do cupom/PDF (50% a 200%). A impressora marcada como Ativa e usada na impressao. So uma fica ativa por vez.`,
    passos: [
      'Abra Impressoras no menu.',
      'Clique em Adicionar.',
      'Escolha a impressora, tipo de conexao, modo e largura do papel.',
      'Ajuste a escala do cupom e a porta.',
      'Deixe Ativa ligada e clique em Salvar.',
      'No PDV ou no Historico, imprima o cupom/DANFE; o papel segue a largura cadastrada.'
    ]
  },
  {
    id: 'configuracoes',
    modulo: 'Configuracoes',
    sessao: 'Cupom e PDV',
    pagina: 'configuracoes',
    titulo: 'Personalizar cupom e taxas',
    keywords: 'configuracao cupom taxa cartao credito debito quantidade pdv nfce certificado csc sefaz zona critica apagar banco dados empresa loja logo cnpj whatsapp vitrine site catalogo pix chave qrcode',
    conteudo: `Configuracoes comeca com Editar empresa: nome da loja, logo (PNG/JPG ate 2MB), telefone, WhatsApp da loja, e-mail, Instagram, cidade, estado, endereco e CNPJ. Esses dados aparecem no login, na sidebar, no cupom e na vitrine publica /loja. O WhatsApp da loja recebe os pedidos do catalogo digital. No bloco WhatsApp Business, informe Phone Number ID, token de acesso e o nome/idioma de um modelo aprovado pela Meta com tres variaveis no corpo (nome do cliente, OS/aparelho e valor); depois habilite o envio automatico. O cliente precisa ter autorizado mensagens no cadastro. Abaixo ficam cupom, taxas do PDV, chave PIX e NFC-e. Com a chave PIX preenchida, o PDV gera o QR Code ao finalizar em PIX. A Zona critica no rodape apaga vendas, clientes, produtos, usuarios e configuracoes; os dados da empresa sao preservados. So o administrador, digitando APAGAR e a senha, consegue executar.`,
    passos: [
      'Clique na engrenagem ou em Configuracoes.',
      'Em Editar empresa, preencha nome, logo, telefone, WhatsApp da loja, e-mail, Instagram, endereco e CNPJ e clique em Salvar empresa.',
      'Abra o Site da loja (/loja) para ver o catalogo publico.',
      'Ajuste o texto do cupom, as taxas e a chave PIX (para o QR no PDV).',
      'Preencha os dados fiscais da NFC-e.',
      'Envie o certificado A1 e o CSC.',
      'Zona critica: Apagar banco de dados so com confirmacao APAGAR e senha do admin.'
    ]
  },
  {
    id: 'nfce',
    modulo: 'Configuracoes',
    sessao: 'NFC-e',
    pagina: 'configuracoes',
    titulo: 'Emitir NFC-e no PDV',
    keywords: 'nfce nfc-e nota fiscal consumidor certificado a1 pfx csc token sefaz danfe xml homologacao producao serie',
    conteudo: `A NFC-e (Nota Fiscal de Consumidor Eletronica, modelo 65) e emitida no PDV ao finalizar a venda (F7) se estiver habilitada e com emitir automatico. Pre-requisitos: credenciamento na SEFAZ, certificado digital A1 (.pfx) com senha, CSC (token + ID) e serie cadastrada. Em Homologacao a nota nao tem valor fiscal. Sem certificado ou com modo simulacao, o sistema gera chave, XML, QR e protocolo local para treinar. No Historico voce imprime o DANFE, baixa o XML ou emite a nota de uma venda antiga. Cancelar a venda tambem cancela a NFC-e autorizada.`,
    passos: [
      'Credencie a empresa na SEFAZ do estado e obtenha o CSC.',
      'Em Configuracoes, habilite NFC-e e preencha CNPJ, IE, endereco e codigo IBGE.',
      'Envie o certificado A1 (.pfx) e a senha. Informe CSC ID e token.',
      'Comece em Homologacao. Desmarque simulacao para transmitir de verdade.',
      'Abra o caixa, venda no PDV e finalize com F7 marcando Emitir NFC-e.',
      'Imprima o DANFE com chave e QR Code. Consulte no portal da SEFAZ.'
    ]
  },
  {
    id: 'manual',
    modulo: 'Manual',
    sessao: 'Ajuda do sistema',
    pagina: 'manual',
    titulo: 'Manual e assistente de duvidas',
    keywords: 'manual ajuda duvida assistente ia rag chat',
    conteudo: `O Manual resume como usar cada modulo. Alem dele, o assistente de IA no canto da tela responde duvidas: ele identifica o modulo ou a sessao e explica o passo a passo com base no funcionamento do ERP.`,
    passos: [
      'Abra Manual no menu para a visao geral.',
      'Ou clique no botao do assistente no canto da tela.',
      'Pergunte em portugues, por exemplo: como cobrar uma OS?.'
    ]
  },
  {
    id: 'cabecalho',
    modulo: 'Cabecalho',
    sessao: 'Ferramentas',
    pagina: 'dashboard',
    titulo: 'Sino, tema, calculadora e tela cheia',
    keywords: 'sino notificacao tema escuro claro calculadora tela cheia engrenagem',
    conteudo: `No cabecalho: sino (notificacoes de estoque, OS pronta e contas atrasadas), engrenagem (configuracoes), interruptor (tema claro/escuro), calculadora e tela cheia. O nome do usuario abre o menu Sair.`,
    passos: [
      'Sino: ver alertas.',
      'Engrenagem: configuracoes.',
      'Interruptor: tema claro ou escuro.',
      'Calculadora e expandir: ferramentas rapidas.'
    ]
  },
  {
    id: 'permissoes',
    modulo: 'Usuarios',
    sessao: 'Permissoes por cargo',
    pagina: 'usuarios',
    titulo: 'O que cada nivel pode ver',
    keywords: 'permissao menu escondido cargo nivel acesso sem permissao',
    conteudo: `O menu mostra so as paginas do cargo. Administrador ve tudo, inclusive Contador, Gerencia, Gerenciar Backup e Impressoras. Gerente nao acessa Usuarios, Backup nem Configuracoes (acessa Contador, Gerencia, Impressoras, Pedidos de compras, R.H. e Loja online). Vendedor nao acessa Caixa, Financeiro, Usuarios, Fornecedores, Relatorio, Contador, Gerencia, Backup, Impressoras, Compras, R.H., Loja online nem Configuracoes. Caixa acessa Dashboard, Vendas, Caixa, Clientes, Historico e Manual. Admin, Gerente e Vendedor acessam Categorias e Estoque. Sem permissao a tela avisa Sem permissao para esta pagina.`,
    passos: [
      'Faca login com o usuario do cargo desejado.',
      'Confira o menu lateral filtrado.',
      'Admin altera as telas em Perfil de acesso.'
    ]
  },
  {
    id: 'gerencia-aprovacao-vendas',
    modulo: 'Gerencia',
    sessao: 'Aprovacao Vendas',
    pagina: 'gerencia-aprovacao-vendas',
    titulo: 'Aprovar orcamentos e converter em venda',
    keywords: 'gerencia aprovacao vendas orcamento aprovar recusar converter pdv gerente',
    conteudo: `Em Gerencia > Aprovacao Vendas o gerente ve os orcamentos gerados no PDV. Status: Aberto, Aprovado, Recusado e Convertido. Aprovar libera converter em venda (baixa estoque, nao exige caixa aberto). Recusar encerra o orcamento. O mesmo orcamento convertido nao gera venda duplicada. Acesso: Administrador e Gerente.`,
    passos: [
      'No PDV, gere um Orcamento.',
      'Abra Gerencia > Aprovacao Vendas.',
      'Aprove o orcamento aguardando.',
      'Converta em venda e informe a forma de pagamento.'
    ]
  },
  {
    id: 'gerencia-compras',
    modulo: 'Gerencia',
    sessao: 'Compras',
    pagina: 'gerencia-compras',
    titulo: 'Aprovar e receber pedidos de compra',
    keywords: 'gerencia compras aprovar recusar receber estoque fornecedor pedido',
    conteudo: `Gerencia > Compras mostra os pedidos de compra para o gerente aprovar, recusar ou receber. Ao receber, entra estoque e lanca Despesa Estoque no Financeiro. A criacao do pedido continua em Pedidos de compras. Acesso: Administrador e Gerente.`,
    passos: [
      'Abra Gerencia > Compras.',
      'Filtre Aguardando.',
      'Aprove ou recuse o pedido.',
      'Com status Aprovado, use Receber para entrar estoque.'
    ]
  },
  {
    id: 'gerencia-fechamento-caixas',
    modulo: 'Gerencia',
    sessao: 'Fechamento Caixas',
    pagina: 'gerencia-fechamento-caixas',
    titulo: 'Conferir o fechamento do caixa',
    keywords: 'gerencia fechamento caixa conferir saldo sangria suprimento operador',
    conteudo: `Ao fechar o caixa em Gerenciar caixa, o ERP grava um fechamento (abertura, vendas, entradas, saidas e saldo). Em Gerencia > Fechamento Caixas o gerente confere os pendentes. Acesso: Administrador e Gerente.`,
    passos: [
      'Feche o caixa em Gerenciar caixa.',
      'Abra Gerencia > Fechamento Caixas.',
      'Filtre Pendentes e clique em Conferir.'
    ]
  },
  {
    id: 'gerencia-inventario',
    modulo: 'Gerencia',
    sessao: 'Inventario',
    pagina: 'gerencia-inventario',
    titulo: 'Contar estoque e substituir o saldo',
    keywords: 'gerencia inventario contagem estoque saldo minimo produto',
    conteudo: `Inventario lista itens que controlam estoque. Informe a quantidade contada e Salvar contagem: o saldo e substituido (movimento tipo inventario). Doses alteram a garrafa. Acesso: Administrador e Gerente.`,
    passos: [
      'Abra Gerencia > Inventario.',
      'Ajuste a coluna Contado.',
      'Clique em Salvar contagem.'
    ]
  },
  {
    id: 'gerencia-consulta-estoque',
    modulo: 'Gerencia',
    sessao: 'Consulta Estoque',
    pagina: 'gerencia-consulta-estoque',
    titulo: 'Consultar saldo, custo e situacao do estoque',
    keywords: 'gerencia consulta estoque saldo baixo zerado custo local categoria',
    conteudo: `Consulta Estoque e somente leitura: saldo, minimo, custo, valor e situacao (em estoque, baixo, zerado). Filtros por categoria, situacao e tipo. Para movimentar, use Estoque ou Inventario. Acesso: Administrador e Gerente.`,
    passos: [
      'Abra Gerencia > Consulta Estoque.',
      'Pesquise por nome, codigo, marca ou local.',
      'Filtre categoria, situacao ou tipo.'
    ]
  },
  {
    id: 'crm',
    modulo: 'CRM',
    sessao: 'Funil de vendas',
    pagina: 'crm',
    titulo: 'Gerenciar oportunidades no kanban',
    keywords: 'crm funil kanban lead qualificacao proposta negociacao ganho perdido pipeline oportunidade probabilidade tag vendedor whatsapp email timeline',
    conteudo: `O CRM e um funil kanban: Lead, Qualificacao, Proposta, Negociacao, Ganho e Perdido. Probabilidade padrao por etapa: 10/30/50/80% (editavel no botao Probabilidades). Pipeline soma as abertas; Ponderado multiplica valor pela probabilidade do card. Filtros: periodo, vendedor e tags. Cada oportunidade tem timeline (ligacao, reuniao, e-mail, WhatsApp, proximo passo). Orcamento do PDV cria/avanca o card (Proposta, Negociacao ou Ganho). Ganho e Perdido nao voltam de etapa. Acesso: Administrador, Gerente e Vendedor.`,
    passos: [
      'Abra CRM no menu.',
      'Filtre por periodo, vendedor ou tag se quiser.',
      'Clique em Nova oportunidade (titulo, cliente, valor, tags, probabilidade).',
      'Use Avancar, Ganhar ou Perder no card; WhatsApp e e-mail abrem o contato e gravam no historico.',
      'No card, registre ligacao, reuniao ou proximo passo na timeline.',
      'Opcional: ajuste as porcentagens em Probabilidades.'
    ]
  },
  {
    id: 'contratos',
    modulo: 'Contratos',
    sessao: 'Recorrencia',
    pagina: 'contratos',
    titulo: 'Cadastrar e faturar contratos',
    keywords: 'contrato recorrente mrr faturar mensal trimestral anual receita financeiro igpm ipca reajuste adimplencia vigencia anexo auto',
    conteudo: `Contratos geram receita recorrente. Periodicidade Mensal, Trimestral, Semestral ou Anual. O card MRR converte o valor para mensal. Faturar lanca Receita categoria Contrato no Financeiro (Pendente) com vencimento no dia_vencimento da competencia e avanca a proxima data. Auto-faturar gera a fatura ate 5 dias antes. Indice IGP-M/IPCA/Manual dispara reajuste anual (informe o percentual). A lista mostra adimplencia e alerta de vigencia (30 dias). Anexe PDF ou imagem. Contrato Ativo nao exclui: encerre antes. Acesso: Administrador e Gerente.`,
    passos: [
      'Abra Contratos.',
      'Novo contrato: cliente, descricao, valor, periodicidade, inicio, fim, dia de vencimento e indice.',
      'Marque Faturar automaticamente para gerar a fatura 5 dias antes.',
      'Confira o lancamento em Contas a receber (vencimento no dia escolhido).',
      'Se o badge Reajuste aparecer, informe o percentual IGP-M/IPCA.'
    ]
  },
  {
    id: 'financeiro-bancos',
    modulo: 'Financeiro',
    sessao: 'Contas bancarias',
    pagina: 'financeiro',
    titulo: 'Contas, extrato CSV, conciliacao e fluxo',
    keywords: 'banco extrato csv conciliacao fluxo caixa saldo conta corrente pix',
    conteudo: `No Financeiro, a aba Contas bancarias cadastra Corrente, Poupanca, Caixa ou Digital e importa CSV (data, descricao, valor; negativo = debito). Conciliacao sugere pares com o mesmo valor e data proxima; conciliar marca o titulo como Pago e atualiza o saldo. Ignorar descarta a linha. Fluxo de caixa projeta 30 dias com titulos Pendentes sobre o saldo das contas ativas.`,
    passos: [
      'Financeiro > Contas bancarias > Nova conta.',
      'Importe o CSV do banco.',
      'Na aba Conciliacao, aceite a sugestao ou ignore a linha.',
      'Veja a projecao em Fluxo de caixa.'
    ]
  },
  {
    id: 'nfe',
    modulo: 'NF-e',
    sessao: 'Emissao simulada',
    pagina: 'nfe',
    titulo: 'Emitir NF-e em simulacao',
    keywords: 'nfe nf-e nota fiscal produto xml chave protocolo sefaz rascunho autorizada',
    conteudo: `A tela NF-e emite modelo 55 em simulacao local (sem SEFAZ). Crie o rascunho com destinatario, CPF/CNPJ e item; Emitir gera chave, protocolo e XML. Cancelar so vale em Autorizada. Para o varejo com certificado, use a NFC-e no PDV. Acesso: Administrador e Gerente.`,
    passos: [
      'Abra NF-e.',
      'Nova nota: cliente ou destinatario avulso, item e valor.',
      'Clique em Emitir no rascunho.',
      'Baixe o XML se precisar.'
    ]
  },
  {
    id: 'nfse',
    modulo: 'NFS-e',
    sessao: 'Emissao simulada',
    pagina: 'nfse',
    titulo: 'Emitir NFS-e em simulacao',
    keywords: 'nfse nfs-e nota fiscal servico os prefeitura xml rascunho',
    conteudo: `A NFS-e cobre prestacao de servico (incluindo OS) em simulacao local, sem prefeitura. O fluxo e o mesmo da NF-e: rascunho, emitir, XML e cancelar. API: POST /api/nfse/da-os/:id. Acesso: Administrador e Gerente.`,
    passos: [
      'Abra NFS-e.',
      'Nova nota com destinatario e valor do servico.',
      'Emitir para autorizar em simulacao.',
      'Baixe o XML.'
    ]
  },
  {
    id: 'producao',
    modulo: 'Producao',
    sessao: 'Ordem de producao',
    pagina: 'producao',
    titulo: 'Produzir com BOM e curva ABC',
    keywords: 'producao op ordem bom kit composicao insumo estoque curva abc',
    conteudo: `Producao cria OP a partir da composicao (BOM) do produto/kit. Status: Aberta, Em producao, Concluida, Cancelada. Concluir exige estoque dos insumos, baixa o consumo e entra o acabado. A aba Curva ABC classifica o faturamento do mes: A ate 80%, B ate 95%, C o restante. Acesso: Administrador e Gerente.`,
    passos: [
      'Cadastre um kit com composicao em Produtos.',
      'Abra Producao > Nova OP e informe quantidade.',
      'Inicie e depois Conclua (estoque dos insumos precisa cobrir).',
      'Veja a Curva ABC na outra aba.'
    ]
  }
];
