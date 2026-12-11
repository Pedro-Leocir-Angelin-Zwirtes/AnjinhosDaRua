# Associação Anjinhos de Rua — site + painel

Site institucional com vitrine de adoção e um painel para a associação cadastrar os animais.
Tudo em **HTML, CSS e JavaScript puro**: sem framework, sem build e (por enquanto) sem banco de dados.

## Como abrir

- **Mais simples:** dê dois cliques em `index.html`. Funciona no Chrome, Edge e Firefox.
- **Recomendado:** rode um servidor local na pasta do projeto:
  ```bash
  npx serve .            # ou
  python3 -m http.server 8000
  ```
  e acesse `http://localhost:8000` (ou use a extensão *Live Server* do VS Code).

**Painel:** `admin.html` (há um link discreto “Área da associação” no rodapé do site).
Senha inicial: **`anjinhos`**. Dá para trocar em *Ajustes*.

## O que tem

### Site (`index.html`)
- Hero com os números da associação (editáveis no painel) e um anjinho em destaque.
- **Vitrine “Me adota!”** com filtros (cães/gatos, sexo, porte, idade, busca pelo nome) e **favoritos** (o coração fica salvo no navegador de quem visita).
- **Ficha completa** de cada animal: galeria de fotos (setas, miniaturas e deslizar no celular), saúde, personalidade, história, cuidados especiais, vídeo do YouTube/Instagram e há quanto tempo ele espera por um lar.
- **Link direto para cada animal** (`index.html#anjinho-ID`), bom para compartilhar no WhatsApp e no Instagram, com botão de compartilhar.
- **Formulário de interesse** (adoção, lar temporário, voluntariado, Clube dos Anjinhos). O pedido cai no painel e, se o WhatsApp estiver configurado, a pessoa também pode avisar por lá com a mensagem já escrita.
- **Pix**: copiar chave, **Pix Copia e Cola** e **QR Code**, gerados sozinhos a partir da chave e da cidade cadastradas.
- Seções: como funciona a adoção, quem somos, manifesto “Vamos mudar a pergunta?”, como ajudar, lar temporário, **finais felizes** (animais marcados como adotados), dúvidas frequentes e Instagram.
- Botão flutuante de WhatsApp, layout pensado primeiro para o celular e acessibilidade (teclado, leitores de tela, `prefers-reduced-motion`).

### Painel (`admin.html`)
- **Início:** resumo (disponíveis, em adoção, adotados, pedidos novos), pedidos recentes, anjinhos que esperam há mais tempo e dicas de foto.
- **Anjinhos:** lista com busca e filtros, troca rápida de status, destaque com estrela, ver no site, editar e excluir.
- **Cadastro/edição:** até 10 fotos (arraste para reordenar ou escolha a capa; as fotos são **redimensionadas e comprimidas** automaticamente), dados básicos, saúde, temperamento (com características personalizadas), “se dá bem com”, história, vídeo e status. Ao marcar como adotado, aparecem data, depoimento e nome da família para a seção *Finais felizes*. Uma **prévia ao vivo** mostra o card exatamente como vai aparecer no site.
- **Pedidos:** abas por situação, botão de WhatsApp com mensagem pronta para responder, anotações internas da equipe e **exportar planilha (CSV)**. Ao aprovar ou concluir uma adoção, o painel oferece atualizar o status do animal.
- **Ajustes:** WhatsApp, Instagram, e-mail, cidade, Pix (com prévia do QR Code), números do site, troca de senha, **backup/restauração em JSON** e limpeza dos dados de exemplo.
- Se o site estiver aberto em outra aba, ele se atualiza sozinho quando algo é salvo no painel.

## Dados de exemplo

Na primeira abertura são carregados **animais, pedidos e números fictícios** (com ilustrações), só para mostrar o funcionamento.
Para começar de verdade: *Painel › Início › Apagar exemplos* (ou *Ajustes › Apagar dados de exemplo*).

## ⚠️ Limitação importante (sem banco de dados)

Os dados ficam salvos **no navegador de quem usa o painel** (IndexedDB, com localStorage como reserva). Na prática:

- o que for cadastrado num computador **não aparece para os visitantes** nem em outro computador;
- a senha do painel só evita acessos casuais, porque não existe servidor para protegê-la;
- limpar os dados do navegador apaga os cadastros, por isso use **Ajustes › Baixar backup**.

Isso é esperado nesta fase. Para colocar no ar de verdade, o próximo passo é um back-end.

## Próximos passos sugeridos

1. **Back-end/banco de dados:** toda a leitura e gravação passa por `js/db.js`, numa API assíncrona (`AnjinhosDB.animais.listar()`, `.salvar()`, `pedidos`, `config`…). Basta trocar o conteúdo dessas funções por chamadas `fetch()` à sua API, ou usar Supabase/Firebase. O site e o painel não precisam mudar.
2. **Login de verdade** (Supabase Auth, Firebase Auth ou a API própria) no lugar da senha local.
3. **Fotos num storage** (Supabase Storage, Cloudinary, S3…) em vez de guardá-las dentro dos dados.
4. **Hospedagem** gratuita para o front-end: Netlify, Vercel ou GitHub Pages.
5. Notificação por e-mail/WhatsApp quando chegar um pedido novo.

## Revisar antes de publicar

- **Logo:** os arquivos em `assets/img/` foram vetorizados a partir de um print do Instagram. Se tiverem o arquivo original da logo, troquem por ele.
- **Textos:** “Quem somos”, lar temporário e dúvidas frequentes são rascunhos baseados nas publicações da associação. Ajustem às regras reais (taxa de adoção, critérios etc.).
- **Pix:** a chave pré-preenchida é o CNPJ que aparece na campanha “Pix Premiado”. Confirmem a chave e façam um Pix de teste de R$ 0,01.

## Estrutura

```
index.html            site público
admin.html            painel da associação
css/base.css          cores da marca, tipografia, botões, formulários, modais
css/site.css          estilos do site
css/admin.css         estilos do painel
js/icons.js           ícones SVG
js/utils.js           funções auxiliares (formatação, compressão de imagem, toasts…)
js/db.js              camada de dados (troque aqui quando houver back-end)
js/seed.js            dados de exemplo
js/componentes.js     card do animal (usado no site e na prévia do painel)
js/pix.js             gerador do Pix Copia e Cola (padrão BR Code do Banco Central)
js/site.js            lógica do site
js/admin.js           lógica do painel
js/vendor/qrcode.js   biblioteca de QR Code (qrcode-generator, licença MIT)
assets/img/           logo (versões em SVG) e favicon
assets/demo/          ilustrações dos animais de exemplo
```

Cores da marca: laranja `#F7822B` (da logo), preto quente `#1E1915`, creme `#FFF9F3` e amarelo `#FFC94A` como apoio.
Fontes: *Baloo 2* (títulos) e *Nunito* (textos), via Google Fonts.
