/* ==========================================================================
   Camada de dados — Anjinhos de Rua
   --------------------------------------------------------------------------
   Por enquanto tudo fica salvo NO NAVEGADOR (IndexedDB, com localStorage como
   reserva). A API é assíncrona (Promises) de propósito: quando houver um
   back-end/banco de dados, basta trocar a implementação destas funções por
   chamadas fetch() — o site e o painel não precisam mudar.
   ========================================================================== */
(function () {
  const NOME_BD = 'anjinhos-de-rua';
  const VERSAO_BD = 1;
  const STORES = ['animais', 'pedidos', 'config'];
  const CANAL = 'anjinhos-de-rua';

  const CONFIG_PADRAO = {
    id: 'geral',
    nome: 'Associação Anjinhos de Rua',
    whatsapp: '',
    instagram: 'associacaoanjinhosderua',
    email: '',
    cidade: '',
    cnpj: '60.390.211/0001-00',
    pixChave: '60.390.211/0001-00',
    pixTipo: 'CNPJ',
    pixFavorecido: 'Associação Anjinhos de Rua',
    estatisticas: { resgatados: 0, adotados: 0, castrados: 0 },
    senhaHash: U.hashTexto('anjinhos'),
  };

  /* Adaptador IndexedDB ------------------------------------------------------ */
  function abrirIndexedDB() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('IndexedDB indisponível'));
      let req;
      try { req = indexedDB.open(NOME_BD, VERSAO_BD); } catch (e) { return reject(e); }
      req.onupgradeneeded = () => {
        const db = req.result;
        STORES.forEach((s) => { if (!db.objectStoreNames.contains(s)) db.createObjectStore(s, { keyPath: 'id' }); });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error('Banco bloqueado por outra aba'));
    });
  }

  function adaptadorIndexedDB(db) {
    const tx = (store, modo, fn) => new Promise((resolve, reject) => {
      const t = db.transaction(store, modo);
      const req = fn(t.objectStore(store));
      let resultado;
      if (req) req.onsuccess = () => { resultado = req.result; };
      t.oncomplete = () => resolve(resultado);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error || new Error('Operação cancelada'));
    });
    return {
      tipo: 'IndexedDB',
      todos: (s) => tx(s, 'readonly', (st) => st.getAll()),
      obter: (s, id) => tx(s, 'readonly', (st) => st.get(id)),
      salvar: (s, obj) => tx(s, 'readwrite', (st) => st.put(obj)),
      remover: (s, id) => tx(s, 'readwrite', (st) => st.delete(id)),
      limpar: (s) => tx(s, 'readwrite', (st) => st.clear()),
    };
  }

  /* Adaptador localStorage (reserva) ---------------------------------------- */
  function adaptadorLocalStorage() {
    const chave = (s) => `anjinhos:${s}`;
    const ler = (s) => { try { return JSON.parse(localStorage.getItem(chave(s))) || {}; } catch { return {}; } };
    const gravar = (s, mapa) => localStorage.setItem(chave(s), JSON.stringify(mapa));
    return {
      tipo: 'localStorage',
      todos: async (s) => Object.values(ler(s)),
      obter: async (s, id) => ler(s)[id],
      salvar: async (s, obj) => { const m = ler(s); m[obj.id] = obj; gravar(s, m); },
      remover: async (s, id) => { const m = ler(s); delete m[id]; gravar(s, m); },
      limpar: async (s) => localStorage.removeItem(chave(s)),
    };
  }

  /* Notificação entre abas (ex.: painel aberto numa aba, site na outra) ------- */
  const ouvintes = new Set();
  let canal = null;
  try {
    canal = new BroadcastChannel(CANAL);
    canal.onmessage = (e) => ouvintes.forEach((fn) => fn({ ...e.data, local: false }));
  } catch { /* navegador sem BroadcastChannel: tudo bem */ }
  function notificar(tipo) {
    const msg = { tipo, em: Date.now() };
    ouvintes.forEach((fn) => fn({ ...msg, local: true }));
    if (canal) canal.postMessage(msg);
  }

  /* Inicialização ------------------------------------------------------------ */
  let bd = null;
  let iniciando = null;

  async function semear() {
    const seed = window.ANJINHOS_SEED || { animais: [], pedidos: [], config: {} };
    for (const a of seed.animais) await bd.salvar('animais', { ...a, exemplo: true });
    for (const p of seed.pedidos) await bd.salvar('pedidos', { ...p, exemplo: true });
    await bd.salvar('config', { ...CONFIG_PADRAO, ...seed.config, id: 'geral' });
    await bd.salvar('config', { id: 'meta', semeado: true, exemplo: true, criadoEm: new Date().toISOString() });
  }

  function pronto() {
    if (iniciando) return iniciando;
    iniciando = (async () => {
      try {
        bd = adaptadorIndexedDB(await abrirIndexedDB());
      } catch (e) {
        console.warn('[Anjinhos] IndexedDB indisponível, usando localStorage.', e);
        bd = adaptadorLocalStorage();
      }
      const meta = await bd.obter('config', 'meta');
      if (!meta || !meta.semeado) await semear();
      return API;
    })();
    return iniciando;
  }

  const agora = () => new Date().toISOString();
  const ordenarRecentes = (lista) => lista.sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)));

  /* API pública -------------------------------------------------------------- */
  const API = {
    pronto,
    get armazenamento() { return bd ? bd.tipo : '—'; },

    animais: {
      async listar() { await pronto(); return ordenarRecentes(await bd.todos('animais')); },
      async obter(id) { await pronto(); return bd.obter('animais', id); },
      async salvar(animal) {
        await pronto();
        const registro = { ...animal };
        registro.id = registro.id || U.uid('a');
        registro.criadoEm = registro.criadoEm || agora();
        registro.atualizadoEm = agora();
        await bd.salvar('animais', registro);
        notificar('animais');
        return registro;
      },
      async remover(id) { await pronto(); await bd.remover('animais', id); notificar('animais'); },
    },

    pedidos: {
      async listar() { await pronto(); return ordenarRecentes(await bd.todos('pedidos')); },
      async salvar(pedido) {
        await pronto();
        const registro = { status: 'novo', ...pedido };
        registro.id = registro.id || U.uid('p');
        registro.criadoEm = registro.criadoEm || agora();
        registro.atualizadoEm = agora();
        await bd.salvar('pedidos', registro);
        notificar('pedidos');
        return registro;
      },
      async remover(id) { await pronto(); await bd.remover('pedidos', id); notificar('pedidos'); },
    },

    config: {
      async obter() {
        await pronto();
        const salvo = (await bd.obter('config', 'geral')) || {};
        return { ...CONFIG_PADRAO, ...salvo, estatisticas: { ...CONFIG_PADRAO.estatisticas, ...(salvo.estatisticas || {}) } };
      },
      async salvar(config) {
        await pronto();
        const atual = await API.config.obter();
        const novo = { ...atual, ...config, id: 'geral' };
        await bd.salvar('config', novo);
        notificar('config');
        return novo;
      },
      async meta() { await pronto(); return (await bd.obter('config', 'meta')) || {}; },
    },

    /** Exporta tudo (exceto a senha) como objeto para backup em JSON. */
    async exportar() {
      await pronto();
      const { senhaHash, ...config } = await API.config.obter();
      return {
        app: 'anjinhos-de-rua',
        versao: 1,
        exportadoEm: agora(),
        config,
        animais: await bd.todos('animais'),
        pedidos: await bd.todos('pedidos'),
      };
    },

    /** Importa um backup. Substitui os dados atuais (a senha é mantida). */
    async importar(dados) {
      await pronto();
      if (!dados || dados.app !== 'anjinhos-de-rua' || !Array.isArray(dados.animais)) {
        throw new Error('Arquivo de backup inválido.');
      }
      const senhaHash = (await API.config.obter()).senhaHash;
      await bd.limpar('animais');
      await bd.limpar('pedidos');
      for (const a of dados.animais) await bd.salvar('animais', a);
      for (const p of dados.pedidos || []) await bd.salvar('pedidos', p);
      await bd.salvar('config', { ...CONFIG_PADRAO, ...(dados.config || {}), senhaHash, id: 'geral' });
      await bd.salvar('config', { id: 'meta', semeado: true, exemplo: false, importadoEm: agora() });
      notificar('tudo');
    },

    /** Remove os animais/pedidos de exemplo e zera os números de exemplo. */
    async apagarExemplos() {
      await pronto();
      for (const a of await bd.todos('animais')) if (a.exemplo) await bd.remover('animais', a.id);
      for (const p of await bd.todos('pedidos')) if (p.exemplo) await bd.remover('pedidos', p.id);
      const meta = await API.config.meta();
      if (meta.exemplo) await API.config.salvar({ estatisticas: { ...CONFIG_PADRAO.estatisticas } });
      await bd.salvar('config', { ...meta, id: 'meta', semeado: true, exemplo: false });
      notificar('tudo');
    },

    /** Apaga tudo e recarrega os dados de exemplo (a senha volta ao padrão). */
    async restaurarExemplos() {
      await pronto();
      for (const s of STORES) await bd.limpar(s);
      await semear();
      notificar('tudo');
    },

    /** Escuta mudanças (nesta aba e em outras abas abertas). */
    aoMudar(fn) { ouvintes.add(fn); return () => ouvintes.delete(fn); },
  };

  window.AnjinhosDB = API;
})();
