# Bora Peba

**Sua cidade. Suas experiências.**

Plataforma de descoberta de eventos, gastronomia, cultura e vida noturna em Parauapebas (PA). O produto é usado também
em atividades **controladas de segurança da informação**, com participantes informados e autorizados:

- [docs/fluxo-educacional.md](docs/fluxo-educacional.md) — conscientização, em que **nada sai do aparelho**.
- [docs/demonstracao-supervisionada.md](docs/demonstracao-supervisionada.md) — demonstração supervisionada, em que o
  participante **autoriza explicitamente** a captura e a transmissão dos dados ao professor, que os vê em um **painel
  autenticado** e os apaga ao final.

> Ambiente demonstrativo: eventos, locais, organizadores e preços são fictícios. Nenhum ingresso é vendido.

## Destaques

- Início com banner rotativo, categorias, experiências, recomendados, programação do fim de semana, gastronomia,
  gratuitos e novidades.
- Explorar com busca sem acento, filtros por categoria, data e preço, ordenação por distância e visualização em mapa.
- Próximos (agenda por dia), Favoritos e Perfil (interesses, notificações, privacidade, permissões).
- Página de evento com galeria, programação, localização aproximada e eventos parecidos.
- **Perto de você**: mapa vetorial próprio, localização real com consentimento, seleção manual de cidade ou posição
  simulada com precisão configurável.
- **Foto de perfil**: captura com área circular, guia de enquadramento, indicador de iluminação, repetir, confirmar e
  cancelar. Modo com imagem demonstrativa.
- **Painel de conscientização** com foto, localização, coordenadas, precisão, navegador, sistema, tela, horários,
  permissões concedidas e recusadas, riscos e guia de revogação por navegador.
- PWA instalável, com ícones próprios, tela de abertura e navegação offline do conteúdo demonstrativo.

## Privacidade por construção

| Requisito | Como é garantido |
| --- | --- |
| Consentimento explícito | Diálogo próprio antes de qualquer pedido do navegador, específico para câmera e localização. |
| Nenhuma captura oculta | A câmera só liga na tela de foto, com indicador "Câmera ativa" visível. |
| Câmera encerrada após o uso | Todas as trilhas são paradas ao capturar, cancelar, sair da tela, ocultar a aba ou desmontar o componente. |
| Nenhuma transmissão | Não há backend para dados pessoais e a CSP usa `connect-src 'self'`, bloqueando envio a outros domínios. |
| Nenhum armazenamento persistente | Estado só em memória (React). Sem cookies, localStorage, sessionStorage ou IndexedDB para dados pessoais. |
| Exclusão ao encerrar | Botão "Encerrar sessão e apagar dados"; fechar ou recarregar a aba também apaga. |
| Sem biometria | Não há detecção de rosto. O indicador de luz usa só a luminância média de um quadro 24×24. |
| Sem rastreadores | Nenhum analytics, pixel ou script de terceiros. Fotos de eventos passam pelo otimizador do próprio site. |
| Uso sem permissões | Toda a agenda funciona escolhendo a cidade. O modo simulado cobre a experiência inteira. |
| Dados reais × simulados | Selos "Dado real", "Simulado" e "Lido sem permissão" em todas as telas relevantes. |
| HTTPS | HSTS e `Permissions-Policy`; câmera e localização exigem contexto seguro e o app avisa quando não houver. |

Cabeçalhos de segurança ficam em [`next.config.ts`](next.config.ts).

## Tecnologias

Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4, componentes no padrão shadcn/ui
(Radix), Lucide React, Framer Motion e fonte Geist.

## Estrutura

```
src/
  app/                    rotas (início, explorar, próximos, favoritos, perfil, evento, perto-de-voce,
                          treinamento, privacidade, offline), manifest, robots e sitemap
  components/
    ui/                   botões, badges, switch, diálogo, skeleton, estados vazios (design system)
    brand/                logotipo
    layout/               cabeçalho, barra inferior, rodapé, aviso offline
    events/               cards, banner, trilhos, categorias, busca, imagem com fallback
    home/ explore/ upcoming/ event/ profile/
    location/             consentimento, cidade, posição simulada, tela "Perto de você"
    camera/               captura de foto
    map/                  mapa vetorial estilizado
    training/             atividade, painel de conscientização, guia de revogação
    pwa/                  registro do service worker e tela de abertura
  hooks/                  useCamera, useGeolocation, useLightLevel, useEvents, useToday, useOnlineStatus...
  providers/              estado da sessão (somente memória)
  data/                   eventos, categorias, novidades e pontos simulados (mock)
  lib/                    formatação, geografia, agenda, leitura do navegador
public/                   sw.js, ícones, imagem demonstrativa, og.png
scripts/generate-icons.mjs
```

Tokens de design (cores, raios, animações) ficam em [`src/app/globals.css`](src/app/globals.css).

## Instalação

Requisitos: Node.js 20.9 ou superior e npm.

```bash
git clone https://github.com/GuilhermeVieira7/borapeba-.git
cd borapeba-
npm install
```

## Execução

```bash
npm run dev        # desenvolvimento em http://localhost:3000
npm run build      # build de produção
npm start          # servidor de produção (o service worker só é registrado aqui)
npm run lint
npm run typecheck
npm run icons      # regenera ícones PWA e imagem de compartilhamento
```

Câmera e localização só funcionam em `https://` ou em `http://localhost`. Para testar no celular pela rede local, use
`next dev --experimental-https` ou um túnel HTTPS.

## Deploy

**Vercel (recomendado)**

1. Importe o repositório na Vercel. O framework é detectado automaticamente.
2. Defina `NEXT_PUBLIC_SITE_URL` com a URL final (por exemplo `https://borapeba.vercel.app`).
3. Publique. HTTPS e HTTP/2 já vêm configurados.

Para usar a **demonstração supervisionada** (`/demonstracao` e o painel `/demonstracao/painel`), configure também o
armazenamento privado (Upstash for Redis, pelo Marketplace da Vercel) e as credenciais do professor. Sem isso, o módulo
fica desativado em produção. O passo a passo das variáveis (`KV_REST_API_URL`, `KV_REST_API_TOKEN`, `PROFESSOR_SENHA`,
`PROFESSOR_SESSAO_SEGREDO`, `PROFESSOR_USUARIO`) está em
[docs/demonstracao-supervisionada.md](docs/demonstracao-supervisionada.md).

**Servidor próprio (Node)**

```bash
npm ci && npm run build
NEXT_PUBLIC_SITE_URL=https://seu-dominio PORT=3000 npm start
```

Coloque um proxy reverso com TLS (Caddy, Nginx ou Traefik) na frente. Sirva sempre por HTTPS: sem ele, câmera e
localização ficam indisponíveis e o PWA não instala.

As fotos de eventos vêm do Unsplash (licença Unsplash) e são buscadas pelo servidor via `/_next/image`. Se o servidor
não tiver acesso a `images.unsplash.com`, os cards exibem um fundo da categoria no lugar da foto.

## Fluxo educacional

Resumo: o participante confirma que foi informado, escolhe dados simulados ou reais, usa o app (região e foto) guiado
por uma barra de treinamento sempre visível e termina no painel "Você sabe quais informações acabou de
disponibilizar?". Detalhes, roteiro para quem conduz e checklist de segurança em
[docs/fluxo-educacional.md](docs/fluxo-educacional.md).
