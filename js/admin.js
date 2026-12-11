/* ==========================================================================
   Painel de administração — Anjinhos de Rua
   ========================================================================== */
(function () {
  const { $, $$, esc, ROTULOS, TEMPERAMENTOS, CONVIVE } = U;
  const DB = window.AnjinhosDB;
  const C = window.Componentes;
  const CHAVE_SESSAO = 'anjinhos:sessao';
  const MAX_FOTOS = 10;
  const conteudo = $('#conteudo');

  let verificarSaida = null;   // função async que pergunta antes de sair de um formulário alterado
  let recarregarView = null;   // re-renderiza a tela atual quando outra aba muda os dados
  let rotaAnterior = location.hash;
  let ligado = false;

  const ICONE_TIPO = { adocao: 'heart', lar_temporario: 'home-heart', voluntario: 'users', clube: 'crown', contato: 'mail' };

  /* ------------------------------------------------------------------------
     Utilidades do painel
     ------------------------------------------------------------------------ */
  function montar(html) {
    const view = document.createElement('div');
    view.className = 'view';
    view.innerHTML = html;
    conteudo.replaceChildren(view);
    return view;
  }

  function confirmar({ titulo, texto = '', botao = 'Confirmar', perigo = false, icone }) {
    const d = $('#modal-confirmar');
    $('#conf-titulo').textContent = titulo;
    $('#conf-texto').textContent = texto;
    $('#conf-texto').hidden = !texto;
    const caixaIcone = $('#conf-icone');
    caixaIcone.innerHTML = icon(icone || (perigo ? 'trash' : 'alert'));
    caixaIcone.className = `confirmar__icone ${perigo ? 'confirmar__icone--perigo' : ''}`;
    const ok = $('#conf-ok');
    ok.textContent = botao;
    ok.className = `btn ${perigo ? 'btn--perigo-forte' : 'btn--laranja'}`;
    return new Promise((resolve) => {
      const aoClicar = (e) => {
        const r = e.target.closest('[data-resposta]');
        if (r) d.close(r.dataset.resposta);
        else if (e.target === d) d.close('nao');
      };
      d.addEventListener('click', aoClicar);
      d.addEventListener('close', () => {
        d.removeEventListener('click', aoClicar);
        resolve(d.returnValue === 'sim');
      }, { once: true });
      d.returnValue = '';
      d.showModal();
      ok.focus();
    });
  }

  function saudacao() {
    const h = new Date().getHours();
    return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  }

  function resumoAnimal(a) {
    return [ROTULOS.especie[a.especie], ROTULOS.sexo[a.sexo], U.formatIdade(a), a.porte ? `Porte ${ROTULOS.porte[a.porte].toLowerCase()}` : '']
      .filter(Boolean).join(' · ');
  }

  function erroAoSalvar(err) {
    console.error(err);
    const cheio = err && (err.name === 'QuotaExceededError' || /quota/i.test(String(err.message)));
    U.toast(cheio
      ? 'O espaço do navegador acabou. Remova algumas fotos ou faça um backup e apague animais antigos.'
      : 'Não foi possível salvar. Tente novamente.', 'erro');
  }

  async function atualizarContador() {
    const pedidos = await DB.pedidos.listar();
    const novos = pedidos.filter((p) => p.status === 'novo').length;
    const el = $('#contador-pedidos');
    el.hidden = !novos;
    el.textContent = novos > 99 ? '99+' : novos;
    document.title = `${novos ? `(${novos}) ` : ''}Painel — Associação Anjinhos de Rua`;
  }

  /* ------------------------------------------------------------------------
     Login
     ------------------------------------------------------------------------ */
  async function mostrarLogin() {
    $('#painel').hidden = true;
    $('#tela-login').hidden = false;
    const cfg = await DB.config.obter();
    $('#login-dica').hidden = cfg.senhaHash !== U.hashTexto('anjinhos');
    setTimeout(() => $('#senha').focus(), 50);
  }

  $('#form-login').addEventListener('submit', async (e) => {
    e.preventDefault();
    const senha = $('#senha').value;
    const cfg = await DB.config.obter();
    if (U.hashTexto(senha) === cfg.senhaHash) {
      sessionStorage.setItem(CHAVE_SESSAO, '1');
      $('#senha').value = '';
      $('#login-erro').hidden = true;
      entrar();
    } else {
      $('#login-erro').hidden = false;
      const caixa = $('.login__caixa');
      caixa.classList.remove('tremer');
      void caixa.offsetWidth;
      caixa.classList.add('tremer');
      $('#senha').select();
    }
  });

  async function sair() {
    if (verificarSaida && !(await verificarSaida())) return;
    verificarSaida = null;
    sessionStorage.removeItem(CHAVE_SESSAO);
    history.replaceState(null, '', location.pathname);
    mostrarLogin();
  }
  $('#btn-sair').addEventListener('click', sair);
  $('#btn-sair-mobile').addEventListener('click', sair);

  function entrar() {
    $('#tela-login').hidden = true;
    $('#painel').hidden = false;
    if (!ligado) {
      ligado = true;
      window.addEventListener('hashchange', rotear);
      window.addEventListener('beforeunload', (e) => { if (verificarSaida) { e.preventDefault(); e.returnValue = ''; } });
      DB.aoMudar(U.debounce(aoMudarDados, 250));
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    }
    rotaAnterior = location.hash;
    rotear();
    atualizarContador();
  }

  function aoMudarDados(msg) {
    atualizarContador();
    // Só redesenha se a mudança veio de OUTRA aba (ex.: um pedido enviado pelo site)
    if (msg && !msg.local && recarregarView) {
      const editando = document.activeElement && conteudo.contains(document.activeElement) && document.activeElement.matches('input, textarea, select');
      if (!editando) recarregarView();
    }
  }

  /* ------------------------------------------------------------------------
     Rotas (#/painel, #/anjinhos, #/anjinhos/novo, #/anjinhos/editar/ID, #/pedidos, #/config)
     ------------------------------------------------------------------------ */
  async function rotear() {
    if (verificarSaida) {
      const pode = await verificarSaida();
      if (!pode) { history.replaceState(null, '', rotaAnterior); return; }
    }
    verificarSaida = null;
    recarregarView = null;
    rotaAnterior = location.hash;

    const [caminho, query] = location.hash.replace(/^#\/?/, '').split('?');
    const [rota, acao, id] = caminho.split('/');
    const params = new URLSearchParams(query || '');

    $$('.lateral__nav a').forEach((a) => a.classList.toggle('ativo', a.dataset.rota === (rota || 'painel')));
    window.scrollTo(0, 0);

    try {
      if (rota === 'anjinhos' && acao === 'novo') return await viewFormulario(null);
      if (rota === 'anjinhos' && acao === 'editar') return await viewFormulario(decodeURIComponent(id || ''));
      if (rota === 'anjinhos') return await viewAnjinhos(params);
      if (rota === 'pedidos') return await viewPedidos(params);
      if (rota === 'config') return await viewConfig();
      return await viewPainel();
    } catch (err) {
      console.error(err);
      montar(`<div class="vazio-painel">${icon('alert')}<h2>Algo deu errado</h2><p>Recarregue a página e tente de novo.</p></div>`);
    }
  }

  /* ------------------------------------------------------------------------
     Tela: Início (resumo)
     ------------------------------------------------------------------------ */
  async function viewPainel() {
    const [animais, pedidos, meta] = await Promise.all([DB.animais.listar(), DB.pedidos.listar(), DB.config.meta()]);
    const disp = animais.filter((a) => a.status === 'disponivel');
    const proc = animais.filter((a) => a.status === 'processo');
    const adot = animais.filter((a) => a.status === 'adotado');
    const novos = pedidos.filter((p) => p.status === 'novo');
    const esperando = disp.filter((a) => a.dataResgate).sort((a, b) => a.dataResgate.localeCompare(b.dataResgate)).slice(0, 5);
    const recentes = pedidos.slice(0, 5);
    const mostrarBanner = meta.exemplo && !sessionStorage.getItem('anjinhos:banner-oculto');

    const kpi = (n, rotulo, ic, link, cor) => `
      <a class="kpi kpi--${cor}" href="${link}">
        <span class="kpi__icone">${icon(ic)}</span>
        <strong>${n}</strong><span>${rotulo}</span>
      </a>`;

    const view = montar(`
      <div class="cabeca-view">
        <div>
          <p class="cabeca-view__sup">${saudacao()}! ${icon('paw')}</p>
          <h1>Painel da associação</h1>
        </div>
        <a class="btn btn--laranja" href="#/anjinhos/novo">${icon('plus')} Novo anjinho</a>
      </div>

      ${mostrarBanner ? `
      <div class="banner">
        <div class="banner__icone">${icon('sparkles')}</div>
        <div class="banner__texto">
          <strong>Você está vendo dados de exemplo.</strong>
          <p>Os anjinhos, pedidos e números atuais são fictícios, só para mostrar como o site funciona. Quando quiser começar de verdade, apague os exemplos.</p>
        </div>
        <div class="banner__acoes">
          <button class="btn btn--sm" data-acao="apagar-exemplos">${icon('trash')} Apagar exemplos</button>
          <button class="btn btn--sm btn--fantasma" data-acao="ocultar-banner">Agora não</button>
        </div>
      </div>` : ''}

      <div class="kpis">
        ${kpi(disp.length, 'disponíveis para adoção', 'paw', '#/anjinhos?status=disponivel', 'laranja')}
        ${kpi(proc.length, 'em processo de adoção', 'clock', '#/anjinhos?status=processo', 'amarelo')}
        ${kpi(adot.length, 'finais felizes', 'heart', '#/anjinhos?status=adotado', 'rosa')}
        ${kpi(novos.length, novos.length === 1 ? 'pedido novo' : 'pedidos novos', 'inbox', '#/pedidos', 'escuro')}
      </div>

      <div class="grade-2">
        <section class="painel-card">
          <header class="painel-card__cabeca">
            <h2>${icon('inbox')} Pedidos recentes</h2>
            <a class="link-seta" href="#/pedidos">Ver todos ${icon('arrow-right')}</a>
          </header>
          ${recentes.length ? `<ul class="mini-lista">${recentes.map((p) => `
            <li>
              <a href="#/pedidos?id=${esc(p.id)}">
                <span class="mini-lista__icone tipo--${esc(p.tipo)}">${icon(ICONE_TIPO[p.tipo] || 'mail')}</span>
                <span class="mini-lista__texto">
                  <strong>${esc(p.nome)}</strong>
                  <small>${esc(ROTULOS.tipoPedido[p.tipo] || 'Contato')}${p.animalNome ? ` · ${esc(p.animalNome)}` : ''} · ${U.tempoRelativo(p.criadoEm)}</small>
                </span>
                ${p.status === 'novo' ? '<span class="selo selo--rosa">Novo</span>' : `<span class="selo selo--cinza">${esc(ROTULOS.statusPedido[p.status])}</span>`}
              </a>
            </li>`).join('')}</ul>` : `<p class="vazio-mini">Nenhum pedido ainda. Eles aparecem aqui quando alguém preenche um formulário no site.</p>`}
        </section>

        <section class="painel-card">
          <header class="painel-card__cabeca">
            <h2>${icon('clock')} Esperando há mais tempo</h2>
            <a class="link-seta" href="#/anjinhos?status=disponivel">Ver todos ${icon('arrow-right')}</a>
          </header>
          ${esperando.length ? `<ul class="mini-lista">${esperando.map((a) => `
            <li>
              <a href="#/anjinhos/editar/${esc(a.id)}">
                <img class="mini-lista__foto" src="${esc(C.capa(a))}" alt="">
                <span class="mini-lista__texto">
                  <strong>${esc(a.nome)}</strong>
                  <small>${esc(resumoAnimal(a))}</small>
                </span>
                <span class="selo">${U.plural(U.diasDesde(a.dataResgate), 'dia', 'dias')}</span>
              </a>
            </li>`).join('')}</ul>
            <p class="dica-mini">${icon('sparkles')}<span>Dica: marque um deles como <strong>destaque</strong> para aparecer primeiro no site.</span></p>`
          : `<p class="vazio-mini">Nenhum anjinho disponível no momento.</p>`}
        </section>
      </div>

      <section class="painel-card dicas">
        <header class="painel-card__cabeca"><h2>${icon('image')} Fotos que ajudam a adotar</h2></header>
        <ul class="dicas__lista">
          <li><strong>Luz natural.</strong> Perto de uma janela ou ao ar livre, sem flash.</li>
          <li><strong>Na altura dos olhos.</strong> Abaixe-se até o nível do animal.</li>
          <li><strong>Fundo limpo.</strong> Evite grades e ambientes de abrigo na foto de capa.</li>
          <li><strong>Mostre a personalidade.</strong> Brincando, no colo, passeando — e um vídeo curto ajuda muito!</li>
        </ul>
      </section>

      <p class="rodape-armazenamento">${icon('lock')}<span>Os dados estão salvos <strong>neste navegador</strong> (${esc(DB.armazenamento)}). Faça backups em <a href="#/config">Ajustes</a>.</span></p>
    `);

    view.addEventListener('click', async (e) => {
      const acao = e.target.closest('[data-acao]');
      if (!acao) return;
      if (acao.dataset.acao === 'ocultar-banner') {
        sessionStorage.setItem('anjinhos:banner-oculto', '1');
        viewPainel();
      }
      if (acao.dataset.acao === 'apagar-exemplos') {
        const ok = await confirmar({
          titulo: 'Apagar os dados de exemplo?',
          texto: 'Os anjinhos e pedidos fictícios serão removidos e os números do site serão zerados. O que você já cadastrou continua salvo.',
          botao: 'Apagar exemplos', perigo: true,
        });
        if (!ok) return;
        await DB.apagarExemplos();
        U.toast('Exemplos apagados. Agora é com vocês! 🧡');
        viewPainel();
      }
    });
    recarregarView = viewPainel;
  }

  /* ------------------------------------------------------------------------
     Tela: lista de anjinhos
     ------------------------------------------------------------------------ */
  async function viewAnjinhos(params) {
    const animais = await DB.animais.listar();
    const estado = { status: params.get('status') || '', especie: '', busca: '' };
    const conta = (s) => animais.filter((a) => !s || a.status === s).length;

    const view = montar(`
      <div class="cabeca-view">
        <div>
          <h1>Anjinhos</h1>
          <p class="cabeca-view__sub">${U.plural(animais.length, 'animal cadastrado', 'animais cadastrados')}</p>
        </div>
        <a class="btn btn--laranja" href="#/anjinhos/novo">${icon('plus')} Novo anjinho</a>
      </div>

      <div class="barra-ferramentas">
        <div class="abas" role="tablist" aria-label="Filtrar por status">
          ${[['', 'Todos'], ['disponivel', 'Disponíveis'], ['processo', 'Em adoção'], ['adotado', 'Adotados']].map(([v, r]) => `
            <button class="aba ${estado.status === v ? 'ativa' : ''}" role="tab" aria-selected="${estado.status === v}" data-status="${v}">${r} <span>${conta(v)}</span></button>`).join('')}
        </div>
        <div class="barra-ferramentas__dir">
          <label class="busca-painel">${icon('search')}<span class="sr-only">Buscar</span><input type="search" placeholder="Buscar pelo nome…" data-busca></label>
          <label class="sr-only" for="filtro-especie">Espécie</label>
          <select class="select-painel" id="filtro-especie" data-especie>
            <option value="">Todas as espécies</option><option value="cachorro">Cães</option><option value="gato">Gatos</option><option value="outro">Outros</option>
          </select>
        </div>
      </div>

      <div class="lista-animais" id="lista-animais"></div>
    `);

    const lista = $('#lista-animais', view);

    function renderLista() {
      const busca = estado.busca.trim().toLowerCase();
      const filtrados = animais
        .filter((a) => !estado.status || a.status === estado.status)
        .filter((a) => !estado.especie || a.especie === estado.especie)
        .filter((a) => !busca || String(a.nome).toLowerCase().includes(busca));

      if (!filtrados.length) {
        lista.innerHTML = `
          <div class="vazio-painel">
            <img src="assets/img/logo-marca.svg" alt="" width="120">
            <h2>${animais.length ? 'Nenhum anjinho com esses filtros' : 'Nenhum anjinho cadastrado ainda'}</h2>
            <p>${animais.length ? 'Tente outra busca ou status.' : 'Cadastre o primeiro animal para ele aparecer na vitrine do site.'}</p>
            ${animais.length ? '' : `<a class="btn btn--laranja" href="#/anjinhos/novo">${icon('plus')} Cadastrar anjinho</a>`}
          </div>`;
        return;
      }

      lista.innerHTML = filtrados.map((a) => `
        <article class="linha-animal ${a.status === 'adotado' ? 'linha-animal--adotado' : ''}">
          <a class="linha-animal__foto" href="#/anjinhos/editar/${esc(a.id)}"><img src="${esc(C.capa(a))}" alt="" loading="lazy"></a>
          <div class="linha-animal__info">
            <h3>
              <a href="#/anjinhos/editar/${esc(a.id)}">${esc(a.nome)}</a>
              ${a.destaque ? `<span class="estrela" title="Em destaque">${icon('star')}</span>` : ''}
              ${a.exemplo ? '<span class="selo selo--cinza">Exemplo</span>' : ''}
            </h3>
            <p>${esc(resumoAnimal(a))}</p>
            <p class="linha-animal__sub">${icon('image')} ${U.plural((a.fotos || []).length, 'foto', 'fotos')} · atualizado ${U.tempoRelativo(a.atualizadoEm || a.criadoEm)}</p>
          </div>
          <label class="linha-animal__status">
            <span class="sr-only">Status de ${esc(a.nome)}</span>
            <select class="status-select status-select--${esc(a.status)}" data-status-de="${esc(a.id)}">
              ${Object.entries(ROTULOS.status).map(([v, r]) => `<option value="${v}" ${a.status === v ? 'selected' : ''}>${r}</option>`).join('')}
            </select>
          </label>
          <div class="linha-animal__acoes">
            <button class="btn-icone ${a.destaque ? 'btn-icone--ativo' : ''}" data-destaque="${esc(a.id)}" title="${a.destaque ? 'Remover destaque' : 'Destacar no site'}" aria-label="${a.destaque ? 'Remover destaque' : 'Destacar no site'}" aria-pressed="${!!a.destaque}">${icon('star')}</button>
            <a class="btn-icone" href="index.html#anjinho-${esc(a.id)}" target="_blank" rel="noopener" title="Ver no site" aria-label="Ver no site">${icon('eye')}</a>
            <a class="btn-icone" href="#/anjinhos/editar/${esc(a.id)}" title="Editar" aria-label="Editar">${icon('edit')}</a>
            <button class="btn-icone btn-icone--perigo" data-excluir="${esc(a.id)}" title="Excluir" aria-label="Excluir">${icon('trash')}</button>
          </div>
        </article>`).join('');
    }

    function atualizarAbas() {
      $$('.aba', view).forEach((b) => {
        const ativa = b.dataset.status === estado.status;
        b.classList.toggle('ativa', ativa);
        b.setAttribute('aria-selected', String(ativa));
        b.querySelector('span').textContent = conta(b.dataset.status);
      });
    }

    async function salvarRapido(a, mudancas, mensagem) {
      Object.assign(a, mudancas);
      try {
        await DB.animais.salvar(a);
        U.toast(mensagem);
      } catch (err) { erroAoSalvar(err); }
      atualizarAbas();
      renderLista();
    }

    view.addEventListener('click', async (e) => {
      const aba = e.target.closest('.aba');
      if (aba) {
        estado.status = aba.dataset.status;
        history.replaceState(null, '', `#/anjinhos${estado.status ? `?status=${estado.status}` : ''}`);
        rotaAnterior = location.hash;
        atualizarAbas();
        renderLista();
        return;
      }
      const dest = e.target.closest('[data-destaque]');
      if (dest) {
        const a = animais.find((x) => x.id === dest.dataset.destaque);
        await salvarRapido(a, { destaque: !a.destaque }, a.destaque ? `${a.nome} saiu dos destaques` : `${a.nome} agora está em destaque ⭐`);
        return;
      }
      const exc = e.target.closest('[data-excluir]');
      if (exc) {
        const a = animais.find((x) => x.id === exc.dataset.excluir);
        const ok = await confirmar({ titulo: `Excluir ${a.nome}?`, texto: 'O cadastro e as fotos serão apagados. Se ele foi adotado, prefira mudar o status para "Adotado" — assim ele aparece em Finais felizes.', botao: 'Excluir', perigo: true });
        if (!ok) return;
        await DB.animais.remover(a.id);
        animais.splice(animais.indexOf(a), 1);
        U.toast(`${a.nome} foi excluído.`);
        atualizarAbas();
        renderLista();
      }
    });

    view.addEventListener('change', async (e) => {
      const sel = e.target.closest('[data-status-de]');
      if (sel) {
        const a = animais.find((x) => x.id === sel.dataset.statusDe);
        const status = sel.value;
        const mudancas = { status };
        if (status === 'adotado' && !a.adotadoEm) mudancas.adotadoEm = U.hojeISO();
        const msg = status === 'adotado' ? `🎉 ${a.nome} agora aparece em Finais felizes!` : `Status de ${a.nome}: ${ROTULOS.status[status]}`;
        await salvarRapido(a, mudancas, msg);
        return;
      }
      if (e.target.matches('[data-especie]')) { estado.especie = e.target.value; renderLista(); }
    });

    $('[data-busca]', view).addEventListener('input', U.debounce((e) => { estado.busca = e.target.value; renderLista(); }, 120));

    renderLista();
    recarregarView = () => viewAnjinhos(new URLSearchParams(estado.status ? `status=${estado.status}` : ''));
  }

  /* ------------------------------------------------------------------------
     Tela: cadastro / edição de anjinho
     ------------------------------------------------------------------------ */
  async function viewFormulario(id) {
    const original = id ? await DB.animais.obter(id) : null;
    if (id && !original) {
      montar(`<div class="vazio-painel">${icon('alert')}<h2>Anjinho não encontrado</h2><p>Ele pode ter sido excluído.</p><a class="btn" href="#/anjinhos">Voltar para a lista</a></div>`);
      return;
    }

    const base = original ? JSON.parse(JSON.stringify(original)) : {
      status: 'disponivel', especie: 'cachorro', sexo: 'macho', idadeValor: '', idadeUnidade: 'anos', porte: 'medio',
      peso: '', cor: '', castrado: false, vacinado: false, vermifugado: false, microchip: false, testado: false,
      temperamento: [], convive: [], historia: '', necessidades: '', video: '', destaque: false,
      dataResgate: U.hojeISO(), adotadoEm: '', depoimento: '', depoimentoAutor: '', fotos: [],
    };
    const fotos = [...(base.fotos || [])];
    const extras = (base.temperamento || []).filter((t) => !TEMPERAMENTOS.includes(t));
    let sujo = false;

    const radios = (nome, opcoes) => Object.entries(opcoes)
      .map(([v, r]) => `<label class="opcao"><input type="radio" name="${nome}" value="${v}"><span>${r}</span></label>`).join('');
    const chipTemperamento = (t) => `<label class="opcao"><input type="checkbox" name="temperamento" value="${esc(t)}"><span>${esc(t)}</span></label>`;

    const view = montar(`
      <div class="cabeca-view">
        <div>
          <a class="voltar" href="#/anjinhos">${icon('arrow-left')} Anjinhos</a>
          <h1>${original ? `Editar ${esc(original.nome)}` : 'Novo anjinho'}</h1>
        </div>
      </div>

      <form class="form-animal" id="form-animal" novalidate>
        <div class="form-animal__principal">

          <section class="painel-card" id="secao-fotos">
            <header class="painel-card__cabeca">
              <h2>${icon('image')} Fotos</h2>
              <p class="ajuda">A primeira foto é a capa. Arraste para reordenar.</p>
            </header>
            <div class="fotos" id="fotos"></div>
          </section>

          <section class="painel-card">
            <header class="painel-card__cabeca"><h2>${icon('paw')} Informações básicas</h2></header>
            <div class="grade-campos">
              <div class="campo largo">
                <label for="a-nome">Nome *</label>
                <input id="a-nome" name="nome" type="text" maxlength="40" required placeholder="Ex.: Paçoca">
              </div>
              <div class="campo"><span class="rotulo">Espécie</span><div class="opcoes">${radios('especie', ROTULOS.especie)}</div></div>
              <div class="campo"><span class="rotulo">Sexo</span><div class="opcoes">${radios('sexo', ROTULOS.sexo)}</div></div>
              <div class="campo">
                <label for="a-idade">Idade aproximada</label>
                <div class="campo-duplo">
                  <input id="a-idade" name="idadeValor" type="number" min="0" max="40" inputmode="numeric" placeholder="Ex.: 2">
                  <select name="idadeUnidade" aria-label="Unidade da idade"><option value="anos">anos</option><option value="meses">meses</option></select>
                </div>
              </div>
              <div class="campo"><span class="rotulo">Porte</span><div class="opcoes">${radios('porte', ROTULOS.porte)}</div></div>
              <div class="campo"><label for="a-peso">Peso</label><input id="a-peso" name="peso" type="text" placeholder="Ex.: 12 kg"></div>
              <div class="campo"><label for="a-cor">Cor / pelagem</label><input id="a-cor" name="cor" type="text" placeholder="Ex.: Caramelo"></div>
              <div class="campo largo">
                <label for="a-resgate">Data do resgate</label>
                <input id="a-resgate" name="dataResgate" type="date" max="${U.hojeISO()}">
                <small>Usada para mostrar no site há quanto tempo o anjinho espera por um lar.</small>
              </div>
            </div>
          </section>

          <section class="painel-card">
            <header class="painel-card__cabeca"><h2>${icon('shield')} Saúde</h2></header>
            <div class="toggles">
              <label class="toggle"><input type="checkbox" name="castrado"> Castrado(a)</label>
              <label class="toggle"><input type="checkbox" name="vacinado"> Vacinado(a)</label>
              <label class="toggle"><input type="checkbox" name="vermifugado"> Vermifugado(a)</label>
              <label class="toggle"><input type="checkbox" name="microchip"> Microchipado(a)</label>
              <label class="toggle" data-so-gato><input type="checkbox" name="testado"> Testado FIV/FeLV</label>
            </div>
          </section>

          <section class="painel-card">
            <header class="painel-card__cabeca"><h2>${icon('heart')} Personalidade</h2></header>
            <div class="campo">
              <span class="rotulo">Temperamento</span>
              <div class="opcoes" id="temperamentos">${TEMPERAMENTOS.map(chipTemperamento).join('')}${extras.map(chipTemperamento).join('')}</div>
              <div class="tag-nova">
                <input type="text" id="tag-nova" placeholder="Outra característica (ex.: Adora água)" maxlength="30" aria-label="Nova característica">
                <button type="button" class="btn btn--sm btn--contorno" id="add-tag">${icon('plus')} Adicionar</button>
              </div>
            </div>
            <div class="campo">
              <span class="rotulo">Se dá bem com</span>
              <div class="opcoes">${Object.entries(CONVIVE).map(([v, r]) => `<label class="opcao"><input type="checkbox" name="convive" value="${v}"><span>${r}</span></label>`).join('')}</div>
            </div>
          </section>

          <section class="painel-card">
            <header class="painel-card__cabeca"><h2>${icon('edit')} História</h2></header>
            <div class="campo">
              <label for="a-historia">História do anjinho <span class="contador-chars" id="cont-historia"></span></label>
              <textarea id="a-historia" name="historia" rows="6" maxlength="1500" placeholder="Como foi o resgate? Do que gosta? Que tipo de família combina com ele(a)?"></textarea>
            </div>
            <div class="campo">
              <label for="a-necessidades">Cuidados especiais</label>
              <textarea id="a-necessidades" name="necessidades" rows="2" maxlength="400" placeholder="Medicação, dieta, restrições… (opcional)"></textarea>
            </div>
            <div class="campo">
              <label for="a-video">Vídeo (YouTube ou Instagram)</label>
              <input id="a-video" name="video" type="url" placeholder="https://www.instagram.com/reel/…">
              <small>Cole o link de um vídeo do anjinho — ele aparece na ficha do site.</small>
            </div>
          </section>

          <section class="painel-card">
            <header class="painel-card__cabeca"><h2>${icon('sparkles')} Publicação</h2></header>
            <div class="campo">
              <span class="rotulo">Status</span>
              <div class="opcoes opcoes--status">${radios('status', ROTULOS.status)}</div>
            </div>
            <label class="toggle toggle--destaque"><input type="checkbox" name="destaque"> <span>Destacar no site <small>Aparece primeiro na lista e no topo da página</small></span></label>
            <div class="adocao-campos" id="adocao-campos" hidden>
              <p class="adocao-campos__titulo">${icon('heart')} Final feliz — estas informações aparecem na seção “Finais felizes”.</p>
              <div class="grade-campos">
                <div class="campo"><label for="a-adotado">Data da adoção</label><input id="a-adotado" name="adotadoEm" type="date" max="${U.hojeISO()}"></div>
                <div class="campo"><label for="a-autor">Quem adotou (como vai aparecer)</label><input id="a-autor" name="depoimentoAutor" type="text" placeholder="Ex.: Família Silva"></div>
                <div class="campo largo"><label for="a-depo">Depoimento da família</label><textarea id="a-depo" name="depoimento" rows="3" maxlength="400" placeholder="Uma frase da família sobre a adoção (opcional)"></textarea></div>
              </div>
            </div>
          </section>
        </div>

        <aside class="form-animal__lateral">
          <div class="previa-caixa">
            <p class="previa-titulo">${icon('eye')} Prévia no site</p>
            <div class="previa" id="previa" aria-hidden="true"></div>
            <div class="form-animal__botoes">
              <button type="submit" class="btn btn--laranja btn--lg btn--bloco">${icon('check')} Salvar anjinho</button>
              <a href="#/anjinhos" class="btn btn--fantasma btn--bloco">Cancelar</a>
              ${original ? `<button type="button" class="btn btn--perigo btn--sm btn--bloco" id="excluir-animal">${icon('trash')} Excluir cadastro</button>` : ''}
            </div>
          </div>
        </aside>
      </form>
    `);

    const form = $('#form-animal', view);

    /* Preenche os campos */
    form.nome.value = base.nome || '';
    ['especie', 'sexo', 'porte', 'status'].forEach((n) => {
      const r = form.querySelector(`input[name="${n}"][value="${base[n]}"]`);
      if (r) r.checked = true;
    });
    form.idadeValor.value = base.idadeValor || '';
    form.idadeUnidade.value = base.idadeUnidade || 'anos';
    ['peso', 'cor', 'dataResgate', 'historia', 'necessidades', 'video', 'adotadoEm', 'depoimento', 'depoimentoAutor']
      .forEach((n) => { form[n].value = base[n] || ''; });
    ['castrado', 'vacinado', 'vermifugado', 'microchip', 'testado', 'destaque'].forEach((n) => { form[n].checked = !!base[n]; });
    $$('input[name="temperamento"]', form).forEach((i) => { i.checked = (base.temperamento || []).includes(i.value); });
    $$('input[name="convive"]', form).forEach((i) => { i.checked = (base.convive || []).includes(i.value); });

    /* Lê o formulário */
    function ler() {
      const fd = new FormData(form);
      const especie = fd.get('especie') || 'cachorro';
      return {
        ...base,
        nome: String(fd.get('nome') || '').trim(),
        especie,
        sexo: fd.get('sexo') || 'macho',
        idadeValor: fd.get('idadeValor') ? Number(fd.get('idadeValor')) : '',
        idadeUnidade: fd.get('idadeUnidade') || 'anos',
        porte: fd.get('porte') || '',
        peso: String(fd.get('peso') || '').trim(),
        cor: String(fd.get('cor') || '').trim(),
        dataResgate: fd.get('dataResgate') || '',
        castrado: fd.has('castrado'),
        vacinado: fd.has('vacinado'),
        vermifugado: fd.has('vermifugado'),
        microchip: fd.has('microchip'),
        testado: especie === 'gato' && fd.has('testado'),
        temperamento: fd.getAll('temperamento'),
        convive: fd.getAll('convive'),
        historia: String(fd.get('historia') || '').trim(),
        necessidades: String(fd.get('necessidades') || '').trim(),
        video: String(fd.get('video') || '').trim(),
        status: fd.get('status') || 'disponivel',
        destaque: fd.has('destaque'),
        adotadoEm: fd.get('adotadoEm') || '',
        depoimento: String(fd.get('depoimento') || '').trim(),
        depoimentoAutor: String(fd.get('depoimentoAutor') || '').trim(),
        fotos: [...fotos],
      };
    }

    /* Prévia + campos condicionais */
    let quadro = 0;
    function atualizar() {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        const dados = ler();
        $('#previa', view).innerHTML = C.cardAnimal(dados, { previa: true });
        $('[data-so-gato]', view).hidden = dados.especie !== 'gato';
        $('#adocao-campos', view).hidden = dados.status !== 'adotado';
        $('#cont-historia', view).textContent = `${dados.historia.length}/1500`;
      });
    }
    function marcarSujo() {
      if (!sujo) {
        sujo = true;
        verificarSaida = async () => !sujo || confirmar({ titulo: 'Sair sem salvar?', texto: 'As alterações feitas neste anjinho serão perdidas.', botao: 'Sair sem salvar', perigo: true, icone: 'alert' });
      }
    }
    form.addEventListener('input', () => { marcarSujo(); atualizar(); });
    form.addEventListener('change', (e) => {
      if (e.target.name === 'status' && e.target.value === 'adotado' && !form.adotadoEm.value) form.adotadoEm.value = U.hojeISO();
      marcarSujo();
      atualizar();
    });

    /* Características personalizadas */
    function adicionarTag() {
      const campo = $('#tag-nova', view);
      const valor = campo.value.trim().replace(/^\w/, (c) => c.toUpperCase());
      if (!valor) return;
      const existente = $$('input[name="temperamento"]', form).find((i) => i.value.toLowerCase() === valor.toLowerCase());
      if (existente) existente.checked = true;
      else {
        $('#temperamentos', view).insertAdjacentHTML('beforeend', chipTemperamento(valor));
        $('#temperamentos', view).lastElementChild.querySelector('input').checked = true;
      }
      campo.value = '';
      marcarSujo();
      atualizar();
    }
    $('#add-tag', view).addEventListener('click', adicionarTag);
    $('#tag-nova', view).addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); adicionarTag(); } });

    /* Fotos ---------------------------------------------------------------- */
    const caixaFotos = $('#fotos', view);
    let processando = false;

    function renderFotos() {
      caixaFotos.innerHTML = fotos.map((f, i) => `
        <div class="foto-item" draggable="true" data-indice="${i}">
          <img src="${esc(f)}" alt="Foto ${i + 1}">
          ${i === 0 ? '<span class="selo selo--escuro foto-item__capa">Capa</span>' : ''}
          <div class="foto-item__acoes">
            ${i > 0 ? `<button type="button" data-foto="capa" data-i="${i}" title="Usar como capa" aria-label="Usar como capa">${icon('star')}</button>` : ''}
            ${i > 0 ? `<button type="button" data-foto="esq" data-i="${i}" title="Mover para a esquerda" aria-label="Mover para a esquerda">${icon('chevron-left')}</button>` : ''}
            ${i < fotos.length - 1 ? `<button type="button" data-foto="dir" data-i="${i}" title="Mover para a direita" aria-label="Mover para a direita">${icon('chevron-right')}</button>` : ''}
            <button type="button" data-foto="remover" data-i="${i}" title="Remover foto" aria-label="Remover foto" class="perigo">${icon('trash')}</button>
          </div>
        </div>`).join('') + (fotos.length < MAX_FOTOS ? `
        <label class="foto-enviar ${processando ? 'processando' : ''}">
          <input type="file" accept="image/*" multiple class="sr-only" id="input-fotos">
          ${processando ? '<span class="girando"></span><strong>Otimizando fotos…</strong>' : `${icon('upload')}<strong>Adicionar fotos</strong><small>Clique ou arraste aqui · ${fotos.length}/${MAX_FOTOS}</small>`}
        </label>` : `<p class="fotos__limite">Limite de ${MAX_FOTOS} fotos atingido.</p>`);
    }

    async function adicionarArquivos(arquivos) {
      const imagens = [...arquivos].filter((f) => f.type.startsWith('image/'));
      if (!imagens.length) { U.toast('Selecione arquivos de imagem (JPG, PNG, WEBP).', 'erro'); return; }
      const vagas = MAX_FOTOS - fotos.length;
      if (imagens.length > vagas) U.toast(`Só cabem mais ${vagas} foto(s). As demais foram ignoradas.`, 'erro');
      processando = true;
      renderFotos();
      for (const arq of imagens.slice(0, vagas)) {
        try { fotos.push(await U.comprimirImagem(arq)); } catch { U.toast(`Não foi possível ler “${arq.name}”. Tente JPG ou PNG.`, 'erro'); }
      }
      processando = false;
      renderFotos();
      marcarSujo();
      atualizar();
    }

    caixaFotos.addEventListener('change', (e) => {
      if (e.target.id === 'input-fotos' && e.target.files.length) adicionarArquivos(e.target.files);
    });
    caixaFotos.addEventListener('click', (e) => {
      const b = e.target.closest('[data-foto]');
      if (!b) return;
      const i = Number(b.dataset.i);
      const acao = b.dataset.foto;
      if (acao === 'remover') fotos.splice(i, 1);
      if (acao === 'capa') fotos.unshift(fotos.splice(i, 1)[0]);
      if (acao === 'esq') [fotos[i - 1], fotos[i]] = [fotos[i], fotos[i - 1]];
      if (acao === 'dir') [fotos[i + 1], fotos[i]] = [fotos[i], fotos[i + 1]];
      renderFotos();
      marcarSujo();
      atualizar();
    });

    // Arrastar: reordenar fotos OU soltar arquivos do computador
    let arrastando = null;
    const secaoFotos = $('#secao-fotos', view);
    caixaFotos.addEventListener('dragstart', (e) => {
      const item = e.target.closest('.foto-item');
      if (!item) return;
      arrastando = Number(item.dataset.indice);
      item.classList.add('arrastando');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(arrastando));
    });
    caixaFotos.addEventListener('dragend', () => {
      arrastando = null;
      $$('.foto-item', caixaFotos).forEach((el) => el.classList.remove('arrastando', 'alvo'));
    });
    secaoFotos.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (arrastando === null) { secaoFotos.classList.add('soltando'); return; }
      const alvo = e.target.closest('.foto-item');
      $$('.foto-item', caixaFotos).forEach((el) => el.classList.toggle('alvo', el === alvo));
    });
    secaoFotos.addEventListener('dragleave', (e) => {
      if (!secaoFotos.contains(e.relatedTarget)) secaoFotos.classList.remove('soltando');
    });
    secaoFotos.addEventListener('drop', (e) => {
      e.preventDefault();
      secaoFotos.classList.remove('soltando');
      if (arrastando === null) {
        if (e.dataTransfer.files.length) adicionarArquivos(e.dataTransfer.files);
        return;
      }
      const alvo = e.target.closest('.foto-item');
      if (alvo) {
        const para = Number(alvo.dataset.indice);
        const [movida] = fotos.splice(arrastando, 1);
        fotos.splice(para, 0, movida);
        renderFotos();
        marcarSujo();
        atualizar();
      }
    });

    /* Salvar / excluir ------------------------------------------------------ */
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (processando) { U.toast('Aguarde as fotos terminarem de carregar.', 'erro'); return; }
      const dados = ler();
      if (!dados.nome) {
        U.toast('Informe o nome do anjinho.', 'erro');
        form.nome.focus();
        return;
      }
      if (!dados.fotos.length) {
        const ok = await confirmar({ titulo: 'Salvar sem fotos?', texto: 'Anjinhos com fotos têm muito mais chances de adoção. Você pode adicionar depois.', botao: 'Salvar mesmo assim', icone: 'image' });
        if (!ok) return;
      }
      delete dados.exemplo; // editado à mão = cadastro real
      try {
        const salvo = await DB.animais.salvar(dados);
        sujo = false;
        verificarSaida = null;
        U.toast(original ? `${salvo.nome} foi atualizado!` : `${salvo.nome} foi cadastrado e já aparece no site! 🐾`);
        location.hash = '#/anjinhos';
      } catch (err) { erroAoSalvar(err); }
    });

    const btnExcluir = $('#excluir-animal', view);
    if (btnExcluir) {
      btnExcluir.addEventListener('click', async () => {
        const ok = await confirmar({ titulo: `Excluir ${original.nome}?`, texto: 'O cadastro e as fotos serão apagados definitivamente.', botao: 'Excluir', perigo: true });
        if (!ok) return;
        await DB.animais.remover(original.id);
        sujo = false;
        verificarSaida = null;
        U.toast(`${original.nome} foi excluído.`);
        location.hash = '#/anjinhos';
      });
    }

    renderFotos();
    atualizar();
    if (!original) setTimeout(() => form.nome.focus(), 50);
  }

  /* ------------------------------------------------------------------------
     Tela: pedidos (formulários enviados pelo site)
     ------------------------------------------------------------------------ */
  async function viewPedidos(params) {
    const [pedidos, animais] = await Promise.all([DB.pedidos.listar(), DB.animais.listar()]);
    const focoId = params.get('id');
    const focado = focoId ? pedidos.find((p) => p.id === focoId) : null;
    const grupos = {
      novo: (p) => p.status === 'novo',
      analise: (p) => p.status === 'analise',
      aprovado: (p) => p.status === 'aprovado',
      finalizado: (p) => p.status === 'concluido' || p.status === 'recusado',
      todos: () => true,
    };
    const nomesGrupos = { novo: 'Novos', analise: 'Em análise', aprovado: 'Aprovados', finalizado: 'Finalizados', todos: 'Todos' };
    const temNovos = pedidos.some(grupos.novo);
    const estado = {
      grupo: params.get('grupo') || (focado ? (Object.keys(grupos).find((g) => g !== 'todos' && grupos[g](focado)) || 'todos') : (temNovos ? 'novo' : 'todos')),
      tipo: '',
      busca: '',
    };

    const view = montar(`
      <div class="cabeca-view">
        <div>
          <h1>Pedidos</h1>
          <p class="cabeca-view__sub">Interesses de adoção, lar temporário, voluntariado e Clube dos Anjinhos enviados pelo site.</p>
        </div>
        <button class="btn btn--contorno" data-acao="csv" ${pedidos.length ? '' : 'disabled'}>${icon('download')} Exportar planilha</button>
      </div>

      <div class="barra-ferramentas">
        <div class="abas" role="tablist" aria-label="Filtrar por situação">
          ${Object.keys(grupos).map((g) => `<button class="aba ${estado.grupo === g ? 'ativa' : ''}" role="tab" aria-selected="${estado.grupo === g}" data-grupo="${g}">${nomesGrupos[g]} <span>${pedidos.filter(grupos[g]).length}</span></button>`).join('')}
        </div>
        <div class="barra-ferramentas__dir">
          <label class="busca-painel">${icon('search')}<span class="sr-only">Buscar</span><input type="search" placeholder="Buscar nome ou cidade…" data-busca></label>
          <label class="sr-only" for="filtro-tipo">Tipo</label>
          <select class="select-painel" id="filtro-tipo" data-tipo>
            <option value="">Todos os tipos</option>
            ${Object.entries(ROTULOS.tipoPedido).map(([v, r]) => `<option value="${v}">${r}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="lista-pedidos" id="lista-pedidos"></div>
    `);

    const lista = $('#lista-pedidos', view);

    function mensagemWhats(p) {
      const primeiro = String(p.nome).split(' ')[0];
      const textos = {
        adocao: `Olá, ${primeiro}! Aqui é da Associação Anjinhos de Rua 🐾 Recebemos seu interesse em adotar${p.animalNome ? ` ${p.animalNome}` : ''}. Podemos conversar?`,
        lar_temporario: `Olá, ${primeiro}! Aqui é da Associação Anjinhos de Rua 🐾 Recebemos seu interesse em ser lar temporário. Podemos conversar?`,
        voluntario: `Olá, ${primeiro}! Aqui é da Associação Anjinhos de Rua 🐾 Que bom que você quer ser voluntário(a)! Podemos conversar?`,
        clube: `Olá, ${primeiro}! Aqui é da Associação Anjinhos de Rua 🐾 Obrigado por querer entrar no Clube dos Anjinhos! Vou te passar as informações.`,
      };
      return textos[p.tipo] || `Olá, ${primeiro}! Aqui é da Associação Anjinhos de Rua 🐾`;
    }

    function dado(rotulo, valor) {
      return valor ? `<div><dt>${rotulo}</dt><dd>${esc(valor)}</dd></div>` : '';
    }

    function cardPedido(p) {
      const animal = p.animalId ? animais.find((a) => a.id === p.animalId) : null;
      return `
        <article class="pedido pedido--${esc(p.status)} ${p.id === focoId ? 'pedido--foco' : ''}" id="pedido-${esc(p.id)}">
          <header class="pedido__topo">
            <span class="selo tipo--${esc(p.tipo)}">${icon(ICONE_TIPO[p.tipo] || 'mail')} ${esc(ROTULOS.tipoPedido[p.tipo] || 'Contato')}</span>
            ${p.exemplo ? '<span class="selo selo--cinza">Exemplo</span>' : ''}
            <span class="pedido__tempo" title="${esc(U.formatDataHora(p.criadoEm))}">${U.tempoRelativo(p.criadoEm)}</span>
          </header>
          <div class="pedido__corpo">
            <div class="pedido__pessoa">
              <h3>${esc(p.nome)}</h3>
              <div class="pedido__contatos">
                ${p.telefone ? `<a class="btn btn--sm btn--whats" href="${esc(U.linkWhats(p.telefone, mensagemWhats(p)))}" target="_blank" rel="noopener">${icon('whatsapp')} ${esc(U.formatTelefone(p.telefone))}</a>` : ''}
                ${p.email ? `<a class="btn btn--sm btn--branco" href="mailto:${esc(p.email)}">${icon('mail')} ${esc(p.email)}</a>` : ''}
              </div>
            </div>
            ${p.animalNome ? `
              <a class="pedido__animal" href="${animal ? `#/anjinhos/editar/${esc(animal.id)}` : '#/anjinhos'}">
                <img src="${esc(animal ? C.capa(animal) : 'assets/img/logo-circulo.svg')}" alt="">
                <span><small>Interesse em</small><strong>${esc(p.animalNome)}</strong>${animal ? `<em class="selo selo--cinza">${esc(ROTULOS.status[animal.status])}</em>` : '<em class="selo selo--cinza">Cadastro removido</em>'}</span>
              </a>` : ''}
            <dl class="pedido__dados">
              ${dado('Cidade', p.cidade)}
              ${dado('Moradia', ROTULOS.moradia[p.moradia])}
              ${dado('Telada / murada', { sim: 'Sim', parcial: 'Em parte', nao: 'Não' }[p.telado])}
              ${dado('Outros animais', p.outrosAnimais)}
              ${dado('Quer ajudar com', (p.areas || []).join(', '))}
              ${p.tipo === 'adocao' ? dado('Família de acordo', p.todosConcordam ? 'Sim, confirmou' : 'Não confirmou') : ''}
            </dl>
            ${p.mensagem ? `<blockquote class="pedido__msg">${esc(p.mensagem)}</blockquote>` : ''}
            <div class="campo pedido__notas">
              <label for="notas-${esc(p.id)}">Anotações da equipe</label>
              <textarea id="notas-${esc(p.id)}" rows="2" data-notas="${esc(p.id)}" placeholder="Ex.: liguei dia 10, visita marcada para sábado…">${esc(p.notas || '')}</textarea>
            </div>
          </div>
          <footer class="pedido__rodape">
            <label class="pedido__status">Situação
              <select class="status-select status-pedido--${esc(p.status)}" data-status-pedido="${esc(p.id)}">
                ${Object.entries(ROTULOS.statusPedido).map(([v, r]) => `<option value="${v}" ${p.status === v ? 'selected' : ''}>${r}</option>`).join('')}
              </select>
            </label>
            <button class="btn btn--sm btn--perigo" data-excluir-pedido="${esc(p.id)}">${icon('trash')} Excluir</button>
          </footer>
        </article>`;
    }

    function renderLista() {
      const busca = estado.busca.trim().toLowerCase();
      const filtrados = pedidos
        .filter(grupos[estado.grupo])
        .filter((p) => !estado.tipo || p.tipo === estado.tipo)
        .filter((p) => !busca || `${p.nome} ${p.cidade} ${p.animalNome}`.toLowerCase().includes(busca));
      lista.innerHTML = filtrados.length ? filtrados.map(cardPedido).join('') : `
        <div class="vazio-painel">
          ${icon('inbox')}
          <h2>${pedidos.length ? 'Nada por aqui' : 'Nenhum pedido ainda'}</h2>
          <p>${pedidos.length ? 'Nenhum pedido com esses filtros.' : 'Quando alguém preencher um formulário no site, ele aparece aqui.'}</p>
        </div>`;
    }

    function atualizarAbas() {
      $$('.aba', view).forEach((b) => {
        const ativa = b.dataset.grupo === estado.grupo;
        b.classList.toggle('ativa', ativa);
        b.setAttribute('aria-selected', String(ativa));
        b.querySelector('span').textContent = pedidos.filter(grupos[b.dataset.grupo]).length;
      });
    }

    async function salvarPedido(p, mudancas) {
      Object.assign(p, mudancas);
      await DB.pedidos.salvar(p);
    }

    view.addEventListener('click', async (e) => {
      const aba = e.target.closest('.aba');
      if (aba) { estado.grupo = aba.dataset.grupo; atualizarAbas(); renderLista(); return; }

      const exc = e.target.closest('[data-excluir-pedido]');
      if (exc) {
        const p = pedidos.find((x) => x.id === exc.dataset.excluirPedido);
        const ok = await confirmar({ titulo: `Excluir o pedido de ${p.nome}?`, texto: 'Esta ação não pode ser desfeita.', botao: 'Excluir', perigo: true });
        if (!ok) return;
        await DB.pedidos.remover(p.id);
        pedidos.splice(pedidos.indexOf(p), 1);
        U.toast('Pedido excluído.');
        atualizarAbas();
        renderLista();
        return;
      }

      if (e.target.closest('[data-acao="csv"]')) exportarCSV(pedidos);
    });

    view.addEventListener('change', async (e) => {
      const sel = e.target.closest('[data-status-pedido]');
      if (sel) {
        const p = pedidos.find((x) => x.id === sel.dataset.statusPedido);
        const status = sel.value;
        try {
          await salvarPedido(p, { status });
          U.toast(`Pedido de ${p.nome}: ${ROTULOS.statusPedido[status]}`);
        } catch (err) { erroAoSalvar(err); return; }

        // Atalhos: refletir a situação do pedido no status do anjinho
        const animal = p.tipo === 'adocao' && p.animalId ? animais.find((a) => a.id === p.animalId) : null;
        if (animal && status === 'aprovado' && animal.status === 'disponivel') {
          if (await confirmar({ titulo: `Marcar ${animal.nome} como “Em adoção”?`, texto: 'Assim o site avisa que já existe um processo em andamento.', botao: 'Sim, marcar', icone: 'clock' })) {
            animal.status = 'processo';
            await DB.animais.salvar(animal);
            U.toast(`${animal.nome} agora aparece como “Em adoção”.`);
          }
        }
        if (animal && status === 'concluido' && animal.status !== 'adotado') {
          if (await confirmar({ titulo: `${animal.nome} foi adotado? 🎉`, texto: 'Marcar como adotado coloca o anjinho na seção “Finais felizes” do site.', botao: 'Sim, foi adotado!', icone: 'heart' })) {
            animal.status = 'adotado';
            animal.adotadoEm = animal.adotadoEm || U.hojeISO();
            animal.depoimentoAutor = animal.depoimentoAutor || p.nome.split(' ')[0];
            await DB.animais.salvar(animal);
            U.toast(`Que alegria! ${animal.nome} está nos Finais felizes.`);
          }
        }
        atualizarAbas();
        renderLista();
        return;
      }

      const notas = e.target.closest('[data-notas]');
      if (notas) {
        const p = pedidos.find((x) => x.id === notas.dataset.notas);
        try { await salvarPedido(p, { notas: notas.value.trim() }); U.toast('Anotação salva.'); } catch (err) { erroAoSalvar(err); }
        return;
      }

      if (e.target.matches('[data-tipo]')) { estado.tipo = e.target.value; renderLista(); }
    });

    $('[data-busca]', view).addEventListener('input', U.debounce((e) => { estado.busca = e.target.value; renderLista(); }, 120));

    renderLista();
    if (focado) {
      const el = $(`#pedido-${CSS.escape(focado.id)}`, view);
      if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
    }
    recarregarView = () => viewPedidos(new URLSearchParams(`grupo=${estado.grupo}`));
  }

  function exportarCSV(pedidos) {
    const colunas = [
      ['Data', (p) => U.formatDataHora(p.criadoEm)],
      ['Tipo', (p) => ROTULOS.tipoPedido[p.tipo] || p.tipo],
      ['Situação', (p) => ROTULOS.statusPedido[p.status] || p.status],
      ['Anjinho', (p) => p.animalNome || ''],
      ['Nome', (p) => p.nome],
      ['WhatsApp', (p) => U.formatTelefone(p.telefone)],
      ['E-mail', (p) => p.email],
      ['Cidade', (p) => p.cidade],
      ['Moradia', (p) => ROTULOS.moradia[p.moradia] || ''],
      ['Telada', (p) => p.telado || ''],
      ['Outros animais', (p) => p.outrosAnimais],
      ['Áreas', (p) => (p.areas || []).join(', ')],
      ['Mensagem', (p) => p.mensagem],
      ['Anotações', (p) => p.notas],
    ];
    const celula = (v) => `"${String(v ?? '').replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`;
    const linhas = [colunas.map(([c]) => celula(c)).join(';'), ...pedidos.map((p) => colunas.map(([, fn]) => celula(fn(p))).join(';'))];
    U.baixarArquivo(`pedidos-anjinhos-${U.hojeISO()}.csv`, '﻿' + linhas.join('\r\n'), 'text/csv;charset=utf-8');
    U.toast('Planilha exportada (abre no Excel ou Google Planilhas).');
  }

  /* ------------------------------------------------------------------------
     Tela: ajustes
     ------------------------------------------------------------------------ */
  async function viewConfig() {
    const cfg = await DB.config.obter();
    const view = montar(`
      <div class="cabeca-view">
        <div>
          <h1>Ajustes</h1>
          <p class="cabeca-view__sub">Informações de contato, Pix, números do site, senha e backup.</p>
        </div>
      </div>

      <form class="config-grade" id="form-config" novalidate>
        <section class="painel-card">
          <header class="painel-card__cabeca"><h2>${icon('whatsapp')} Contato</h2></header>
          <div class="grade-campos">
            <div class="campo">
              <label for="c-whats">WhatsApp da associação</label>
              <input id="c-whats" name="whatsapp" type="tel" inputmode="tel" placeholder="(00) 00000-0000">
              <small>Ativa o botão flutuante e o “Avisar no WhatsApp” do site.</small>
            </div>
            <div class="campo">
              <label for="c-insta">Instagram</label>
              <input id="c-insta" name="instagram" type="text" placeholder="associacaoanjinhosderua">
            </div>
            <div class="campo">
              <label for="c-email">E-mail</label>
              <input id="c-email" name="email" type="email" placeholder="contato@exemplo.org">
            </div>
            <div class="campo">
              <label for="c-cidade">Cidade / UF</label>
              <input id="c-cidade" name="cidade" type="text" placeholder="Ex.: Porto Alegre/RS">
            </div>
          </div>
        </section>

        <section class="painel-card">
          <header class="painel-card__cabeca"><h2>${icon('coins')} Pix e dados da associação</h2></header>
          <div class="grade-campos">
            <div class="campo">
              <label for="c-pixtipo">Tipo da chave</label>
              <select id="c-pixtipo" name="pixTipo">
                ${['CNPJ', 'CPF', 'E-mail', 'Telefone', 'Aleatória'].map((t) => `<option>${t}</option>`).join('')}
              </select>
            </div>
            <div class="campo">
              <label for="c-pix">Chave Pix</label>
              <input id="c-pix" name="pixChave" type="text">
            </div>
            <div class="campo">
              <label for="c-fav">Favorecido</label>
              <input id="c-fav" name="pixFavorecido" type="text">
              <small>Nome que aparece no banco ao fazer o Pix.</small>
            </div>
            <div class="campo">
              <label for="c-cnpj">CNPJ (exibido no rodapé)</label>
              <input id="c-cnpj" name="cnpj" type="text">
            </div>
            <div class="pix-previa largo" id="pix-previa" aria-live="polite"></div>
          </div>
        </section>

        <section class="painel-card">
          <header class="painel-card__cabeca">
            <h2>${icon('sparkles')} Números do site</h2>
            <p class="ajuda">Aparecem no topo da página inicial. Deixe 0 para esconder. “Esperando um lar” é calculado sozinho.</p>
          </header>
          <div class="grade-campos grade-campos--3">
            <div class="campo"><label for="c-resg">Resgatados</label><input id="c-resg" name="resgatados" type="number" min="0" inputmode="numeric"></div>
            <div class="campo"><label for="c-adot">Adoções</label><input id="c-adot" name="adotados" type="number" min="0" inputmode="numeric"></div>
            <div class="campo"><label for="c-cast">Castrações</label><input id="c-cast" name="castrados" type="number" min="0" inputmode="numeric"></div>
          </div>
        </section>

        <div class="config-salvar">
          <button class="btn btn--laranja btn--lg" type="submit">${icon('check')} Salvar alterações</button>
        </div>
      </form>

      <div class="config-grade">
        <section class="painel-card">
          <header class="painel-card__cabeca"><h2>${icon('lock')} Senha do painel</h2></header>
          <form id="form-senha" class="grade-campos" novalidate>
            <div class="campo"><label for="s-atual">Senha atual</label><input id="s-atual" type="password" autocomplete="current-password"></div>
            <div class="campo"><label for="s-nova">Nova senha</label><input id="s-nova" type="password" autocomplete="new-password" minlength="6"></div>
            <div class="campo"><label for="s-conf">Repita a nova senha</label><input id="s-conf" type="password" autocomplete="new-password"></div>
            <div class="campo campo--botao"><button class="btn" type="submit">Trocar senha</button></div>
          </form>
          <p class="aviso-seguranca">${icon('alert')} Enquanto o site não tiver servidor, esta senha só evita acessos casuais: os dados ficam no navegador deste computador.</p>
        </section>

        <section class="painel-card">
          <header class="painel-card__cabeca"><h2>${icon('download')} Backup dos dados</h2></header>
          <p class="info-armazenamento" id="info-armazenamento">Calculando espaço usado…</p>
          <div class="botoes-linha">
            <button class="btn btn--contorno" type="button" data-acao="exportar">${icon('download')} Baixar backup (.json)</button>
            <label class="btn btn--contorno">${icon('upload')} Restaurar backup<input type="file" accept="application/json,.json" class="sr-only" data-acao="importar"></label>
          </div>
          <p class="ajuda">Use o backup para guardar uma cópia ou levar os dados para outro computador/navegador.</p>
          <hr>
          <div class="botoes-linha">
            <button class="btn btn--sm btn--perigo" type="button" data-acao="apagar-exemplos">${icon('trash')} Apagar dados de exemplo</button>
            <button class="btn btn--sm btn--fantasma" type="button" data-acao="restaurar">${icon('refresh')} Recomeçar com os exemplos</button>
          </div>
        </section>
      </div>
    `);

    const form = $('#form-config', view);
    form.whatsapp.value = U.formatTelefone(cfg.whatsapp);
    form.instagram.value = cfg.instagram || '';
    form.email.value = cfg.email || '';
    form.cidade.value = cfg.cidade || '';
    form.pixTipo.value = cfg.pixTipo || 'CNPJ';
    form.pixChave.value = cfg.pixChave || '';
    form.pixFavorecido.value = cfg.pixFavorecido || '';
    form.cnpj.value = cfg.cnpj || '';
    form.resgatados.value = cfg.estatisticas.resgatados || 0;
    form.adotados.value = cfg.estatisticas.adotados || 0;
    form.castrados.value = cfg.estatisticas.castrados || 0;
    U.mascararTelefone(form.whatsapp);

    function atualizarPixPrevia() {
      const { payload, svg } = Pix.daConfig({
        pixChave: form.pixChave.value, pixTipo: form.pixTipo.value,
        pixFavorecido: form.pixFavorecido.value, nome: cfg.nome, cidade: form.cidade.value,
      });
      const caixa = $('#pix-previa', view);
      caixa.classList.toggle('pix-previa--ok', !!payload);
      caixa.innerHTML = payload
        ? `<div class="pix-previa__qr">${svg}</div>
           <div><strong>${icon('check-circle')} QR Code e Pix Copia e Cola prontos</strong>
           <p>Eles aparecem no site, em “Como ajudar”. Recomendamos fazer um Pix de teste de R$ 0,01 para conferir.</p></div>`
        : `${icon('alert')}<div><strong>Falta pouco para o QR Code do Pix</strong><p>Preencha a chave Pix e a <strong>cidade</strong> (em Contato) para o site gerar o QR Code e o Pix Copia e Cola automaticamente.</p></div>`;
    }
    form.addEventListener('input', atualizarPixPrevia);
    form.addEventListener('change', atualizarPixPrevia);
    atualizarPixPrevia();

    let sujo = false;
    form.addEventListener('input', () => {
      if (sujo) return;
      sujo = true;
      verificarSaida = async () => !sujo || confirmar({ titulo: 'Sair sem salvar?', texto: 'As alterações nos ajustes serão perdidas.', botao: 'Sair sem salvar', perigo: true, icone: 'alert' });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const tel = form.whatsapp.value.replace(/\D/g, '');
      if (tel && tel.length < 10) { U.toast('O WhatsApp precisa ter DDD + número.', 'erro'); form.whatsapp.focus(); return; }
      const numero = (campo) => Math.max(0, parseInt(form[campo].value, 10) || 0);
      try {
        await DB.config.salvar({
          whatsapp: U.normalizarTelefone(tel),
          instagram: form.instagram.value.trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/.*$/, ''),
          email: form.email.value.trim(),
          cidade: form.cidade.value.trim(),
          pixTipo: form.pixTipo.value,
          pixChave: form.pixChave.value.trim(),
          pixFavorecido: form.pixFavorecido.value.trim(),
          cnpj: form.cnpj.value.trim(),
          estatisticas: { resgatados: numero('resgatados'), adotados: numero('adotados'), castrados: numero('castrados') },
        });
        sujo = false;
        verificarSaida = null;
        U.toast('Ajustes salvos! O site já foi atualizado.');
      } catch (err) { erroAoSalvar(err); }
    });

    $('#form-senha', view).addEventListener('submit', async (e) => {
      e.preventDefault();
      const atual = $('#s-atual', view).value;
      const nova = $('#s-nova', view).value;
      const conf = $('#s-conf', view).value;
      const dados = await DB.config.obter();
      if (U.hashTexto(atual) !== dados.senhaHash) { U.toast('A senha atual não confere.', 'erro'); return; }
      if (nova.length < 6) { U.toast('A nova senha precisa ter pelo menos 6 caracteres.', 'erro'); return; }
      if (nova !== conf) { U.toast('As novas senhas não são iguais.', 'erro'); return; }
      await DB.config.salvar({ senhaHash: U.hashTexto(nova) });
      e.target.reset();
      U.toast('Senha alterada!');
    });

    view.addEventListener('click', async (e) => {
      const acao = e.target.closest('[data-acao]');
      if (!acao) return;
      if (acao.dataset.acao === 'exportar') {
        const dados = await DB.exportar();
        U.baixarArquivo(`backup-anjinhos-${U.hojeISO()}.json`, JSON.stringify(dados));
        U.toast('Backup baixado. Guarde o arquivo em um lugar seguro!');
      }
      if (acao.dataset.acao === 'apagar-exemplos') {
        if (!(await confirmar({ titulo: 'Apagar os dados de exemplo?', texto: 'Os anjinhos e pedidos fictícios serão removidos e os números zerados (se ainda forem os de exemplo).', botao: 'Apagar exemplos', perigo: true }))) return;
        await DB.apagarExemplos();
        U.toast('Exemplos apagados.');
        viewConfig();
      }
      if (acao.dataset.acao === 'restaurar') {
        if (!(await confirmar({ titulo: 'Recomeçar com os exemplos?', texto: 'TUDO será apagado (anjinhos, pedidos e ajustes) e os dados de exemplo voltam. A senha volta a ser “anjinhos”. Faça um backup antes!', botao: 'Apagar tudo e recomeçar', perigo: true }))) return;
        await DB.restaurarExemplos();
        U.toast('Dados de exemplo restaurados.');
        viewConfig();
      }
    });

    view.addEventListener('change', async (e) => {
      if (!e.target.matches('[data-acao="importar"]') || !e.target.files.length) return;
      const arquivo = e.target.files[0];
      e.target.value = '';
      let dados;
      try { dados = JSON.parse(await arquivo.text()); } catch { U.toast('Arquivo inválido.', 'erro'); return; }
      const qtd = Array.isArray(dados.animais) ? dados.animais.length : 0;
      if (!(await confirmar({ titulo: 'Restaurar este backup?', texto: `O backup tem ${U.plural(qtd, 'anjinho', 'anjinhos')}. Os dados atuais deste navegador serão substituídos (a senha atual é mantida).`, botao: 'Restaurar backup', icone: 'upload' }))) return;
      try {
        await DB.importar(dados);
        U.toast('Backup restaurado!');
        viewConfig();
      } catch (err) { U.toast(err.message || 'Não foi possível restaurar.', 'erro'); }
    });

    // Espaço usado
    const info = $('#info-armazenamento', view);
    const [animais, pedidos] = await Promise.all([DB.animais.listar(), DB.pedidos.listar()]);
    let texto = `${U.plural(animais.length, 'anjinho', 'anjinhos')} e ${U.plural(pedidos.length, 'pedido', 'pedidos')} salvos neste navegador (${DB.armazenamento}).`;
    if (navigator.storage && navigator.storage.estimate) {
      try {
        const { usage, quota } = await navigator.storage.estimate();
        const mb = (n) => (n / 1048576).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
        texto += ` Usando ${mb(usage)} MB de ${quota > 1073741824 ? `${(quota / 1073741824).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} GB` : `${mb(quota)} MB`} disponíveis.`;
      } catch { /* sem estimativa */ }
    }
    info.textContent = texto;
  }

  /* ------------------------------------------------------------------------
     Início
     ------------------------------------------------------------------------ */
  (async function iniciar() {
    await DB.pronto();
    if (sessionStorage.getItem(CHAVE_SESSAO) === '1') entrar();
    else mostrarLogin();
  })();
})();
