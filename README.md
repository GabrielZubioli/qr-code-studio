# QR Code Studio

Gerador de QR Codes personalizados feito com **Nuxt 4, Vue 3, TypeScript e Bun**, usando a API pública do [goQR.me](https://goqr.me/api/). Desenvolvido como avaliação técnica da Supranet (enunciado em [`instrucoes.md`](instrucoes.md)).

## Executar

Requisitos: Docker e acesso à internet (para a API do goQR.me).

```bash
git clone https://github.com/GabrielZubioli/qr-code-studio.git
cd qr-code-studio

docker build -t qr-code-studio .
docker run -p 3000:3000 qr-code-studio
```

Acesse **http://localhost:3000**. Nenhum outro passo ou variável de ambiente é necessário.

### Ambiente de desenvolvimento

Com Docker (hot reload, código montado como volume):

```bash
docker compose up
```

Ou localmente, com [Bun](https://bun.sh) 1.5+:

```bash
bun install
bun run dev        # http://localhost:3000
bun run build      # build de produção em .output/
bun run preview    # serve o build com Bun
bun run typecheck  # vue-tsc
bun run lint       # ESLint (@nuxt/eslint)
bun test           # testes unitários (bun:test)
```

### Porta e variáveis de ambiente

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `PORT` | `3000` | Porta HTTP do servidor |
| `HOST` | `0.0.0.0` | Interface de escuta (já configurada na imagem) |
| `NUXT_QR_API_BASE_URL` | `https://api.qrserver.com/v1/create-qr-code/` | Endpoint do goQR.me |
| `NUXT_QR_API_TIMEOUT_MS` | `10000` | Tempo máximo de espera pela API, em ms |

Todas têm valor padrão. Exemplo: `docker run -p 8080:8080 -e PORT=8080 qr-code-studio`.

## Funcionalidades

- **Geração de QR Codes** a partir de quatro tipos de conteúdo:
  - **Link**: valida a URL e completa `https://` quando falta.
  - **Texto livre**.
  - **Wi-Fi**: SSID, senha, WPA/WEP/aberta e rede oculta, com escape correto do formato `WIFI:`.
  - **Contato**: vCard 3.0.
- **Personalização**:
  - tamanho, com predefinições (150, 300, 500, 1000) ou valor livre de 10 a 1000 px;
  - cor do código e cor de fundo, por seletor, hexadecimal ou predefinições;
  - formato PNG, SVG, JPEG ou GIF;
  - nível de correção de erros L/M/Q/H.
- **Aviso de legibilidade** quando o contraste entre as cores é baixo ou as cores estão invertidas.
- **Contador de capacidade** em bytes, que respeita o limite real da API para cada nível de correção.
- **Gerador em cartões**: Conteúdo, Aparência e Arquivo à esquerda; a prévia fica fixa à direita:
  - uma etiqueta de status ("Aguardando", "Gerando…", "Pronto", "Alterações pendentes", "Falhou") fica no topo da prévia;
  - abaixo do código, quatro minicartões mostram formato, tamanho, correção e tamanho do arquivo;
  - há um único botão principal, que muda conforme o estado: **Gerar QR Code** → **Baixar** → **Aplicar alterações**;
  - o estado vazio oferece exemplos de um clique (link, Wi-Fi e cartão de contato);
  - a imagem anterior fica esmaecida, com uma barra de progresso, enquanto uma nova é gerada;
  - em caso de erro, a mensagem vem com "Tentar novamente".
- **Layout próprio para cada faixa de tela**: no celular a ordem passa a ser conteúdo → prévia → ajustes, e uma barra flutuante aparece só quando há alterações pendentes; no tablet o código fica ao lado dos dados, e Aparência e Arquivo dividem a largura. Os controles usam *container queries* e se ajustam ao espaço do próprio cartão.
- **Paletas prontas**: oito combinações de cores testadas para leitura, além de cores livres.
- **Download** do arquivo exatamente como veio da API, com nome organizado (`qrcode-supranet-com-br-300px.png`) e a extensão do formato escolhido.
- **Histórico persistente** dos últimos 10 QR Codes, salvo em `localStorage`:
  - cada item mostra miniatura, conteúdo, tipo (link, texto, Wi-Fi, contato), formato, tamanho e data;
  - clicar num item restaura o conteúdo e as configurações no formulário e exibe a imagem novamente;
  - permite excluir um item ou limpar tudo, com confirmação;
  - permite baixar um item direto da lista, sem reabri-lo;
  - gerar o mesmo QR Code de novo move o item para o topo, sem duplicar.
- **Preferências**: a última aparência usada volta ao reabrir a página.
- **Página estruturada**: cabeçalho com navegação (Gerador, Histórico, Dicas), gerador, histórico, dicas de impressão (contraste, tamanho, margem, correção de erros), perguntas frequentes e rodapé.
- **Extras**:
  - tema claro/escuro, que segue o sistema até o usuário escolher e não pisca no carregamento;
  - copiar o conteúdo;
  - copiar um link compartilhável (`/?data=…&size=…`) que recria o QR Code ao ser aberto;
  - atalho `Ctrl/⌘ + Enter` para gerar.
- **Acessibilidade**:
  - labels associados aos campos e erros ligados via `aria-describedby`;
  - foco vai para o primeiro campo inválido;
  - abas com navegação por setas;
  - diálogo nativo (`<dialog>`) e notificações em região `aria-live`;
  - respeita `prefers-reduced-motion`.

## Arquitetura

```
app/
  pages/index.vue           Página única: compõe as seções
  components/
    QrStudio.vue            Gerador: título, cartões de controle, prévia e barra de aplicar
    QrContentEditor.vue     Abas de tipo de conteúdo + campos de link e texto
    content/WifiFields.vue  Campos do Wi-Fi
    content/ContactFields.vue
    QrStyleControls.vue     Paletas e cores
    QrOutputControls.vue    Tamanho, formato e correção de erros
    QrPreview.vue           Prévia: status, minicartões de dados, estados e ação principal
    QrHistory.vue           Lista em cartões, skeleton, estado vazio e confirmação de limpeza
    QrHistoryItem.vue
    home/Guide.vue          Dicas de impressão e perguntas frequentes
    AppHeader.vue, AppFooter.vue, AppLogo.vue
    ui/                     Componentes genéricos: Button, Field, Segmented, ColorField, ConfirmDialog, Toaster
  composables/
    useQrStudio.ts          Orquestra o fluxo: formulário → validação → geração → histórico
    useQrImage.ts           Busca a imagem no proxy, confirma que ela decodifica, gerencia object URLs
    useToast.ts, useTheme.ts
  stores/history.ts         Store Pinia do histórico (persistência e validação do que é lido)
  utils/                    Funções puras: codificação de conteúdo, contraste, armazenamento, erros, arquivos
server/api/qr.get.ts        Proxy para o goQR.me
shared/
  types/                    Tipos usados pelo app e pelo servidor (QrOptions, QrHistoryItem…)
  utils/qr.ts               Validação e montagem de URL, compartilhadas entre cliente e servidor
tests/qr.test.ts            Testes unitários das regras puras
```

### Decisões técnicas

- **Proxy em `server/api/qr`** em vez de chamar a API direto do navegador. A API do goQR.me não sinaliza erros de forma confiável (veja abaixo), então o servidor é a fronteira de confiança. Ele valida os parâmetros, aplica timeout e confere a resposta. A mesma URL serve de cache HTTP para as miniaturas do histórico (`Cache-Control: immutable`, já que as mesmas opções geram sempre a mesma imagem).
- **Validação única em `shared/`**. A função `validateQrOptions` roda no navegador, para dar feedback imediato, e no servidor, para segurança. Ela também revalida o histórico lido do `localStorage`. O diretório `shared/` do Nuxt 4 faz o auto-import nos dois contextos.
- **A geração só conta como concluída quando a imagem decodifica de fato.** O cliente baixa o arquivo como `Blob` e chama `HTMLImageElement.decode()` antes de exibir. O mesmo blob alimenta a pré-visualização e o download, então o arquivo baixado é exatamente o exibido, sem um segundo request.
- **Somente a requisição mais recente atualiza o estado**, então cliques rápidos nunca exibem uma imagem antiga. Object URLs antigos são revogados.
- **Componentes só renderizam e emitem eventos.** As regras ficam em funções puras (`utils/`, `shared/utils/`), testadas sem montar o Nuxt. O fluxo fica num composable, e o estado persistente numa store Pinia.
- **Sem bibliotecas de UI.** O CSS é próprio, com tokens em variáveis para os temas claro e escuro. Os únicos extras são `lucide-vue-next` para ícones e a fonte Inter via Fontsource, servida localmente sem CDN. O visual é clean e reaproveita a linguagem do app Habitual Fit (títulos pesados, rótulos de seção em caixa alta, cartões com cantos grandes, controles e botões em pílula, botões de ícone redondos), com paleta própria: fundo cinza-claro, cartões brancos, tinta quase preta e um único laranja como cor primária.
- **Imagem Docker multi-stage**:
  - `deps` instala as dependências com `bun install --frozen-lockfile`;
  - `build` roda `nuxt build` com o preset `bun` do Nitro;
  - `runtime` parte de `oven/bun:1.5-alpine` e copia apenas `.output/` (cerca de 4 MB), sem código-fonte nem `node_modules`;
  - o processo roda como usuário não-root `bun`, com `HEALTHCHECK`;
  - o estágio `dev` atende o `docker compose up`.
- **`bun.lock` versionado** (o `.gitignore` original o ignorava), para o build da imagem ser reproduzível.

## Integração com o goQR.me

Endpoint: `GET https://api.qrserver.com/v1/create-qr-code/`. Parâmetros enviados:

| Opção do app | Parâmetro | Observação |
| --- | --- | --- |
| Conteúdo | `data` | URL-encoded, UTF-8 |
| Tamanho | `size=NxN` | 10–1000 |
| Cor do código / fundo | `color`, `bgcolor` | Hexadecimal de 6 dígitos |
| Formato | `format` | `png`, `svg`, `jpeg`, `gif` |
| Correção de erros | `ecc` | `L`, `M`, `Q`, `H` |
| — | `qzone=2`, `margin=0` | Margem de silêncio em módulos. Funciona também no SVG, ao contrário de `margin`. |

O comportamento real da API foi medido antes da implementação, e isso orientou o proxy:

- Parâmetros inválidos, como tamanho 2000 ou formato `GIF` em maiúsculas, **não geram erro**: a API responde `200` com os valores padrão. Por isso o proxy rejeita esses casos com `422` e uma mensagem por campo.
- Conteúdo acima da capacidade **também responde `200`, mas com uma imagem de erro** no lugar do QR Code, sem nenhum header que permita detectar o caso. A capacidade foi medida por busca binária contra a API: **L 2938, M 2319, Q 1655, H 1268 bytes UTF-8**. O app valida esse limite e mostra o consumo durante a digitação.
- Sem `data`, a API responde `400` em `text/plain`.

O proxy traduz as falhas em códigos e mensagens que a interface exibe:

| Situação | HTTP | Código |
| --- | --- | --- |
| Parâmetro inválido | 422 | `INVALID_OPTIONS` (com a lista de campos) |
| API não respondeu a tempo | 504 | `UPSTREAM_TIMEOUT` |
| Falha de conexão/DNS | 502 | `UPSTREAM_UNREACHABLE` |
| API respondeu com status não-2xx | 502 | `UPSTREAM_ERROR` |
| Content-Type diferente do formato pedido ou corpo vazio | 502 | `UPSTREAM_INVALID_RESPONSE` |

No navegador, também são tratados o servidor inacessível, o timeout do cliente (15 s) e a imagem que não decodifica.

## Testes realizados

- **Unitários** (`bun test`, 16 testes): validação de opções, limites de capacidade, normalização de cores, montagem da URL, codificação de Wi-Fi e vCard, validação de formulários, contraste e nomes de arquivo.
- **`nuxt typecheck` e `eslint`** sem erros.
- **Imagem Docker** construída do zero (`--no-cache`) e executada com os comandos acima. Confirmado:
  - o servidor escuta em `0.0.0.0:3000`;
  - o healthcheck fica `healthy`;
  - o processo roda como usuário não-root.
- **Navegador (Playwright), contra o container**:
  - geração dos quatro tipos de conteúdo e de todos os formatos;
  - downloads de SVG e JPEG verificados;
  - histórico: persistência após recarregar, seleção, exclusão e limpeza com confirmação;
  - `localStorage` corrompido;
  - link compartilhado;
  - tema escuro;
  - layout de 390 px sem rolagem horizontal;
  - nenhum erro no console além dos esperados.
- **Erros de upstream** simulados apontando `NUXT_QR_API_BASE_URL` para um host que não responde (504), um domínio inexistente (502) e um caminho inválido (502).
- **Leitura real dos QR Codes** gerados, decodificados com ZXing: conteúdo idêntico ao enviado para Wi-Fi com acentos, vCard, JPEG colorido de 150 px, GIF com `€ 日本` e o limite de 1268 bytes em ECC H.

## Limitações conhecidas

- **EPS não é oferecido.** A API suporta, mas navegadores não conseguem pré-visualizar EPS.
- **O limite de tamanho é 1000 para todos os formatos.** No SVG, a API aceitaria valores maiores, mas como o arquivo é vetorial isso não muda a qualidade.
- **O histórico vale só para o navegador em uso** (`localStorage`), como pede o enunciado. Não há sincronização entre dispositivos.
- **O limite de capacidade é conservador para conteúdo só numérico ou alfanumérico.** Ele vale para o modo byte, porque a API decide o modo de codificação.
- **A geração depende da disponibilidade do goQR.me.** Quando a API falha, o app informa o erro e oferece "Tentar novamente".
