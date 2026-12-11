/* ==========================================================================
   Painel de administração — Anjinhos de Rua
   ========================================================================== */

body.admin { background: #F6EFE7; }

/* Login -------------------------------------------------------------------- */
.login {
  min-height: 100vh; min-height: 100dvh;
  display: grid; place-items: center; padding: 2rem 1rem;
  background:
    radial-gradient(700px 400px at 10% 0%, rgba(255,201,74,.55), transparent 60%),
    radial-gradient(700px 500px at 100% 100%, rgba(194,87,10,.45), transparent 60%),
    var(--laranja);
}
.login__caixa {
  width: min(100%, 420px);
  background: var(--branco); border-radius: var(--raio-lg);
  padding: 2.4rem 2rem 1.8rem; text-align: center;
  box-shadow: var(--sombra-lg);
  display: grid; gap: .9rem; justify-items: center;
}
.login__caixa.tremer { animation: tremer .4s; }
@keyframes tremer { 20%, 60% { transform: translateX(-8px); } 40%, 80% { transform: translateX(8px); } }
.login__logo { width: 112px; height: 112px; border-radius: 50%; box-shadow: var(--sombra); margin-top: -.4rem; }
.login h1 { font-size: 2rem; }
.login__caixa > p { color: var(--tinta-2); }
.login__form { width: 100%; display: grid; gap: .9rem; text-align: left; margin-top: .4rem; }
.login__erro { color: var(--vermelho); background: var(--vermelho-100); padding: .6rem .9rem; border-radius: 10px; font-weight: 700; font-size: .92rem; }
.login__dica { font-size: .88rem; color: var(--tinta-3); background: var(--creme); border-radius: 12px; padding: .6rem .9rem; }
.login__dica code { background: var(--laranja-100); color: var(--laranja-700); padding: .1rem .4rem; border-radius: 6px; font-weight: 800; }
.login__voltar { display: inline-flex; align-items: center; gap: .4rem; font-weight: 800; color: var(--tinta-2); text-decoration: none; margin-top: .3rem; }
.login__voltar:hover { color: var(--laranja-700); }

/* Estrutura ---------------------------------------------------------------- */
.painel { display: grid; grid-template-columns: 264px minmax(0, 1fr); min-height: 100vh; }
.lateral {
  position: sticky; top: 0; height: 100vh;
  background: var(--tinta); color: #fff;
  display: flex; flex-direction: column; gap: 1.6rem;
  padding: 1.6rem 1rem 1.2rem;
}
.lateral__marca { display: flex; align-items: center; gap: .75rem; padding: 0 .6rem; text-decoration: none; }
.lateral__marca span { font-family: var(--font-display); font-weight: 800; font-size: 1.15rem; line-height: 1.1; }
.lateral__marca small { display: block; font-family: var(--font-body); font-weight: 700; font-size: .75rem; color: var(--laranja); letter-spacing: .02em; }
.lateral__nav { display: flex; flex-direction: column; gap: .3rem; }
.lateral__nav a {
  position: relative;
  display: flex; align-items: center; gap: .8rem;
  padding: .8rem 1rem; border-radius: 14px;
  color: #CFC4BB; font-weight: 800; text-decoration: none;
  transition: background-color .15s, color .15s;
}
.lateral__nav a:hover { background: rgba(255,255,255,.07); color: #fff; }
.lateral__nav a.ativo { background: var(--laranja); color: var(--tinta); }
.lateral__nav .icon { width: 22px; height: 22px; }
.contador { margin-left: auto; min-width: 22px; height: 22px; padding: 0 .4rem; border-radius: 99px; background: var(--rosa); color: #fff; font-size: .75rem; display: grid; place-items: center; }
.lateral__nav a.ativo .contador { background: var(--tinta); color: var(--laranja); }
.lateral__rodape { margin-top: auto; display: grid; gap: .2rem; border-top: 1px solid rgba(255,255,255,.1); padding-top: 1rem; }
.lateral__rodape a, .lateral__rodape button {
  display: flex; align-items: center; gap: .7rem; padding: .65rem 1rem; border-radius: 12px;
  color: #CFC4BB; font-weight: 700; text-decoration: none; text-align: left; width: 100%;
}
.lateral__rodape a:hover, .lateral__rodape button:hover { background: rgba(255,255,255,.07); color: #fff; }

.barra-mobile { display: none; }
.conteudo { padding: 2.2rem clamp(1rem, 3vw, 2.8rem) 4rem; width: 100%; max-width: 1320px; outline: none; }
.view { animation: entrar .3s var(--ease); }
@keyframes entrar { from { opacity: 0; transform: translateY(8px); } }

@media (max-width: 900px) {
  .painel { grid-template-columns: 1fr; }
  .lateral {
    position: fixed; z-index: 60; inset: auto 0 0 0; height: auto;
    flex-direction: row; padding: .35rem .5rem calc(.35rem + env(safe-area-inset-bottom));
    border-top: 1px solid rgba(255,255,255,.08);
  }
  .lateral__marca, .lateral__rodape { display: none; }
  .lateral__nav { flex-direction: row; width: 100%; display: grid; grid-template-columns: repeat(4, 1fr); gap: .2rem; }
  .lateral__nav a { flex-direction: column; gap: .2rem; font-size: .72rem; padding: .5rem .2rem; border-radius: 12px; }
  .contador { position: absolute; top: 3px; left: calc(50% + 6px); margin: 0; min-width: 18px; height: 18px; font-size: .65rem; }
  .barra-mobile {
    display: flex; align-items: center; justify-content: space-between;
    position: sticky; top: 0; z-index: 50;
    background: var(--tinta); color: #fff; padding: .6rem 1rem;
  }
  .barra-mobile__marca { display: flex; align-items: center; gap: .6rem; text-decoration: none; font-family: var(--font-display); font-weight: 800; font-size: 1.1rem; }
  .barra-mobile__acoes { display: flex; gap: .4rem; }
  .barra-mobile .btn-icone { background: rgba(255,255,255,.1); color: #fff; }
  .conteudo { padding: 1.4rem 1rem 7rem; }
}

/* Cabeçalho das telas ------------------------------------------------------- */
.cabeca-view { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem; margin-bottom: 1.6rem; }
.cabeca-view h1 { font-size: clamp(1.8rem, 3.5vw, 2.5rem); }
.cabeca-view__sup { display: flex; align-items: center; gap: .4rem; color: var(--laranja-700); font-weight: 800; }
.cabeca-view__sup .icon { width: 1em; height: 1em; }
.cabeca-view__sub { color: var(--tinta-3); font-weight: 600; margin-top: .2rem; }
.voltar { display: inline-flex; align-items: center; gap: .35rem; font-weight: 800; color: var(--tinta-3); text-decoration: none; margin-bottom: .3rem; }
.voltar:hover { color: var(--laranja-700); }

/* Cartões genéricos --------------------------------------------------------- */
.painel-card { background: var(--branco); border-radius: var(--raio-lg); padding: 1.4rem 1.5rem; border: 1px solid var(--linha); box-shadow: var(--sombra-sm); display: grid; gap: 1.1rem; align-content: start; }
.painel-card__cabeca { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .3rem 1rem; }
.painel-card__cabeca h2 { font-size: 1.25rem; display: flex; align-items: center; gap: .5rem; }
.painel-card__cabeca h2 .icon { color: var(--laranja-600); }
.painel-card__cabeca .ajuda { flex-basis: 100%; }
.grade-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.2rem; margin-bottom: 1.2rem; }
@media (max-width: 1000px) { .grade-2 { grid-template-columns: 1fr; } }

/* Banner de exemplos -------------------------------------------------------- */
.banner {
  display: flex; flex-wrap: wrap; align-items: center; gap: 1rem 1.2rem;
  background: var(--amarelo-100); border: 1.5px solid #F5D78A; border-radius: var(--raio-lg);
  padding: 1.1rem 1.3rem; margin-bottom: 1.4rem;
}
.banner__icone { width: 46px; height: 46px; border-radius: 14px; background: var(--amarelo); display: grid; place-items: center; flex: none; }
.banner__texto { flex: 1 1 320px; }
.banner__texto p { color: #6b5320; font-size: .94rem; }
.banner__acoes { display: flex; flex-wrap: wrap; gap: .5rem; }

/* KPIs --------------------------------------------------------------------- */
.kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.2rem; }
.kpi {
  position: relative; overflow: hidden;
  display: grid; gap: .1rem; padding: 1.2rem 1.3rem;
  border-radius: var(--raio-lg); text-decoration: none;
  background: var(--branco); border: 1px solid var(--linha);
  transition: transform .2s var(--ease), box-shadow .2s var(--ease);
}
.kpi:hover { transform: translateY(-3px); box-shadow: var(--sombra); }
.kpi strong { font-family: var(--font-display); font-size: 2.6rem; line-height: 1; margin-top: .6rem; }
.kpi > span:last-child { font-weight: 700; color: var(--tinta-2); font-size: .92rem; }
.kpi__icone { width: 44px; height: 44px; border-radius: 14px; display: grid; place-items: center; }
.kpi--laranja .kpi__icone { background: var(--laranja); color: var(--tinta); }
.kpi--amarelo .kpi__icone { background: var(--amarelo); color: var(--tinta); }
.kpi--rosa .kpi__icone { background: var(--rosa); color: #fff; }
.kpi--escuro { background: var(--tinta); border-color: var(--tinta); }
.kpi--escuro strong { color: #fff; }
.kpi--escuro > span:last-child { color: #CFC4BB; }
.kpi--escuro .kpi__icone { background: var(--laranja); color: var(--tinta); }
@media (max-width: 1100px) { .kpis { grid-template-columns: repeat(2, 1fr); } }

/* Mini listas (início) ------------------------------------------------------ */
.mini-lista { list-style: none; padding: 0; display: grid; gap: .25rem; }
.mini-lista a { display: flex; align-items: center; gap: .8rem; padding: .6rem .6rem; border-radius: 14px; text-decoration: none; transition: background-color .15s; }
.mini-lista a:hover { background: var(--creme); }
.mini-lista__foto { width: 46px; height: 46px; border-radius: 12px; object-fit: cover; flex: none; background: var(--laranja-50); }
.mini-lista__icone { width: 46px; height: 46px; border-radius: 12px; display: grid; place-items: center; flex: none; }
.mini-lista__texto { flex: 1; min-width: 0; display: grid; }
.mini-lista__texto strong { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mini-lista__texto small { color: var(--tinta-3); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.vazio-mini { color: var(--tinta-3); background: var(--creme); border-radius: 14px; padding: 1.2rem; text-align: center; }
.dica-mini { display: flex; align-items: center; gap: .5rem; font-size: .88rem; color: var(--tinta-2); background: var(--laranja-50); border-radius: 12px; padding: .6rem .8rem; }
.dica-mini .icon { color: var(--laranja-600); flex: none; }

/* Cores por tipo de pedido */
.tipo--adocao { background: var(--rosa-100); color: #C2364A; }
.tipo--lar_temporario { background: var(--amarelo-100); color: var(--ambar); }
.tipo--voluntario { background: #E2F0FF; color: #2F6FB3; }
.tipo--clube { background: #EEE8FF; color: #5B3FD6; }
.tipo--contato { background: #F1ECE7; color: var(--tinta-2); }

.dicas__lista { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: .8rem; }
.dicas__lista li { background: var(--creme); border-radius: 16px; padding: 1rem; color: var(--tinta-2); font-size: .93rem; }
.dicas__lista strong { display: block; color: var(--tinta); font-family: var(--font-display); font-size: 1.05rem; margin-bottom: .2rem; }
@media (max-width: 1100px) { .dicas__lista { grid-template-columns: 1fr 1fr; } }
@media (max-width: 520px) { .dicas__lista { grid-template-columns: 1fr; } }

.rodape-armazenamento { margin-top: 1.4rem; display: flex; align-items: center; justify-content: center; gap: .5rem; color: var(--tinta-3); font-size: .88rem; text-align: center; flex-wrap: wrap; }
.rodape-armazenamento a { color: var(--laranja-700); font-weight: 800; }
.rodape-armazenamento .icon { width: 1em; height: 1em; }

/* Barra de ferramentas / abas ------------------------------------------------ */
.barra-ferramentas { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .8rem; margin-bottom: 1.2rem; }
.barra-ferramentas__dir { display: flex; flex-wrap: wrap; gap: .6rem; }
.abas { display: flex; gap: .3rem; background: var(--branco); padding: .3rem; border-radius: var(--raio-pill); border: 1px solid var(--linha); overflow-x: auto; scrollbar-width: none; max-width: 100%; }
.aba { display: inline-flex; align-items: center; gap: .45rem; padding: .55rem 1rem; border-radius: var(--raio-pill); font-weight: 800; color: var(--tinta-2); white-space: nowrap; transition: background-color .15s, color .15s; }
.aba span { background: var(--creme); border-radius: 99px; padding: 0 .45rem; font-size: .78rem; min-width: 22px; text-align: center; }
.aba:hover { background: var(--creme); }
.aba.ativa { background: var(--tinta); color: #fff; }
.aba.ativa span { background: var(--laranja); color: var(--tinta); }
.busca-painel { position: relative; display: flex; align-items: center; }
.busca-painel .icon { position: absolute; left: .85rem; color: var(--tinta-3); pointer-events: none; }
.busca-painel input, .select-painel {
  height: 44px; border-radius: var(--raio-pill); border: 2px solid var(--linha); background: var(--branco); font-weight: 700;
}
.busca-painel input { width: 230px; padding: 0 1rem 0 2.5rem; }
.select-painel { appearance: none; padding: 0 2.2rem 0 1rem; cursor: pointer; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%237A6E66' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right .75rem center; background-size: 16px; }
.busca-painel input:focus, .select-painel:focus { outline: none; border-color: var(--laranja); }
@media (max-width: 640px) {
  .barra-ferramentas__dir { width: 100%; }
  .busca-painel { flex: 1; }
  .busca-painel input { width: 100%; }
}

/* Lista de anjinhos --------------------------------------------------------- */
.lista-animais { display: grid; gap: .7rem; }
.linha-animal {
  display: grid; grid-template-columns: 72px minmax(0, 1fr) auto auto; align-items: center; gap: 1rem;
  background: var(--branco); border: 1px solid var(--linha); border-radius: var(--raio);
  padding: .7rem 1rem .7rem .7rem;
  transition: box-shadow .2s;
}
.linha-animal:hover { box-shadow: var(--sombra); }
.linha-animal--adotado { background: #FFFCF8; }
.linha-animal__foto img { width: 72px; height: 72px; border-radius: 14px; object-fit: cover; background: var(--laranja-50); }
.linha-animal__info { min-width: 0; }
.linha-animal__info h3 { font-size: 1.25rem; display: flex; align-items: center; gap: .45rem; flex-wrap: wrap; }
.linha-animal__info h3 a { text-decoration: none; }
.linha-animal__info h3 a:hover { color: var(--laranja-700); }
.linha-animal__info p { color: var(--tinta-2); font-weight: 600; font-size: .92rem; }
.linha-animal__sub { display: flex; align-items: center; gap: .3rem; color: var(--tinta-3) !important; font-size: .82rem !important; }
.linha-animal__sub .icon { width: 1em; height: 1em; }
.estrela { color: var(--amarelo); display: inline-grid; }
.estrela .icon { fill: currentColor; width: 18px; height: 18px; stroke: #D9A21B; }
.linha-animal__acoes { display: flex; gap: .3rem; }
.linha-animal__acoes .btn-icone { background: var(--creme); }
.linha-animal__acoes .btn-icone:hover { background: var(--laranja-100); }
.btn-icone--ativo { color: #C98A00 !important; background: var(--amarelo-100) !important; }
.btn-icone--ativo .icon { fill: var(--amarelo); }
.btn-icone--perigo:hover { background: var(--vermelho-100) !important; color: var(--vermelho); }

.status-select {
  appearance: none; height: 40px; padding: 0 2.1rem 0 .9rem; border-radius: var(--raio-pill);
  border: 2px solid transparent; font-weight: 800; font-size: .88rem; cursor: pointer;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%234A403A' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat; background-position: right .7rem center; background-size: 14px;
}
.status-select:focus { outline: none; border-color: var(--laranja); }
.status-select--disponivel { background-color: var(--verde-100); color: var(--verde); }
.status-select--processo { background-color: var(--ambar-100); color: var(--ambar); }
.status-select--adotado { background-color: var(--rosa-100); color: #C2364A; }
.status-pedido--novo { background-color: var(--rosa-100); color: #C2364A; }
.status-pedido--analise { background-color: var(--ambar-100); color: var(--ambar); }
.status-pedido--aprovado { background-color: var(--verde-100); color: var(--verde); }
.status-pedido--recusado { background-color: #F1ECE7; color: var(--tinta-3); }
.status-pedido--concluido { background-color: #E2F0FF; color: #2F6FB3; }

@media (max-width: 760px) {
  .linha-animal { grid-template-columns: 64px minmax(0, 1fr); gap: .5rem .9rem; padding: .7rem; }
  .linha-animal__foto { grid-row: span 2; align-self: start; }
  .linha-animal__foto img { width: 64px; height: 64px; }
  .linha-animal__status, .linha-animal__acoes { grid-column: 2; }
  .linha-animal__status { justify-self: start; }
  .linha-animal__acoes { justify-self: start; }
}

.vazio-painel { text-align: center; padding: 3rem 1rem; display: grid; justify-items: center; gap: .6rem; background: var(--branco); border-radius: var(--raio-lg); border: 2px dashed var(--linha); }
.vazio-painel > .icon { width: 48px; height: 48px; color: var(--laranja-600); }
.vazio-painel img { opacity: .3; }
.vazio-painel h2 { font-size: 1.5rem; }
.vazio-painel p { color: var(--tinta-3); max-width: 30em; margin-bottom: .4rem; }

/* Formulário do anjinho ------------------------------------------------------ */
.form-animal { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 1.4rem; align-items: start; }
.form-animal__principal { display: grid; gap: 1.2rem; }
.form-animal__lateral { position: sticky; top: 1.4rem; }
.previa-caixa { display: grid; gap: .8rem; }
.previa-titulo { display: flex; align-items: center; gap: .4rem; font-weight: 800; color: var(--tinta-3); font-size: .85rem; text-transform: uppercase; letter-spacing: .06em; }
.previa .card-animal { pointer-events: none; }
.previa .card-animal:hover { transform: none; }
.form-animal__botoes { display: grid; gap: .5rem; background: var(--branco); border: 1px solid var(--linha); border-radius: var(--raio-lg); padding: 1rem; }
.campo-duplo { display: grid; grid-template-columns: 1fr 110px; gap: .5rem; }
.toggles { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: .9rem 1.2rem; }
.toggle--destaque { align-items: flex-start; background: var(--creme); padding: .9rem 1rem; border-radius: 14px; }
.toggle--destaque small { display: block; font-weight: 600; color: var(--tinta-3); font-size: .85rem; }
.tag-nova { display: flex; gap: .5rem; margin-top: .3rem; max-width: 460px; }
.tag-nova input { flex: 1; min-width: 0; padding: .55rem .9rem; border: 2px solid var(--linha); border-radius: var(--raio-pill); background: var(--branco); }
.tag-nova input:focus { outline: none; border-color: var(--laranja); }
.contador-chars { float: right; font-weight: 700; color: var(--tinta-3); font-size: .8rem; }
.opcoes--status .opcao:nth-child(1) input:checked + span { background: var(--verde); border-color: var(--verde); color: #fff; }
.opcoes--status .opcao:nth-child(2) input:checked + span { background: var(--amarelo); border-color: var(--amarelo); }
.opcoes--status .opcao:nth-child(3) input:checked + span { background: var(--rosa); border-color: var(--rosa); color: #fff; }
.adocao-campos { background: var(--rosa-100); border-radius: var(--raio); padding: 1rem 1.1rem 1.2rem; display: grid; gap: .9rem; }
.adocao-campos__titulo { display: flex; align-items: center; gap: .5rem; font-weight: 800; color: #C2364A; font-size: .92rem; }
@media (max-width: 1100px) {
  .form-animal { grid-template-columns: 1fr; }
  .form-animal__lateral { position: static; order: 2; }
  .previa { max-width: 320px; }
}

/* Fotos */
.fotos { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: .8rem; }
.foto-item { position: relative; aspect-ratio: 1; border-radius: 16px; overflow: hidden; background: var(--laranja-50); cursor: grab; border: 3px solid transparent; transition: border-color .15s, opacity .15s, transform .15s; }
.foto-item:first-child { border-color: var(--laranja); }
.foto-item img { width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
.foto-item.arrastando { opacity: .4; }
.foto-item.alvo { border-color: var(--tinta); transform: scale(1.03); }
.foto-item__capa { position: absolute; left: .4rem; top: .4rem; }
.foto-item__acoes { position: absolute; left: 0; right: 0; bottom: 0; display: flex; justify-content: center; gap: .25rem; padding: .4rem; background: linear-gradient(transparent, rgba(30,25,21,.7)); opacity: 0; transition: opacity .15s; }
.foto-item:hover .foto-item__acoes, .foto-item:focus-within .foto-item__acoes { opacity: 1; }
.foto-item__acoes button { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: rgba(255,255,255,.95); color: var(--tinta); }
.foto-item__acoes button:hover { background: var(--laranja); }
.foto-item__acoes button.perigo:hover { background: var(--vermelho); color: #fff; }
.foto-item__acoes .icon { width: 16px; height: 16px; }
@media (hover: none) { .foto-item__acoes { opacity: 1; } }
.foto-enviar {
  aspect-ratio: 1; border-radius: 16px; border: 2.5px dashed var(--laranja-200); background: var(--laranja-50);
  display: grid; place-items: center; align-content: center; gap: .3rem; padding: .6rem; text-align: center;
  cursor: pointer; color: var(--laranja-700); transition: background-color .15s, border-color .15s;
}
.foto-enviar:hover, .soltando .foto-enviar { background: var(--laranja-100); border-color: var(--laranja); }
.foto-enviar .icon { width: 28px; height: 28px; }
.foto-enviar strong { font-size: .92rem; }
.foto-enviar small { font-size: .75rem; color: var(--tinta-3); font-weight: 700; }
.foto-enviar:focus-within { outline: 3px solid var(--laranja); outline-offset: 2px; }
.foto-enviar.processando { cursor: progress; }
.soltando { outline: 3px dashed var(--laranja); outline-offset: -6px; }
.fotos__limite { grid-column: 1 / -1; color: var(--tinta-3); font-weight: 700; font-size: .9rem; }
.girando { width: 28px; height: 28px; border-radius: 50%; border: 3px solid var(--laranja-200); border-top-color: var(--laranja); animation: girar .8s linear infinite; }
@keyframes girar { to { transform: rotate(360deg); } }

/* Pedidos ------------------------------------------------------------------- */
.lista-pedidos { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(min(100%, 440px), 1fr)); align-items: start; }
.pedido { background: var(--branco); border: 1px solid var(--linha); border-radius: var(--raio-lg); overflow: hidden; display: grid; box-shadow: var(--sombra-sm); }
.pedido--novo { border-color: #F7B5BF; box-shadow: 0 0 0 3px var(--rosa-100); }
.pedido--foco { animation: foco 1.6s var(--ease) 2; }
@keyframes foco { 50% { box-shadow: 0 0 0 6px var(--laranja-200); } }
.pedido--recusado, .pedido--concluido { opacity: .85; }
.pedido__topo { display: flex; align-items: center; gap: .5rem; padding: .9rem 1.2rem 0; }
.pedido__tempo { margin-left: auto; font-size: .82rem; font-weight: 700; color: var(--tinta-3); }
.pedido__corpo { padding: .8rem 1.2rem 1rem; display: grid; gap: .9rem; }
.pedido__pessoa h3 { font-size: 1.4rem; margin-bottom: .45rem; }
.pedido__contatos { display: flex; flex-wrap: wrap; gap: .4rem; }
.pedido__contatos .btn--branco { border: 1.5px solid var(--linha); }
.pedido__animal { display: flex; align-items: center; gap: .8rem; padding: .6rem; border-radius: 14px; background: var(--creme); text-decoration: none; }
.pedido__animal:hover { background: var(--laranja-50); }
.pedido__animal img { width: 48px; height: 48px; border-radius: 12px; object-fit: cover; }
.pedido__animal span { display: grid; justify-items: start; }
.pedido__animal small { color: var(--tinta-3); font-weight: 700; font-size: .78rem; }
.pedido__animal em { font-style: normal; margin-top: .15rem; }
.pedido__dados { display: grid; grid-template-columns: 1fr 1fr; gap: .5rem 1rem; }
.pedido__dados dt { font-size: .74rem; font-weight: 800; color: var(--tinta-3); text-transform: uppercase; letter-spacing: .04em; }
.pedido__dados dd { margin: 0; font-weight: 700; }
.pedido__msg { background: var(--creme); border-left: 4px solid var(--laranja); border-radius: 0 12px 12px 0; padding: .7rem .9rem; color: var(--tinta-2); font-style: italic; white-space: pre-line; }
.pedido__notas textarea { min-height: 64px; }
.pedido__notas label { font-size: .82rem; }
.pedido__rodape { display: flex; align-items: center; justify-content: space-between; gap: .6rem; padding: .8rem 1.2rem; background: #FCF8F4; border-top: 1px solid var(--linha); }
.pedido__status { display: flex; align-items: center; gap: .6rem; font-weight: 800; font-size: .88rem; color: var(--tinta-2); }
@media (max-width: 480px) { .pedido__dados { grid-template-columns: 1fr; } }

/* Ajustes ------------------------------------------------------------------- */
.config-grade { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 460px), 1fr)); gap: 1.2rem; margin-bottom: 1.2rem; align-items: start; }
.config-salvar { grid-column: 1 / -1; display: flex; justify-content: flex-end; }
.grade-campos--3 { grid-template-columns: repeat(3, 1fr); }
@media (max-width: 520px) { .grade-campos--3 { grid-template-columns: 1fr; } }
.campo--botao { align-content: end; }
.aviso-seguranca { display: flex; gap: .6rem; align-items: flex-start; background: var(--amarelo-100); color: #6b5320; border-radius: 12px; padding: .7rem .9rem; font-size: .88rem; font-weight: 600; }
.aviso-seguranca .icon { flex: none; margin-top: 2px; }
.info-armazenamento { background: var(--creme); border-radius: 12px; padding: .8rem 1rem; font-weight: 600; color: var(--tinta-2); font-size: .92rem; }
.botoes-linha { display: flex; flex-wrap: wrap; gap: .6rem; }
.painel-card hr { border: 0; border-top: 1px solid var(--linha); }

.pix-previa { display: flex; gap: 1rem; align-items: center; background: var(--amarelo-100); color: #6b5320; border-radius: 14px; padding: .9rem 1rem; font-size: .9rem; }
.pix-previa > .icon { flex: none; width: 24px; height: 24px; }
.pix-previa strong { display: flex; align-items: center; gap: .4rem; color: var(--tinta); }
.pix-previa--ok { background: var(--verde-100); color: #1d5e40; }
.pix-previa--ok strong .icon { color: var(--verde); }
.pix-previa__qr { width: 110px; flex: none; border-radius: 10px; overflow: hidden; background: #fff; }
.pix-previa__qr svg { width: 100%; height: auto; }

/* Confirmação --------------------------------------------------------------- */
.modal--confirmar { width: min(100% - 1.5rem, 440px); }
.confirmar { padding: 2rem 1.8rem 1.6rem; text-align: center; display: grid; justify-items: center; gap: .7rem; }
.confirmar__icone { width: 64px; height: 64px; border-radius: 50%; display: grid; place-items: center; background: var(--laranja-100); color: var(--laranja-700); }
.confirmar__icone--perigo { background: var(--vermelho-100); color: var(--vermelho); }
.confirmar__icone .icon { width: 30px; height: 30px; }
.confirmar h2 { font-size: 1.5rem; }
.confirmar p { color: var(--tinta-2); }
.confirmar__acoes { display: flex; flex-wrap: wrap; justify-content: center; gap: .6rem; margin-top: .8rem; width: 100%; }
.confirmar__acoes .btn { flex: 1 1 140px; }
.btn--perigo-forte { --btn-bg: var(--vermelho); --btn-fg: #fff; }
@media (max-width: 640px) {
  .modal--confirmar { width: 100%; }
}
