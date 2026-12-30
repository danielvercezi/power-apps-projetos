// Cria no SharePoint as listas do aplicativo. Abra o site do SharePoint, aperte F12, aba Console, cole tudo e tecle Enter.
// Pode rodar de novo: lista que já existe não é refeita nem apagada.
(async () => {
  const MONTAR = ['projetos'];
  const EXEMPLOS = true;                      // false = listas vazias
  // ------------------------------------------------------------
  const web = window._spPageContextInfo.webAbsoluteUrl;
  let resumo = '', digest = '', vence = 0;
  const diz = t => { resumo += t + '\n'; console.log(t); };
  const pede = async (url, corpo, metodo) => {
    if (metodo !== 'GET' && Date.now() > vence) { const d = await (await fetch(web + '/_api/contextinfo', { method: 'POST', headers: { Accept: 'application/json;odata=nometadata' } })).json(); digest = d.FormDigestValue; vence = Date.now() + 15 * 6e4; }
    for (let i = 0; ; i++) {
      const r = await fetch(web + '/_api/web' + url, { method: metodo || 'POST', headers: { Accept: 'application/json;odata=nometadata', 'Content-Type': 'application/json;odata=nometadata', ...(metodo === 'GET' ? {} : { 'X-RequestDigest': digest }) }, body: corpo ? JSON.stringify(corpo) : undefined });
      if (r.status === 404 && metodo === 'GET') return null;
      if ((r.status === 429 || r.status === 503) && i < 5) { await new Promise(f => setTimeout(f, 2000 * (i + 1))); continue; }
      if (!r.ok) throw Error(`${r.status} em ${url.split('?')[0]}: ${(await r.text()).slice(0, 200)}`);
      return r.status === 204 ? {} : r.json().catch(() => ({}));
    }
  };
  const T = 'Text', N = 'Number', D = 'Date', S = 'Boolean', P = 'Pessoa', STATUS = ['A fazer', 'Em andamento', 'Feito', 'Em atraso'];
  const LISTAS = {
    projetos: [
      ['PRJ Projetos', { Tipo: T }],
      ['PRJ Grupos', { Projeto: '>PRJ Projetos', Ordem: N }],
      ['PRJ Atividades', { ProjetoRef: '>PRJ Projetos', CategoriaRef: '>PRJ Grupos', Status: STATUS, QuemFaz: T, Responsavel: P, Inicio: D, Prazo: D, PercConcluido: N, Ordem: N }],
      ['PRJ Subatividades', { Atividade: '>PRJ Atividades', Status: STATUS, QuemFaz: T, Responsavel: P, Prazo: D, PercConcluido: N, Ordem: N }],
      ['PRJ Comentarios', { Projeto: '>PRJ Projetos', Atividade: '>PRJ Atividades', Subatividade: '>PRJ Subatividades' }],
    ],
  };
  const GRUPOS = { projetos: ['Projetos'] };
  const lista = n => `/lists/getbytitle('${n}')`, ids = {};
  const xml = (nome, t) => {
    const a = `Name='${nome}' StaticName='${nome}' DisplayName='${nome}'`;
    if (Array.isArray(t)) return `<Field Type='Choice' ${a}><Default>${t[0]}</Default><CHOICES>${t.map(c => `<CHOICE>${c}</CHOICE>`).join('')}</CHOICES></Field>`;
    if (t[0] === '>') return `<Field Type='Lookup' ${a} List='{${ids[t.slice(1)]}}' ShowField='Title'/>`;
    if (t === D) return `<Field Type='DateTime' ${a} Format='DateOnly'/>`;
    if (t === 'Hora') return `<Field Type='DateTime' ${a} Format='DateTime'/>`;
    if (t === P) return `<Field Type='UserMulti' ${a} Mult='TRUE' UserSelectionMode='PeopleOnly' List='UserInfo'/>`;
    if (t === S) return `<Field Type='Boolean' ${a}><Default>0</Default></Field>`;
    return `<Field Type='${t}' ${a}${t === 'Note' ? " RichText='FALSE' NumLines='4'" : ''}/>`;
  };
  const novas = new Set();
  for (const m of MONTAR) {
    for (const [nome, campos] of LISTAS[m]) {
      let l = await pede(lista(nome) + '?$select=Id', null, 'GET');
      if (l) { ids[nome] = l.Id; diz('já existia: ' + nome); continue; }
      l = await pede('/lists', { Title: nome, BaseTemplate: 100, EnableAttachments: true }); ids[nome] = l.Id; novas.add(nome);
      for (const c in campos) await pede(lista(nome) + '/fields/createfieldasxml', { parameters: { SchemaXml: xml(c, campos[c]), Options: 24 } });
      diz('criada: ' + nome);
    }
    // o grupo dá acesso só às listas do aplicativo, não ao site inteiro
    const papel = await pede('/roledefinitions/getbytype(3)?$select=Id', null, 'GET');
    for (const g of GRUPOS[m]) {
      let gr = (await pede(`/sitegroups?$select=Id&$filter=Title eq '${g}'`, null, 'GET')).value[0];
      if (!gr) { gr = await pede('/sitegroups', { Title: g }); diz('grupo criado: ' + g); }
      for (const [nome] of LISTAS[m]) if (novas.has(nome)) {
        if (g === GRUPOS[m][0]) await pede(lista(nome) + '/breakroleinheritance(copyRoleAssignments=true,clearSubscopes=true)');
        await pede(lista(nome) + `/roleassignments/addroleassignment(principalid=${gr.Id},roledefid=${papel.Id})`);
      }
    }
  }
  const poe = (n, item) => pede(lista(n) + '/items', item).then(r => r.Id);
  const fila = async (n, itens) => { for (let i = 0; i < itens.length; i += 8) await Promise.all(itens.slice(i, i + 8).map(x => poe(n, x))); };
  const dia = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d.toISOString(); };

  if (EXEMPLOS && novas.has('PRJ Atividades') && novas.has('PRJ Projetos')) {
    // [projeto, tipo, [[grupo, [[atividade, situação, quem, início, prazo, % , [[subatividade, situação, quem, prazo, %]], comentário]]]]]
    const A = 'A fazer', E = 'Em andamento', F = 'Feito', X = 'Em atraso', M = 'Marina Duarte', R = 'Rafael Nogueira', C = 'Camila Prado', B = 'Bruno Teixeira', L = 'Letícia Campos';
    const DADOS = [
      ['Painel de Resultados', 'Projeto', [
        ['Levantamento', [
          ['Mapear as fontes de dados', F, R, -34, -26, 1, [['Extrato do ERP', F, R, -30, 1], ['Planilhas das áreas', F, C, -27, 1]], 'Fontes validadas com a Tecnologia. A base de vendas atualiza todo dia às 6h.'],
          ['Definir os indicadores com a Diretoria', F, M, -28, -20, 1, [], 'Lista final aprovada: receita, margem, despesas e resultado.'],
        ]],
        ['Construção', [
          ['Montar o modelo de dados', E, R, -18, 4, 0.7, [['Tabela de clientes e produtos', F, R, -8, 1], ['Regras de rateio', E, B, 2, 0.5], ['Conferência com o balancete', A, C, 4, 0]], 'Rateio por receita fechado. Falta conferir dezembro.'],
          ['Desenhar as páginas do painel', X, C, -12, -3, 0.4, [['Página de vendas', E, C, -3, 0.6], ['Página de despesas', A, C, -1, 0]], 'Aguardando o logotipo novo para concluir a capa.'],
        ]],
        ['Entrega', [
          ['Apresentar para a Diretoria', A, M, 6, 12, 0, [['Roteiro da reunião', A, M, 9, 0]], ''],
          ['Treinar as áreas', A, L, 12, 22, 0, [], ''],
        ]],
      ]],
      ['Orçamento Anual', 'Projeto', [
        ['Premissas', [
          ['Fechar volume e preço com o Comercial', F, B, -25, -15, 1, [], 'Cenário base aprovado pelo Comercial.'],
          ['Revisar o quadro de pessoas', E, L, -10, 5, 0.5, [['Vagas aprovadas', F, L, -4, 1], ['Reajuste salarial', E, L, 5, 0.3]], ''],
        ]],
        ['Consolidação', [
          ['Receber as despesas das áreas', X, C, -9, -2, 0.6, [['Operações', X, R, -2, 0.4], ['Comercial', F, B, -4, 1]], 'Operações pediu mais dois dias.'],
          ['Montar o resultado projetado', A, M, 3, 14, 0, [], ''],
        ]],
      ]],
      ['Redução de Custos', 'Projeto', [
        ['Contratos', [
          ['Renegociar fretes', E, B, -14, 9, 0.45, [['Cotação com três transportadoras', F, B, -5, 1], ['Proposta final', E, B, 7, 0.3]], 'Primeira proposta reduz 6% do custo por entrega.'],
          ['Revisar licenças de software', A, R, 2, 16, 0, [], ''],
        ]],
      ]],
      ['Fechamento Mensal', 'Atividade', [
        ['Até o 3º dia útil', [
          ['Conciliar bancos', F, L, -8, -5, 1, [], ''],
          ['Lançar as provisões', E, C, -4, 2, 0.6, [['Férias e 13º', F, C, -1, 1], ['Comissões', E, B, 2, 0.4]], 'Comissões dependem do relatório de vendas.'],
        ]],
        ['Até o 5º dia útil', [
          ['Conferir a DRE', A, M, 1, 5, 0, [], ''],
          ['Enviar o relatório às áreas', A, M, 5, 6, 0, [], ''],
        ]],
      ]],
    ];
    let oa = 0;
    for (const [proj, tipo, grupos] of DADOS) {
      const p = await poe('PRJ Projetos', { Title: proj, Tipo: tipo });
      for (const [gi, [grupo, ativs]] of grupos.entries()) {
        const g = await poe('PRJ Grupos', { Title: grupo, ProjetoId: p, Ordem: gi + 1 });
        for (const [t, st, q, ini, fim, pc, subs, com] of ativs) {
          const a = await poe('PRJ Atividades', { Title: t, ProjetoRefId: p, CategoriaRefId: g, Status: st, QuemFaz: q, Inicio: dia(ini), Prazo: dia(fim), PercConcluido: pc, Ordem: ++oa });
          for (const [i, [ts, ss, qs, fs, ps]] of subs.entries()) await poe('PRJ Subatividades', { Title: ts, AtividadeId: a, Status: ss, QuemFaz: qs, Prazo: dia(fs), PercConcluido: ps, Ordem: i + 1 });
          if (com) await poe('PRJ Comentarios', { Title: com, ProjetoId: p, AtividadeId: a });
        }
      }
    }
    diz('exemplos de projetos: prontos');
  }

  diz('Terminou. Próximo passo: ligar as listas no Power Apps.');
  return (window.__resumo = resumo);
})().catch(e => { window.__resumo = 'ERRO ' + e.message; console.error('Parou: ' + e.message); });
