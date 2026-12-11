/* Funções utilitárias compartilhadas entre o site e o painel. */
(function () {
  const $ = (sel, raiz = document) => raiz.querySelector(sel);
  const $$ = (sel, raiz = document) => Array.from(raiz.querySelectorAll(sel));

  /** Escapa texto para inserir com segurança em HTML. */
  function esc(valor) {
    return String(valor ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function uid(prefixo = 'id') {
    return `${prefixo}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  }

  /* Rótulos ----------------------------------------------------------------- */
  const ROTULOS = {
    especie: { cachorro: 'Cachorro', gato: 'Gato', outro: 'Outro' },
    especiePlural: { cachorro: 'Cães', gato: 'Gatos', outro: 'Outros' },
    sexo: { macho: 'Macho', femea: 'Fêmea' },
    porte: { pequeno: 'Pequeno', medio: 'Médio', grande: 'Grande' },
    status: { disponivel: 'Disponível', processo: 'Em adoção', adotado: 'Adotado' },
    faixa: { filhote: 'Filhote', adulto: 'Adulto', idoso: 'Idoso' },
    tipoPedido: {
      adocao: 'Adoção',
      lar_temporario: 'Lar temporário',
      voluntario: 'Voluntariado',
      clube: 'Clube dos Anjinhos',
      contato: 'Contato',
    },
    statusPedido: { novo: 'Novo', analise: 'Em análise', aprovado: 'Aprovado', recusado: 'Recusado', concluido: 'Concluído' },
    moradia: { casa: 'Casa', apartamento: 'Apartamento', chacara: 'Sítio/chácara' },
  };

  const TEMPERAMENTOS = ['Dócil', 'Brincalhão', 'Calmo', 'Carinhoso', 'Agitado', 'Tímido', 'Companheiro', 'Curioso', 'Independente', 'Protetor'];
  const CONVIVE = { criancas: 'Crianças', caes: 'Cães', gatos: 'Gatos' };

  /** Ajusta o gênero das características padrão (ex.: "Calmo" → "Calma"). */
  const FEMININO = { 'Brincalhão': 'Brincalhona', 'Calmo': 'Calma', 'Carinhoso': 'Carinhosa', 'Agitado': 'Agitada', 'Tímido': 'Tímida', 'Companheiro': 'Companheira', 'Curioso': 'Curiosa', 'Protetor': 'Protetora' };
  function tagGenero(tag, sexo) {
    return sexo === 'femea' && FEMININO[tag] ? FEMININO[tag] : tag;
  }

  /** Idade em meses a partir do valor/unidade cadastrados. */
  function idadeEmMeses(a) {
    const v = Number(a.idadeValor) || 0;
    return a.idadeUnidade === 'meses' ? v : v * 12;
  }

  function formatIdade(a) {
    const v = Number(a.idadeValor);
    if (!v) return 'Idade não informada';
    if (a.idadeUnidade === 'meses') return `${v} ${v === 1 ? 'mês' : 'meses'}`;
    return `${v} ${v === 1 ? 'ano' : 'anos'}`;
  }

  function faixaEtaria(a) {
    const m = idadeEmMeses(a);
    if (!m) return '';
    if (m < 12) return 'filhote';
    if (m >= 96) return 'idoso';
    return 'adulto';
  }

  function diasDesde(dataISO) {
    if (!dataISO) return null;
    const inicio = new Date(dataISO + (dataISO.length === 10 ? 'T00:00:00' : ''));
    if (isNaN(inicio)) return null;
    return Math.max(0, Math.floor((Date.now() - inicio.getTime()) / 86400000));
  }

  function formatData(iso, opcoes = { day: '2-digit', month: 'short', year: 'numeric' }) {
    if (!iso) return '';
    const d = new Date(iso.length === 10 ? iso + 'T00:00:00' : iso);
    if (isNaN(d)) return '';
    return d.toLocaleDateString('pt-BR', opcoes).replace('.', '');
  }

  function formatDataHora(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
  }

  function tempoRelativo(iso) {
    const diff = (Date.now() - new Date(iso).getTime()) / 1000;
    if (diff < 60) return 'agora mesmo';
    if (diff < 3600) return `há ${Math.floor(diff / 60)} min`;
    if (diff < 86400) return `há ${Math.floor(diff / 3600)} h`;
    const dias = Math.floor(diff / 86400);
    if (dias < 30) return `há ${dias} ${dias === 1 ? 'dia' : 'dias'}`;
    return formatData(iso);
  }

  function hojeISO() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }

  /** Mantém só dígitos; adiciona 55 (Brasil) se o número vier sem DDI. */
  function normalizarTelefone(tel) {
    let d = String(tel || '').replace(/\D/g, '');
    if (!d) return '';
    if (d.length <= 11) d = '55' + d;
    return d;
  }

  function formatTelefone(tel) {
    const d = String(tel || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
    if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return tel || '';
  }

  /** Máscara de telefone enquanto digita. */
  function mascararTelefone(input) {
    input.addEventListener('input', () => {
      const d = input.value.replace(/\D/g, '').slice(0, 11);
      let v = d;
      if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
      if (d.length > 7) v = `(${d.slice(0, 2)}) ${d.slice(2, d.length === 11 ? 7 : 6)}-${d.slice(d.length === 11 ? 7 : 6)}`;
      input.value = v;
    });
  }

  function linkWhats(telefone, mensagem = '') {
    const num = normalizarTelefone(telefone);
    const texto = mensagem ? `?text=${encodeURIComponent(mensagem)}` : '';
    return num ? `https://wa.me/${num}${texto}` : `https://wa.me/${texto}`;
  }

  function linkInstagram(usuario) {
    return `https://www.instagram.com/${String(usuario || '').replace(/^@/, '')}/`;
  }

  async function copiarTexto(texto) {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = texto;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      ta.remove();
      return ok;
    }
  }

  function debounce(fn, ms = 200) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  }

  /* Toast ------------------------------------------------------------------- */
  function toast(mensagem, tipo = 'ok') {
    let caixa = $('.toasts');
    if (!caixa) {
      caixa = document.createElement('div');
      caixa.className = 'toasts';
      caixa.setAttribute('role', 'status');
      caixa.setAttribute('aria-live', 'polite');
      document.body.appendChild(caixa);
    }
    const el = document.createElement('div');
    el.className = `toast ${tipo === 'erro' ? 'toast--erro' : ''}`;
    el.innerHTML = `${window.icon(tipo === 'erro' ? 'alert' : 'paw')}<span>${esc(mensagem)}</span>`;
    caixa.appendChild(el);
    setTimeout(() => {
      el.classList.add('saindo');
      el.addEventListener('animationend', () => el.remove(), { once: true });
    }, 3200);
  }

  /* Modal (dialog nativo) ---------------------------------------------------- */
  function abrirModal(dialog) {
    if (!dialog.open) dialog.showModal();
    const corpo = dialog.querySelector('.modal__corpo');
    if (corpo) corpo.scrollTop = 0;
  }
  function fecharModal(dialog) {
    if (dialog.open) dialog.close();
  }
  /** Fecha ao clicar no fundo escuro ou em [data-fechar]. */
  function prepararModal(dialog) {
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog || e.target.closest('[data-fechar]')) fecharModal(dialog);
    });
  }

  /* Imagens ----------------------------------------------------------------- */
  /**
   * Redimensiona e comprime uma imagem enviada (File) para JPEG/WebP em data URL.
   * Mantém o armazenamento leve enquanto não há servidor.
   */
  function comprimirImagem(arquivo, { max = 1280, qualidade = 0.82 } = {}) {
    return new Promise((resolve, reject) => {
      if (!arquivo.type.startsWith('image/')) return reject(new Error('Arquivo não é uma imagem.'));
      const url = URL.createObjectURL(arquivo);
      const img = new Image();
      img.onload = () => {
        const escala = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.round(img.naturalWidth * escala);
        const h = Math.round(img.naturalHeight * escala);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        let dataUrl = canvas.toDataURL('image/webp', qualidade);
        if (!dataUrl.startsWith('data:image/webp')) dataUrl = canvas.toDataURL('image/jpeg', qualidade);
        resolve(dataUrl);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Não foi possível ler a imagem.')); };
      img.src = url;
    });
  }

  /** Converte link do YouTube/Instagram em URL incorporável (quando possível). */
  function videoEmbed(url) {
    if (!url) return null;
    const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
    if (yt) return { tipo: 'youtube', src: `https://www.youtube-nocookie.com/embed/${yt[1]}` };
    const ig = url.match(/instagram\.com\/(?:p|reel|reels)\/([\w-]+)/);
    if (ig) return { tipo: 'instagram', src: `https://www.instagram.com/p/${ig[1]}/embed` };
    return { tipo: 'link', src: url };
  }

  function baixarArquivo(nome, conteudo, tipo = 'application/json') {
    const blob = new Blob([conteudo], { type: tipo });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /** Hash simples (cyrb53) — só para não guardar a senha em texto puro.
   *  NÃO é segurança real: o painel roda inteiro no navegador. */
  function hashTexto(str, semente = 7) {
    let h1 = 0xdeadbeef ^ semente, h2 = 0x41c6ce57 ^ semente;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }

  function plural(n, singular, pluralForma) {
    return `${n} ${n === 1 ? singular : pluralForma}`;
  }

  window.U = {
    $, $$, esc, uid, ROTULOS, TEMPERAMENTOS, CONVIVE, tagGenero,
    idadeEmMeses, formatIdade, faixaEtaria, diasDesde, formatData, formatDataHora, tempoRelativo, hojeISO,
    normalizarTelefone, formatTelefone, mascararTelefone, linkWhats, linkInstagram,
    copiarTexto, debounce, toast, abrirModal, fecharModal, prepararModal,
    comprimirImagem, videoEmbed, baixarArquivo, hashTexto, plural,
  };
})();
