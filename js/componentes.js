/* Componentes de interface compartilhados entre o site e o painel
   (o painel usa o mesmo card para a pré-visualização). */
(function () {
  const { esc, ROTULOS } = U;

  const capa = (a) => (a.fotos && a.fotos[0]) || 'assets/img/logo-circulo.svg';
  const iconeSexo = (a) => (a.sexo === 'femea' ? 'female' : 'male');
  const artigo = (a) => (a.sexo === 'femea' ? 'a' : 'o');

  function textoEspera(a) {
    const dias = U.diasDesde(a.dataResgate);
    if (dias == null) return '';
    if (dias < 1) return 'Chegou hoje';
    if (dias < 60) return `Esperando há ${U.plural(dias, 'dia', 'dias')}`;
    const meses = Math.floor(dias / 30);
    if (meses < 24) return `Esperando há ${U.plural(meses, 'mês', 'meses')}`;
    return `Esperando há ${U.plural(Math.floor(meses / 12), 'ano', 'anos')}`;
  }

  function selosCard(a) {
    const selos = [];
    if (a.destaque && a.status === 'disponivel') selos.push(`<span class="selo selo--escuro">${icon('star')} Destaque</span>`);
    if (a.status === 'processo') selos.push(`<span class="selo selo--ambar">${icon('clock')} Em adoção</span>`);
    if (a.status === 'adotado') selos.push(`<span class="selo selo--rosa">${icon('heart')} Adotad${artigo(a)}</span>`);
    const faixa = U.faixaEtaria(a);
    if (faixa === 'filhote' || faixa === 'idoso') selos.push(`<span class="selo selo--branco">${ROTULOS.faixa[faixa]}</span>`);
    return selos.join('');
  }

  /** Card do animal usado na vitrine do site. */
  function cardAnimal(a, { favorito = false, previa = false } = {}) {
    const espera = a.status === 'disponivel' ? textoEspera(a)
      : a.status === 'processo' ? 'Processo de adoção em andamento' : 'Encontrou uma família';
    const nome = a.nome || 'Nome do anjinho';
    return `
      <article class="card-animal card-animal--${esc(a.status)}">
        <div class="card-animal__foto">
          <img src="${esc(capa(a))}" alt="Foto de ${esc(nome)}" loading="lazy">
          <div class="card-animal__selos">${selosCard(a)}</div>
          ${a.fotos && a.fotos.length > 1 ? `<span class="selo selo--branco card-animal__fotos-qtd">${icon('image')} ${a.fotos.length}</span>` : ''}
        </div>
        <button class="fav ${favorito ? 'ativo' : ''}" ${previa ? 'tabindex="-1" type="button"' : `data-fav="${esc(a.id)}"`} aria-pressed="${favorito}" aria-label="Favoritar ${esc(nome)}">${icon('heart')}</button>
        <div class="card-animal__info">
          <div class="card-animal__nome">
            <h3>${previa ? esc(nome) : `<button class="card-animal__abrir" data-abrir="${esc(a.id)}">${esc(nome)}</button>`}</h3>
            ${a.sexo ? `<span class="card-animal__sexo card-animal__sexo--${esc(a.sexo)}" title="${esc(ROTULOS.sexo[a.sexo] || '')}">${icon(iconeSexo(a))}<span class="sr-only">${esc(ROTULOS.sexo[a.sexo] || '')}</span></span>` : ''}
          </div>
          <div class="card-animal__meta">
            <span>${icon('cake')} ${esc(U.formatIdade(a))}</span>
            ${a.porte ? `<span>${icon('ruler')} Porte ${esc(ROTULOS.porte[a.porte].toLowerCase())}</span>` : ''}
          </div>
          ${a.historia ? `<p class="card-animal__resumo">${esc(a.historia)}</p>` : ''}
          <div class="card-animal__rodape">
            <span class="card-animal__espera">${icon('clock')} ${esc(espera)}</span>
            <span class="card-animal__ir" aria-hidden="true">${icon('arrow-right')}</span>
          </div>
        </div>
      </article>`;
  }

  window.Componentes = { capa, iconeSexo, artigo, textoEspera, selosCard, cardAnimal };
})();
