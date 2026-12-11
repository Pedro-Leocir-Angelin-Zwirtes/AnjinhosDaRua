/* Gera o código "Pix Copia e Cola" (BR Code estático, padrão do Banco Central)
   a partir da chave cadastrada no painel. O mesmo código vira o QR Code. */
(function () {
  const campo = (id, valor) => {
    const v = String(valor);
    return id + String(v.length).padStart(2, '0') + v;
  };

  /** CRC16-CCITT (polinômio 0x1021, valor inicial 0xFFFF), exigido no campo 63. */
  function crc16(texto) {
    let crc = 0xffff;
    for (let i = 0; i < texto.length; i++) {
      crc ^= texto.charCodeAt(i) << 8;
      for (let j = 0; j < 8; j++) {
        crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
        crc &= 0xffff;
      }
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  }

  /** Remove acentos e símbolos (o BR Code aceita apenas caracteres simples). */
  function limpar(texto, max) {
    return String(texto || '')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^A-Za-z0-9 .-]/g, '')
      .replace(/\s+/g, ' ')
      .trim().toUpperCase().slice(0, max).trim();
  }

  function normalizarChave(chave, tipo) {
    const c = String(chave || '').trim();
    if (tipo === 'CNPJ' || tipo === 'CPF') return c.replace(/\D/g, '');
    if (tipo === 'Telefone') {
      let d = c.replace(/\D/g, '');
      if (d.length === 10 || d.length === 11) d = '55' + d;
      return d ? '+' + d : '';
    }
    if (tipo === 'E-mail') return c.toLowerCase();
    return c; // chave aleatória
  }

  /**
   * @returns {string|null} código Pix Copia e Cola, ou null se faltar chave/cidade.
   */
  function gerarPayload({ chave, tipo, nome, cidade, valor, txid = '***' }) {
    const k = normalizarChave(chave, tipo);
    const nomeLimpo = limpar(nome, 25) || 'ASSOCIACAO';
    const cidadeLimpa = limpar(String(cidade || '').split(/[\/,–-]/)[0], 15);
    if (!k || !cidadeLimpa) return null;

    const contaPix = campo('00', 'br.gov.bcb.pix') + campo('01', k);
    let p = campo('00', '01') + campo('26', contaPix) + campo('52', '0000') + campo('53', '986');
    if (valor) p += campo('54', Number(valor).toFixed(2));
    p += campo('58', 'BR') + campo('59', nomeLimpo) + campo('60', cidadeLimpa) + campo('62', campo('05', txid));
    p += '6304';
    return p + crc16(p);
  }

  /** SVG do QR Code (usa a biblioteca qrcode-generator, MIT). */
  function qrSvg(texto) {
    if (!texto || typeof window.qrcode !== 'function') return '';
    const qr = window.qrcode(0, 'M');
    qr.addData(texto);
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 8, scalable: true, alt: 'QR Code Pix' });
  }

  /** Gera tudo a partir da configuração salva no painel. */
  function daConfig(cfg) {
    const payload = gerarPayload({ chave: cfg.pixChave, tipo: cfg.pixTipo, nome: cfg.pixFavorecido || cfg.nome, cidade: cfg.cidade });
    return { payload, svg: payload ? qrSvg(payload) : '' };
  }

  window.Pix = { gerarPayload, normalizarChave, qrSvg, daConfig, crc16 };
})();
