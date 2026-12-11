/* ==========================================================================
   Site público — lógica da página inicial
   ========================================================================== */
(function () {
  const { $, $$, esc, ROTULOS, CONVIVE } = U;
  const DB = window.AnjinhosDB;
  const CHAVE_FAVORITOS = 'anjinhos:favoritos';

  const estado = {
    config: null,
    animais: [],
    filtros: { especie: '', sexo: '', porte: '', faixa: '', busca: '', favoritos: false },
    favoritos: new Set(lerFavoritos()),
    galeria: { fotos: [], indice: 0 },
    animalAberto: null,
  };

  /* Favoritos (ficam só neste navegador) ------------------------------------ */
  function lerFavoritos() {
    try { return JSON.parse(localStorage.getItem(CHAVE_FAVORITOS)) || []; } catch { return []; }
  }
  function salvarFavoritos() {
    try { localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify([...estado.favoritos])); } catch { /* sem espaço */ }
  }
  function alternarFavorito(id, botao) {
    const ativo = !estado.favoritos.has(id);
    ativo ? estado.favoritos.add(id) : estado.favoritos.delete(id);
    salvarFavoritos();
    $$(`[data-fav="${CSS.escape(id)}"]`).forEach((b) => {
      b.classList.toggle('ativo', ativo);
      b.setAttribute('aria-pressed', String(ativo));
    });
    if (botao) { botao.classList.remove('pulso'); void botao.offsetWidth; botao.classList.add('pulso'); }
    U.toast(ativo ? 'Adicionado aos seus favoritos' : 'Removido dos favoritos');
    if (estado.filtros.favoritos) renderAnimais();
  }

  /* Helpers de exibição (compartilhados com o painel) ------------------------ */
  const { capa, iconeSexo, artigo, textoEspera } = window.Componentes;

  /* Render: números, contatos, pix ------------------------------------------- */
  function renderNumeros() {
    const c = estado.config;
    const esperando = estado.animais.filter((a) => a.status === 'disponivel').length;
    const itens = [
      [c.estatisticas.resgatados, 'anjinhos resgatados'],
      [c.estatisticas.adotados, 'adoções realizadas'],
      [c.estatisticas.castrados, 'castrações'],
      [esperando, 'esperando um lar agora'],
    ].filter(([n]) => Number(n) > 0);
    const ul = $('#hero-numeros');
    ul.innerHTML = itens.map(([n, rotulo]) => `<li><strong data-contar="${Number(n)}">${Number(n)}</strong><span>${rotulo}</span></li>`).join('');
    animarContadores(ul);
  }

  function animarContadores(raiz) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    $$('[data-contar]', raiz).forEach((el) => {
      const alvo = Number(el.dataset.contar);
      const inicio = performance.now();
      const dur = 1200;
      const passo = (t) => {
        const p = Math.min(1, (t - inicio) / dur);
        el.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3))).toLocaleString('pt-BR');
        if (p < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    });
  }

  function renderDestaqueHero() {
    const caixa = $('#hero-destaque');
    const candidatos = estado.animais.filter((a) => a.status === 'disponivel');
    const destaques = candidatos.filter((a) => a.destaque);
    const lista = destaques.length ? destaques : candidatos;
    if (!lista.length) { caixa.innerHTML = ''; return; }
    const a = lista[Math.floor(Math.random() * lista.length)];
    caixa.innerHTML = `
      <button class="hero__cartao" data-abrir="${esc(a.id)}">
        <img src="${esc(capa(a))}" alt="">
        <span><small>Me adota!</small><strong>Conheça ${artigo(a)} ${esc(a.nome)}</strong></span>
        ${icon('arrow-right')}
      </button>`;
  }

  function botoesContato({ compacto = false } = {}) {
    const c = estado.config;
    const btns = [];
    if (c.whatsapp) {
      btns.push(`<a class="btn ${compacto ? 'btn--sm' : ''} btn--whats" target="_blank" rel="noopener" href="${esc(U.linkWhats(c.whatsapp, 'Olá! Vim pelo site da Associação Anjinhos de Rua.'))}">${icon('whatsapp')}WhatsApp</a>`);
    }
    if (c.instagram) {
      btns.push(`<a class="btn ${compacto ? 'btn--sm' : ''}" target="_blank" rel="noopener" href="${esc(U.linkInstagram(c.instagram))}">${icon('instagram')}Instagram</a>`);
    }
    if (c.email) {
      btns.push(`<a class="btn ${compacto ? 'btn--sm' : ''} btn--branco" href="mailto:${esc(c.email)}">${icon('mail')}E-mail</a>`);
    }
    return btns.join('');
  }

  function renderContatos() {
    const c = estado.config;
    $$('[data-contatos]').forEach((el) => { el.innerHTML = botoesContato(); });
    $$('[data-instagram]').forEach((el) => { el.href = U.linkInstagram(c.instagram); });
    $$('[data-instagram-user]').forEach((el) => { el.textContent = '@' + String(c.instagram).replace(/^@/, ''); });

    // "Combinar uma entrega" → WhatsApp (se houver) ou direct do Instagram
    $$('[data-contato-link]').forEach((el) => {
      if (c.whatsapp) el.href = U.linkWhats(c.whatsapp, 'Olá! Gostaria de doar ração/itens para a Associação Anjinhos de Rua.');
      else el.href = `https://ig.me/m/${String(c.instagram).replace(/^@/, '')}`;
      el.target = '_blank';
      el.rel = 'noopener';
    });

    const flut = $('#whats-flutuante');
    flut.hidden = !c.whatsapp;
    if (c.whatsapp) flut.href = U.linkWhats(c.whatsapp, 'Olá! Vim pelo site da Associação Anjinhos de Rua.');

    // Rodapé
    $('#rodape-cnpj').textContent = c.cnpj ? `CNPJ ${c.cnpj}` : '';
    const cidade = $('#rodape-cidade');
    cidade.hidden = !c.cidade;
    cidade.innerHTML = c.cidade ? `${icon('pin')} ${esc(c.cidade)}` : '';
    const contatos = [];
    if (c.instagram) contatos.push(`<a href="${esc(U.linkInstagram(c.instagram))}" target="_blank" rel="noopener">${icon('instagram')} @${esc(String(c.instagram).replace(/^@/, ''))}</a>`);
    if (c.whatsapp) contatos.push(`<a href="${esc(U.linkWhats(c.whatsapp))}" target="_blank" rel="noopener">${icon('whatsapp')} ${esc(U.formatTelefone(c.whatsapp))}</a>`);
    if (c.email) contatos.push(`<a href="mailto:${esc(c.email)}">${icon('mail')} ${esc(c.email)}</a>`);
    $('#rodape-contatos').innerHTML = contatos.join('');
  }

  function renderPix() {
    const c = estado.config;
    $('#pix-tipo').textContent = `Chave ${c.pixTipo || 'Pix'}`;
    $('#pix-chave').textContent = c.pixChave || 'Em breve';
    $('#pix-favorecido').textContent = c.pixFavorecido ? `Favorecido: ${c.pixFavorecido}` : '';
    $('#copiar-pix').hidden = !c.pixChave;
    // QR Code + Copia e Cola (precisa de chave e cidade configuradas no painel)
    const { payload, svg } = window.Pix ? Pix.daConfig(c) : {};
    estado.pixPayload = payload || '';
    $('#pix-qr').hidden = !svg;
    $('#pix-qr').innerHTML = svg || '';
    $('#copiar-copia-cola').hidden = !payload;
  }

  /* Render: grade de animais ---------------------------------------------------- */
  function filtrar() {
    const f = estado.filtros;
    const busca = f.busca.trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{Diacritic}/gu, '');
    return estado.animais
      .filter((a) => a.status !== 'adotado')
      .filter((a) => !f.especie || a.especie === f.especie)
      .filter((a) => !f.sexo || a.sexo === f.sexo)
      .filter((a) => !f.porte || a.porte === f.porte)
      .filter((a) => !f.faixa || U.faixaEtaria(a) === f.faixa)
      .filter((a) => !f.favoritos || estado.favoritos.has(a.id))
      .filter((a) => !busca || String(a.nome).toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{Diacritic}/gu, '').includes(busca))
      .sort((a, b) =>
        (b.destaque === true) - (a.destaque === true) ||
        (a.status === 'processo') - (b.status === 'processo') ||
        String(a.dataResgate || '9999').localeCompare(String(b.dataResgate || '9999')));
  }

  const cardAnimal = (a) => Componentes.cardAnimal(a, { favorito: estado.favoritos.has(a.id) });

  function renderAnimais() {
    const grade = $('#grade-animais');
    const lista = filtrar();
    const totalDisponiveis = estado.animais.filter((a) => a.status !== 'adotado').length;
    grade.setAttribute('aria-busy', 'false');
    grade.innerHTML = lista.map(cardAnimal).join('');
    $('#vazio').hidden = lista.length > 0;

    const temFiltro = Object.entries(estado.filtros).some(([, v]) => v);
    $('#limpar-filtros').hidden = !temFiltro;
    $('#contagem').innerHTML = temFiltro
      ? `<strong>${lista.length}</strong> de ${U.plural(totalDisponiveis, 'anjinho', 'anjinhos')}`
      : `<strong>${U.plural(lista.length, 'anjinho', 'anjinhos')}</strong> esperando por você`;
    $$('.filtros__select select').forEach((s) => s.classList.toggle('ativo', !!s.value));
  }

  /* Render: finais felizes ------------------------------------------------------ */
  function renderFelizes() {
    const caixa = $('#felizes');
    const adotados = estado.animais
      .filter((a) => a.status === 'adotado')
      .sort((a, b) => String(b.adotadoEm || '').localeCompare(String(a.adotadoEm || '')))
      .slice(0, 9);
    if (!adotados.length) {
      caixa.innerHTML = '<p class="felizes__vazio">Em breve, as histórias dos nossos anjinhos adotados aparecem aqui. 🧡</p>';
      return;
    }
    caixa.innerHTML = adotados.map((a) => `
      <button class="feliz" data-abrir="${esc(a.id)}">
        <div class="feliz__foto"><img src="${esc(capa(a))}" alt="" loading="lazy"><span class="selo selo--rosa">${icon('heart')} Adotad${artigo(a)}</span></div>
        <div class="feliz__texto">
          <h3>${esc(a.nome)}</h3>
          ${a.depoimento ? `<blockquote>“${esc(a.depoimento)}”</blockquote>` : `<blockquote>Encontrou sua família${a.adotadoEm ? ' em ' + esc(U.formatData(a.adotadoEm, { month: 'long', year: 'numeric' })) : ''}!</blockquote>`}
          ${a.depoimentoAutor ? `<cite>— ${esc(a.depoimentoAutor)}</cite>` : ''}
        </div>
      </button>`).join('');
  }

  /* Modal: ficha do animal --------------------------------------------------- */
  function abrirAnimal(id) {
    const a = estado.animais.find((x) => x.id === id);
    if (!a) return false;
    estado.animalAberto = a;
    estado.galeria = { fotos: a.fotos && a.fotos.length ? a.fotos : [capa(a)], indice: 0 };
    const adotado = a.status === 'adotado';
    const fav = estado.favoritos.has(a.id);

    const dados = [
      ['paw', 'Espécie', ROTULOS.especie[a.especie]],
      [iconeSexo(a), 'Sexo', ROTULOS.sexo[a.sexo]],
      ['cake', 'Idade', U.formatIdade(a)],
      ['ruler', 'Porte', ROTULOS.porte[a.porte]],
      ['weight', 'Peso', a.peso],
      ['palette', 'Cor', a.cor],
    ].filter(([, , v]) => v);

    const saude = [
      ['castrado', a.sexo === 'femea' ? 'Castrada' : 'Castrado'],
      ['vacinado', a.sexo === 'femea' ? 'Vacinada' : 'Vacinado'],
      ['vermifugado', a.sexo === 'femea' ? 'Vermifugada' : 'Vermifugado'],
      ['microchip', 'Microchip'],
    ];
    if (a.especie === 'gato') saude.push(['testado', 'Testado FIV/FeLV']);
    const selosSaude = saude.map(([k, rotulo]) => a[k]
      ? `<span class="selo selo--verde">${icon('check')} ${rotulo}</span>`
      : (k === 'microchip' || k === 'testado') ? '' : `<span class="selo selo--cinza">Não ${rotulo.toLowerCase()}</span>`).join('');

    const temperamento = (a.temperamento || []).map((t) => `<span class="selo">${esc(U.tagGenero(t, a.sexo))}</span>`).join('');
    const convive = (a.convive || []).map((k) => CONVIVE[k]).filter(Boolean);
    const video = U.videoEmbed(a.video);
    const espera = !adotado && a.status === 'disponivel' ? textoEspera(a) : '';

    const selosTopo = [
      adotado ? `<span class="selo selo--rosa">${icon('heart')} Final feliz</span>`
        : a.status === 'processo' ? `<span class="selo selo--ambar">${icon('clock')} Em processo de adoção</span>`
        : `<span class="selo selo--verde">${icon('check')} Disponível para adoção</span>`,
      a.destaque && !adotado ? `<span class="selo selo--escuro">${icon('star')} Destaque</span>` : '',
      U.faixaEtaria(a) ? `<span class="selo">${ROTULOS.faixa[U.faixaEtaria(a)]}</span>` : '',
    ].join('');

    const multiplas = estado.galeria.fotos.length > 1;
    $('#modal-animal-corpo').innerHTML = `
      <div class="ficha">
        <div class="ficha__galeria">
          <div class="ficha__principal ${capa(a).endsWith('.svg') ? '' : 'ficha__principal--contain'}">
            <img id="ficha-img" src="${esc(estado.galeria.fotos[0])}" alt="Foto de ${esc(a.nome)}">
            ${multiplas ? `
              <button class="ficha__seta ficha__seta--ant" data-galeria="-1" aria-label="Foto anterior">${icon('chevron-left')}</button>
              <button class="ficha__seta ficha__seta--prox" data-galeria="1" aria-label="Próxima foto">${icon('chevron-right')}</button>
              <span class="selo selo--branco ficha__contador" id="ficha-contador">1 / ${estado.galeria.fotos.length}</span>` : ''}
          </div>
          ${multiplas ? `<div class="ficha__miniaturas">${estado.galeria.fotos.map((f, i) => `<button class="${i === 0 ? 'ativa' : ''}" data-foto="${i}" aria-label="Ver foto ${i + 1}"><img src="${esc(f)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
        </div>
        <div class="ficha__info">
          <div class="ficha__selos">${selosTopo}</div>
          <h2 class="ficha__nome" id="ma-nome">${esc(a.nome)} <span class="card-animal__sexo card-animal__sexo--${esc(a.sexo)}">${icon(iconeSexo(a))}</span></h2>
          ${espera ? `<div class="ficha__espera">${icon('clock')} ${esc(espera)}${espera.startsWith('Esperando') ? ' por uma família' : ' — e já está pront' + artigo(a) + ' para um lar'}</div>` : ''}
          ${adotado && a.depoimento ? `<div class="ficha__secao"><h3>Depoimento da família</h3><p>“${esc(a.depoimento)}”${a.depoimentoAutor ? `<br><strong>— ${esc(a.depoimentoAutor)}</strong>` : ''}</p></div>` : ''}
          <div class="ficha__dados">${dados.map(([ic, k, v]) => `<div class="ficha__dado"><small>${icon(ic)} ${k}</small><strong>${esc(v)}</strong></div>`).join('')}</div>
          ${!adotado ? `<div class="ficha__secao"><h3>Saúde</h3><div class="ficha__saude">${selosSaude}</div></div>` : ''}
          ${temperamento || convive.length ? `<div class="ficha__secao"><h3>Personalidade</h3>
            <div class="ficha__tags">${temperamento}</div>
            ${convive.length ? `<p style="margin-top:.5rem"><strong>Se dá bem com:</strong> ${esc(convive.join(', ').toLowerCase())}</p>` : ''}</div>` : ''}
          ${a.historia ? `<div class="ficha__secao"><h3>${adotado ? 'A história' : 'Minha história'}</h3><p>${esc(a.historia)}</p></div>` : ''}
          ${a.necessidades && !adotado ? `<div class="ficha__aviso">${icon('alert')}<div><strong>Cuidados especiais:</strong> ${esc(a.necessidades)}</div></div>` : ''}
          ${video && video.tipo !== 'link' ? `<iframe class="ficha__video" src="${esc(video.src)}" title="Vídeo de ${esc(a.nome)}" loading="lazy" allowfullscreen></iframe>` : ''}
          ${video && video.tipo === 'link' ? `<a class="link-seta" href="${esc(video.src)}" target="_blank" rel="noopener">${icon('video')} Ver vídeo ${icon('external')}</a>` : ''}
          ${a.status === 'processo' ? `<div class="ficha__aviso">${icon('clock')}<div>${artigo(a) === 'a' ? 'Ela' : 'Ele'} já está em processo de adoção, mas você pode deixar seu interesse caso não dê certo.</div></div>` : ''}
          <div class="ficha__acoes">
            ${!adotado ? `<button class="btn btn--laranja btn--lg" data-form="adocao" data-animal="${esc(a.id)}">${icon('heart')} ${a.status === 'processo' ? 'Deixar meu interesse' : `Quero adotar ${artigo(a)} ${esc(a.nome)}`}</button>` : ''}
            <button class="btn-icone fav ${fav ? 'ativo' : ''}" style="position:static;box-shadow:none;background:var(--creme)" data-fav="${esc(a.id)}" aria-pressed="${fav}" aria-label="Favoritar">${icon('heart')}</button>
            <button class="btn-icone" style="background:var(--creme)" data-compartilhar="${esc(a.id)}" aria-label="Compartilhar">${icon('share')}</button>
            ${!adotado ? `<a class="btn btn--fantasma btn--sm" href="#doar" data-fechar-ir>${icon('gift')} Apadrinhar</a>` : ''}
          </div>
        </div>
      </div>`;

    U.abrirModal($('#modal-animal'));
    history.replaceState(null, '', `#anjinho-${a.id}`);
    return true;
  }

  function mudarFoto(indice) {
    const g = estado.galeria;
    g.indice = (indice + g.fotos.length) % g.fotos.length;
    const img = $('#ficha-img');
    img.src = g.fotos[g.indice];
    const cont = $('#ficha-contador');
    if (cont) cont.textContent = `${g.indice + 1} / ${g.fotos.length}`;
    $$('.ficha__miniaturas button').forEach((b, i) => b.classList.toggle('ativa', i === g.indice));
  }

  async function compartilhar(id) {
    const a = estado.animais.find((x) => x.id === id);
    if (!a) return;
    const url = `${location.origin}${location.pathname}#anjinho-${a.id}`;
    const texto = a.status === 'adotado'
      ? `${a.nome} encontrou uma família pela Associação Anjinhos de Rua! 🧡`
      : `Conheça ${artigo(a)} ${a.nome}, que está esperando um lar na Associação Anjinhos de Rua 🐾`;
    if (navigator.share && location.protocol.startsWith('http')) {
      try { await navigator.share({ title: a.nome, text: texto, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const ok = await U.copiarTexto(`${texto}\n${url}`);
    U.toast(ok ? 'Link copiado! Cole onde quiser compartilhar.' : 'Não foi possível copiar o link.', ok ? 'ok' : 'erro');
  }

  /* Modal: formulário de interesse --------------------------------------------- */
  const TEXTOS_FORM = {
    adocao: { sup: 'Formulário de interesse', titulo: 'Quero adotar', msg: 'Conte um pouco sobre você e sua rotina', botao: 'Enviar interesse' },
    lar_temporario: { sup: 'Lar temporário', titulo: 'Quero ser lar temporário', msg: 'Por quanto tempo e que tipo de animal você pode acolher?', botao: 'Quero acolher' },
    voluntario: { sup: 'Voluntariado', titulo: 'Quero ser voluntário', msg: 'Qual sua disponibilidade (dias e horários)?', botao: 'Quero ajudar' },
    clube: { sup: 'Contribuição mensal', titulo: 'Clube dos Anjinhos', msg: 'Alguma observação? (opcional)', botao: 'Quero fazer parte' },
  };

  function abrirFormulario(tipo, animalId) {
    const form = $('#form-interesse');
    const textos = TEXTOS_FORM[tipo] || TEXTOS_FORM.adocao;
    const animal = animalId ? estado.animais.find((a) => a.id === animalId) : null;

    form.reset();
    form.tipo.value = tipo;
    form.animalId.value = animal ? animal.id : '';
    $('#mf-sup').textContent = textos.sup;
    $('#mf-titulo').textContent = animal ? `Quero adotar ${artigo(animal)} ${animal.nome}` : textos.titulo;
    $('#f-msg-rotulo').textContent = textos.msg;
    $('#mf-botao').textContent = textos.botao;
    $('#mf-foto').innerHTML = animal ? `<img src="${esc(capa(animal))}" alt="">` : '';
    $('#mf-erro').hidden = true;

    $$('[data-tipos]', form).forEach((el) => {
      const ativo = el.dataset.tipos.split(' ').includes(tipo);
      el.hidden = !ativo;
      $$('input, select, textarea', el).forEach((i) => { i.disabled = !ativo; });
      if (el.matches('input, select, textarea')) el.disabled = !ativo;
    });

    form.hidden = false;
    $('#form-sucesso').hidden = true;
    const modalAnimal = $('#modal-animal');
    if (modalAnimal.open) U.fecharModal(modalAnimal);
    U.abrirModal($('#modal-form'));
    setTimeout(() => $('#f-nome').focus(), 50);
  }

  function validarFormulario(form) {
    const erros = [];
    const nome = form.nome.value.trim();
    const tel = form.telefone.value.replace(/\D/g, '');
    if (nome.length < 3) erros.push([form.nome, 'Informe seu nome completo.']);
    if (tel.length < 10) erros.push([form.telefone, 'Informe um WhatsApp válido com DDD.']);
    if (form.email.value && !/^\S+@\S+\.\S+$/.test(form.email.value)) erros.push([form.email, 'O e-mail parece incompleto.']);
    if (form.cidade.value.trim().length < 2) erros.push([form.cidade, 'Informe sua cidade ou bairro.']);
    if (!form.todosConcordam.disabled && !form.todosConcordam.checked) erros.push([form.todosConcordam, 'Confirme que todos na casa concordam com a adoção.']);
    return erros;
  }

  async function enviarFormulario(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const erroEl = $('#mf-erro');
    const erros = validarFormulario(form);
    if (erros.length) {
      erroEl.textContent = erros[0][1];
      erroEl.hidden = false;
      erros[0][0].focus();
      return;
    }
    erroEl.hidden = true;

    const fd = new FormData(form);
    const animal = estado.animais.find((a) => a.id === fd.get('animalId'));
    const pedido = {
      tipo: fd.get('tipo'),
      animalId: animal ? animal.id : '',
      animalNome: animal ? animal.nome : '',
      nome: String(fd.get('nome') || '').trim(),
      telefone: String(fd.get('telefone') || '').replace(/\D/g, ''),
      email: String(fd.get('email') || '').trim(),
      cidade: String(fd.get('cidade') || '').trim(),
      moradia: fd.get('moradia') || '',
      telado: fd.get('telado') || '',
      outrosAnimais: String(fd.get('outrosAnimais') || '').trim(),
      areas: fd.getAll('areas'),
      mensagem: String(fd.get('mensagem') || '').trim(),
      todosConcordam: fd.get('todosConcordam') === '1',
    };

    const botao = form.querySelector('[type="submit"]');
    botao.disabled = true;
    try {
      await DB.pedidos.salvar(pedido);
    } catch (err) {
      console.error(err);
      erroEl.textContent = 'Não foi possível enviar agora. Tente novamente ou fale conosco pelo Instagram.';
      erroEl.hidden = false;
      botao.disabled = false;
      return;
    }
    botao.disabled = false;
    mostrarSucesso(pedido);
  }

  function mostrarSucesso(p) {
    const c = estado.config;
    $('#form-interesse').hidden = true;
    $('#form-sucesso').hidden = false;
    const textos = {
      adocao: p.animalNome ? `Seu interesse em ${p.animalNome} foi registrado. Nossa equipe vai falar com você em breve pelo WhatsApp.` : 'Seu interesse foi registrado. Nossa equipe vai falar com você em breve pelo WhatsApp.',
      lar_temporario: 'Que lindo! Vamos entrar em contato para conversar sobre o lar temporário.',
      voluntario: 'Obrigado por querer somar! Em breve entraremos em contato.',
      clube: 'Bem-vindo(a) ao Clube dos Anjinhos! Vamos te enviar as informações para a contribuição mensal.',
    };
    $('#fs-texto').textContent = textos[p.tipo] || textos.adocao;

    const whats = $('#fs-whats');
    whats.hidden = !c.whatsapp;
    if (c.whatsapp) {
      const linhas = [
        `Olá! Acabei de preencher o formulário no site (${ROTULOS.tipoPedido[p.tipo]}).`,
        p.animalNome ? `Anjinho: ${p.animalNome}` : '',
        `Nome: ${p.nome}`,
        `Cidade: ${p.cidade}`,
      ].filter(Boolean);
      whats.href = U.linkWhats(c.whatsapp, linhas.join('\n'));
    }
  }

  /* Eventos ---------------------------------------------------------------------- */
  function ligarEventos() {
    // Menu mobile
    const btnMenu = $('#btn-menu');
    const menu = $('#menu');
    const fecharMenu = () => { menu.classList.remove('aberto'); btnMenu.setAttribute('aria-expanded', 'false'); };
    btnMenu.addEventListener('click', () => {
      const aberto = menu.classList.toggle('aberto');
      btnMenu.setAttribute('aria-expanded', String(aberto));
    });
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) fecharMenu(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharMenu(); });

    // Sombra do cabeçalho ao rolar
    const topo = $('#topo');
    const aoRolar = () => topo.classList.toggle('rolado', window.scrollY > 8);
    window.addEventListener('scroll', aoRolar, { passive: true });
    aoRolar();

    // Filtros
    const filtros = $('#filtros');
    filtros.addEventListener('change', (e) => {
      const el = e.target;
      if (el.name === 'favoritos') estado.filtros.favoritos = el.checked;
      else if (el.name in estado.filtros && el.name !== 'busca') estado.filtros[el.name] = el.value;
      renderAnimais();
    });
    filtros.querySelector('[name="busca"]').addEventListener('input', U.debounce((e) => {
      estado.filtros.busca = e.target.value;
      renderAnimais();
    }, 150));
    const limpar = () => {
      estado.filtros = { especie: '', sexo: '', porte: '', faixa: '', busca: '', favoritos: false };
      $$('input, select', filtros).forEach((el) => {
        if (el.type === 'radio') el.checked = el.value === '';
        else if (el.type === 'checkbox') el.checked = false;
        else el.value = '';
      });
      renderAnimais();
    };
    $('#limpar-filtros').addEventListener('click', limpar);
    $('[data-acao="limpar"]').addEventListener('click', limpar);

    // Cliques delegados (abrir ficha, favoritar, formulário, galeria, compartilhar)
    document.addEventListener('click', (e) => {
      const fav = e.target.closest('[data-fav]');
      if (fav) { e.preventDefault(); alternarFavorito(fav.dataset.fav, fav); return; }

      const abrir = e.target.closest('[data-abrir]');
      if (abrir) { abrirAnimal(abrir.dataset.abrir); return; }

      const form = e.target.closest('[data-form]');
      if (form) { abrirFormulario(form.dataset.form, form.dataset.animal); return; }

      const gal = e.target.closest('[data-galeria]');
      if (gal) { mudarFoto(estado.galeria.indice + Number(gal.dataset.galeria)); return; }

      const mini = e.target.closest('[data-foto]');
      if (mini) { mudarFoto(Number(mini.dataset.foto)); return; }

      const comp = e.target.closest('[data-compartilhar]');
      if (comp) { compartilhar(comp.dataset.compartilhar); return; }

      if (e.target.closest('[data-fechar-ir]')) U.fecharModal($('#modal-animal'));
    });

    // Modais
    const modalAnimal = $('#modal-animal');
    U.prepararModal(modalAnimal);
    modalAnimal.addEventListener('close', () => {
      estado.animalAberto = null;
      if (location.hash.startsWith('#anjinho-')) history.replaceState(null, '', location.pathname + location.search);
    });
    modalAnimal.addEventListener('keydown', (e) => {
      if (estado.galeria.fotos.length < 2) return;
      if (e.key === 'ArrowRight') mudarFoto(estado.galeria.indice + 1);
      if (e.key === 'ArrowLeft') mudarFoto(estado.galeria.indice - 1);
    });
    // Deslizar para trocar de foto (celular)
    let toqueX = null;
    modalAnimal.addEventListener('touchstart', (e) => { if (e.target.closest('.ficha__principal')) toqueX = e.touches[0].clientX; }, { passive: true });
    modalAnimal.addEventListener('touchend', (e) => {
      if (toqueX == null) return;
      const dx = e.changedTouches[0].clientX - toqueX;
      if (Math.abs(dx) > 40) mudarFoto(estado.galeria.indice + (dx < 0 ? 1 : -1));
      toqueX = null;
    });

    U.prepararModal($('#modal-form'));
    $('#form-interesse').addEventListener('submit', enviarFormulario);
    $('#form-interesse').addEventListener('input', () => { $('#mf-erro').hidden = true; });
    U.mascararTelefone($('#f-tel'));

    // Pix
    $('#copiar-copia-cola').addEventListener('click', async () => {
      const ok = await U.copiarTexto(estado.pixPayload);
      U.toast(ok ? 'Código copiado! Cole no app do seu banco em “Pix Copia e Cola” 🧡' : 'Não foi possível copiar.', ok ? 'ok' : 'erro');
    });
    $('#copiar-pix').addEventListener('click', async () => {
      const ok = await U.copiarTexto(estado.config.pixChave);
      U.toast(ok ? 'Chave Pix copiada! Obrigado por ajudar 🧡' : 'Não foi possível copiar.', ok ? 'ok' : 'erro');
    });

    // Link direto para um animal (#anjinho-id)
    window.addEventListener('hashchange', abrirPorHash);

    $('#ano').textContent = new Date().getFullYear();
  }

  function abrirPorHash() {
    const m = location.hash.match(/^#anjinho-(.+)$/);
    if (m) abrirAnimal(decodeURIComponent(m[1]));
  }

  /* Destaca o link do menu da seção visível */
  function observarSecoes() {
    const links = new Map($$('.menu a[href^="#"]').map((a) => [a.getAttribute('href').slice(1), a]));
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.classList.remove('ativo'));
        const link = links.get(en.target.id);
        if (link && !link.classList.contains('btn')) link.classList.add('ativo');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['adote', 'sobre', 'ajudar', 'lar-temporario', 'finais-felizes', 'duvidas'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
  }

  /* Animação suave de entrada ao rolar */
  function revelarAoRolar() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const alvos = $$('.secao__cabeca, .passo, .ajuda-card, .sobre__texto, .manifesto__grade > *, .lar__texto, .faq');
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('visivel'); obs.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    alvos.forEach((el, i) => {
      el.classList.add('revelar');
      el.style.transitionDelay = `${(i % 3) * 70}ms`;
      obs.observe(el);
    });
  }

  /* Inicialização -------------------------------------------------------------------- */
  async function carregar() {
    const [config, animais] = await Promise.all([DB.config.obter(), DB.animais.listar()]);
    estado.config = config;
    estado.animais = animais;
    renderNumeros();
    renderDestaqueHero();
    renderContatos();
    renderPix();
    renderAnimais();
    renderFelizes();
  }

  async function iniciar() {
    try {
      await DB.pronto();
      ligarEventos();
      await carregar();
      abrirPorHash();
      observarSecoes();
      revelarAoRolar();
      // Atualiza sozinho quando o painel (em outra aba) salvar algo
      DB.aoMudar(U.debounce(async () => {
        await carregar();
        if (estado.animalAberto && $('#modal-animal').open) abrirAnimal(estado.animalAberto.id);
      }, 200));
    } catch (err) {
      console.error(err);
      $('#grade-animais').innerHTML = '<p>Não foi possível carregar os anjinhos. Recarregue a página.</p>';
    }
  }

  iniciar();
})();
