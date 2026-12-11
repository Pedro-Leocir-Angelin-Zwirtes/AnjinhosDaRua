/* Dados de EXEMPLO carregados na primeira vez que o site é aberto.
   São fictícios — apague pelo painel (Painel › "Apagar exemplos"). */
(function () {
  const diasAtras = (n) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  };
  const momentoAtras = (dias, horas = 0) => new Date(Date.now() - (dias * 24 + horas) * 3600000).toISOString();
  const foto = (nome) => `assets/demo/${nome}.svg`;

  const animais = [
    {
      id: 'ex_pacoca', nome: 'Paçoca', especie: 'cachorro', sexo: 'macho', idadeValor: 2, idadeUnidade: 'anos',
      porte: 'medio', peso: '14 kg', cor: 'Caramelo', castrado: true, vacinado: true, vermifugado: true, microchip: false,
      temperamento: ['Dócil', 'Brincalhão', 'Companheiro'], convive: ['criancas', 'caes'],
      historia: 'O Paçoca foi encontrado numa noite de chuva, encolhido na frente de um mercado. Hoje está saudável, adora correr atrás de bolinha e é o primeiro a pedir carinho quando alguém chega. Sonha com um quintal e uma família para chamar de sua.',
      necessidades: '', dataResgate: diasAtras(146), status: 'disponivel', destaque: true,
      fotos: [foto('caramelo')], video: '', criadoEm: momentoAtras(140),
    },
    {
      id: 'ex_nina', nome: 'Nina', especie: 'gato', sexo: 'femea', idadeValor: 5, idadeUnidade: 'anos',
      porte: 'pequeno', peso: '3,8 kg', cor: 'Cinza rajada', castrado: true, vacinado: true, vermifugado: true, microchip: false, testado: true,
      temperamento: ['Calmo', 'Independente', 'Carinhoso'], convive: ['gatos'],
      historia: 'A Nina viveu anos numa colônia de rua até ser resgatada com uma pata machucada. Recuperou-se totalmente e se revelou uma gata tranquila, que adora janelas ensolaradas e colo no fim da tarde.',
      necessidades: '', dataResgate: diasAtras(212), status: 'disponivel', destaque: true,
      fotos: [foto('cinza')], video: '', criadoEm: momentoAtras(200),
    },
    {
      id: 'ex_thor', nome: 'Thor', especie: 'cachorro', sexo: 'macho', idadeValor: 6, idadeUnidade: 'meses',
      porte: 'grande', peso: '11 kg', cor: 'Branco com manchas marrons', castrado: false, vacinado: true, vermifugado: true, microchip: false,
      temperamento: ['Brincalhão', 'Agitado', 'Curioso'], convive: ['criancas', 'caes', 'gatos'],
      historia: 'Filhotão cheio de energia! O Thor chegou com os irmãos ainda bebê e foi o último a ficar. Aprende rápido, já faz "senta" e vai virar um cão de porte grande — ideal para quem tem espaço e tempo para passeios.',
      necessidades: 'Castração agendada assim que completar a idade indicada pelo veterinário.', dataResgate: diasAtras(120), status: 'disponivel', destaque: false,
      fotos: [foto('malhado')], video: '', criadoEm: momentoAtras(110),
    },
    {
      id: 'ex_frajola', nome: 'Frajola', especie: 'gato', sexo: 'macho', idadeValor: 1, idadeUnidade: 'anos',
      porte: 'pequeno', peso: '4,2 kg', cor: 'Preto e branco', castrado: true, vacinado: true, vermifugado: true, microchip: false, testado: true,
      temperamento: ['Carinhoso', 'Curioso', 'Brincalhão'], convive: ['gatos', 'criancas'],
      historia: 'O Frajola é um conversador: mia para dar bom dia, para pedir comida e para avisar que está com saudade. Foi deixado numa caixa na porta de uma clínica e, desde então, conquista todo mundo.',
      necessidades: '', dataResgate: diasAtras(75), status: 'disponivel', destaque: false,
      fotos: [foto('frajola')], video: '', criadoEm: momentoAtras(70),
    },
    {
      id: 'ex_amora', nome: 'Amora', especie: 'cachorro', sexo: 'femea', idadeValor: 4, idadeUnidade: 'anos',
      porte: 'medio', peso: '16 kg', cor: 'Preta', castrado: true, vacinado: true, vermifugado: true, microchip: false,
      temperamento: ['Calmo', 'Carinhoso', 'Protetor'], convive: ['criancas'],
      historia: 'Cães pretos costumam esperar mais por uma família — e a Amora é prova de que não deveria ser assim. Doce, educada na guia e ótima companhia para quem busca um cão tranquilo.',
      necessidades: 'Prefere ser a única cachorra da casa.', dataResgate: diasAtras(301), status: 'disponivel', destaque: false,
      fotos: [foto('preta')], video: '', criadoEm: momentoAtras(290),
    },
    {
      id: 'ex_cenoura', nome: 'Cenoura', especie: 'gato', sexo: 'macho', idadeValor: 3, idadeUnidade: 'meses',
      porte: 'pequeno', peso: '1,4 kg', cor: 'Laranja rajado', castrado: false, vacinado: true, vermifugado: true, microchip: false, testado: true,
      temperamento: ['Brincalhão', 'Curioso'], convive: ['gatos', 'caes', 'criancas'],
      historia: 'Pequeno furacão laranja! O Cenoura escala tudo, persegue barbantes e dorme profundamente depois. Será entregue com termo de compromisso de castração.',
      necessidades: '', dataResgate: diasAtras(34), status: 'disponivel', destaque: false,
      fotos: [foto('laranja')], video: '', criadoEm: momentoAtras(30),
    },
    {
      id: 'ex_mel', nome: 'Mel', especie: 'cachorro', sexo: 'femea', idadeValor: 9, idadeUnidade: 'anos',
      porte: 'pequeno', peso: '8 kg', cor: 'Bege', castrado: true, vacinado: true, vermifugado: true, microchip: false,
      temperamento: ['Calmo', 'Carinhoso', 'Companheiro'], convive: ['criancas', 'caes', 'gatos'],
      historia: 'A Mel foi abandonada depois de anos com a mesma família. Idosa, mas cheia de amor para dar: gosta de passeios curtos, cochilos longos e de ficar pertinho dos pés de quem ama.',
      necessidades: 'Faz uso de suplemento para as articulações (baixo custo).', dataResgate: diasAtras(98), status: 'processo', destaque: false,
      fotos: [foto('bege')], video: '', criadoEm: momentoAtras(95),
    },
    {
      id: 'ex_bidu', nome: 'Bidu', especie: 'cachorro', sexo: 'macho', idadeValor: 3, idadeUnidade: 'anos',
      porte: 'medio', peso: '12 kg', cor: 'Chocolate', castrado: true, vacinado: true, vermifugado: true, microchip: false,
      temperamento: ['Companheiro', 'Brincalhão'], convive: ['caes'],
      historia: 'Resgatado atropelado, o Bidu passou por cirurgia e meses de recuperação. Hoje corre na praia com a nova família.',
      necessidades: '', dataResgate: diasAtras(260), status: 'adotado', destaque: false,
      adotadoEm: diasAtras(45), depoimento: 'O Bidu chegou tímido e hoje é o dono da casa. Não imaginamos mais a vida sem ele!', depoimentoAutor: 'Família do Bidu',
      fotos: [foto('chocolate')], video: '', criadoEm: momentoAtras(250),
    },
    {
      id: 'ex_floquinho', nome: 'Floquinho', especie: 'cachorro', sexo: 'macho', idadeValor: 7, idadeUnidade: 'anos',
      porte: 'pequeno', peso: '6 kg', cor: 'Branco', castrado: true, vacinado: true, vermifugado: true, microchip: false,
      temperamento: ['Dócil', 'Carinhoso'], convive: ['criancas', 'gatos'],
      historia: 'Viveu meses num terreno baldio até ser visto por uma voluntária.',
      necessidades: '', dataResgate: diasAtras(180), status: 'adotado', destaque: false,
      adotadoEm: diasAtras(20), depoimento: 'Adotar um cão adulto foi a melhor decisão. Ele já chegou sabendo amar.', depoimentoAutor: 'Ana, tutora do Floquinho',
      fotos: [foto('branco')], video: '', criadoEm: momentoAtras(170),
    },
    {
      id: 'ex_pipoca', nome: 'Pipoca', especie: 'gato', sexo: 'femea', idadeValor: 2, idadeUnidade: 'anos',
      porte: 'pequeno', peso: '3,5 kg', cor: 'Tricolor', castrado: true, vacinado: true, vermifugado: true, microchip: false, testado: true,
      temperamento: ['Carinhoso', 'Tímido'], convive: ['gatos'],
      historia: 'Tímida no começo, a Pipoca encontrou um lar com outra gatinha e um apartamento todo telado.',
      necessidades: '', dataResgate: diasAtras(150), status: 'adotado', destaque: false,
      adotadoEm: diasAtras(60), depoimento: 'Ela dorme na nossa cama toda noite. Obrigada, Anjinhos!', depoimentoAutor: 'Júlia e Pedro',
      fotos: [foto('tricolor')], video: '', criadoEm: momentoAtras(140),
    },
  ];

  const pedidos = [
    {
      id: 'ex_ped1', tipo: 'adocao', animalId: 'ex_pacoca', animalNome: 'Paçoca', status: 'novo',
      nome: 'Mariana (exemplo)', telefone: '51999990000', email: 'mariana@exemplo.com', cidade: 'Exemplo/RS',
      moradia: 'casa', telado: 'sim', outrosAnimais: 'Uma cachorra de 5 anos, castrada.', todosConcordam: true,
      mensagem: 'Me apaixonei pelo Paçoca! Tenho pátio grande e trabalho em casa.', criadoEm: momentoAtras(0, 3),
    },
    {
      id: 'ex_ped2', tipo: 'lar_temporario', status: 'analise',
      nome: 'Carlos (exemplo)', telefone: '51988880000', email: '', cidade: 'Exemplo/RS',
      moradia: 'apartamento', telado: 'sim', outrosAnimais: 'Nenhum.',
      mensagem: 'Posso ficar com um gatinho por alguns meses.', criadoEm: momentoAtras(2, 5),
    },
  ];

  window.ANJINHOS_SEED = {
    animais,
    pedidos,
    config: {
      estatisticas: { resgatados: 180, adotados: 120, castrados: 95 },
    },
  };
})();
