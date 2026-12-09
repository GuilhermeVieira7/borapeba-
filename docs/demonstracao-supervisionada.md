# Demonstração supervisionada

Módulo opcional do Bora Peba para uma **atividade controlada de segurança da informação**, em que
participantes **informados e de acordo** autorizam, de forma explícita, a captura e a transmissão dos
próprios dados ao professor responsável. É o complemento prático da
[atividade de conscientização](fluxo-educacional.md): lá nada sai do aparelho; aqui os dados são enviados,
sempre com consentimento específico, para serem discutidos no painel do professor e apagados ao final.

> **Uso autorizado e supervisionado.** Este módulo só deve ser usado em treinamentos com participantes que
> foram informados antes e concordaram em participar. Não é um recurso do produto para o público.

## Diferença entre os dois módulos

| | `/treinamento` (conscientização) | `/demonstracao` (supervisionada) |
| --- | --- | --- |
| Dados saem do aparelho? | Nunca | Só após consentimento específico de transmissão |
| Quem vê | A própria pessoa | O professor, em painel autenticado |
| Armazenamento | Nenhum (memória do navegador) | Redis privado e temporário, com expiração automática |
| Objetivo | Mostrar quanto se entrega sem perceber | Demonstrar, com consentimento, o que um serviço poderia coletar |

## Fluxo do participante (`/demonstracao`)

1. **Código + autorizações.** A pessoa digita o código da atividade (ou abre o link do professor com
   `?codigo=...`), escolhe modo real ou fictício e marca as autorizações. A de **transmissão ao professor é
   obrigatória**; câmera e localização são opcionais e independentes.
2. **Câmera (se autorizada).** A câmera só liga ao tocar em "Ativar câmera". Então aparece uma **contagem
   regressiva visível de 3 segundos** e uma foto é capturada automaticamente. A câmera é **desligada logo após
   a captura**. Dá para repetir, seguir sem foto ou cancelar durante a contagem.
3. **Localização (se autorizada).** Leitura única ao tocar em "Compartilhar localização".
4. **Revisão.** A pessoa vê **a foto e a localização exatas** que serão enviadas. **Nada sai do aparelho antes
   deste ponto.** Só o toque em "Enviar ao professor" transmite.
5. **Confirmação.** Mensagem de sucesso, horário de expiração e um botão para **apagar o próprio envio na
   hora** (com um token de exclusão que fica apenas no navegador da pessoa).

### Modo de simulação

No modo fictício, nenhuma permissão é pedida: uma imagem ilustrada e uma posição simulada de Parauapebas são
enviadas, marcadas como **Simulado** em todo o painel. Serve para grupos grandes, ambientes públicos ou para
demonstrar o painel sem dados reais.

## Painel do professor (`/demonstracao/painel`)

Acesso **restrito por autenticação**. Mostra, com **atualização automática** (a cada 5 segundos, com botão para
pausar):

- Quantidade de participantes e contadores de foto, localização e permissões.
- **Mapa interativo** (Leaflet + OpenStreetMap) com cada localização e seu raio de precisão.
- Cada envio: **foto** (via rota autenticada, nunca pública), **localização** com coordenadas e precisão,
  **data e horário** de envio e de captura, **permissões concedidas e recusadas** (distinguindo recusa no app,
  bloqueio no navegador, indisponível e simulado) e selos **Dado real** / **Simulado**.

O professor pode **iniciar** uma atividade (gera o código; apaga a anterior), **apagar um envio** individual e
**encerrar a atividade apagando imediatamente** todas as fotos, localizações e registros.

## Armazenamento, privacidade e exclusão

- **Privado e temporário.** Em produção os dados ficam em **Redis** (REST). Cada chave recebe expiração
  (`EXPIREAT`) igual ao fim da atividade, então **o próprio banco apaga tudo automaticamente**, mesmo que
  ninguém abra o painel de novo.
- **Fotos nunca são públicas.** Não existe URL direta. A imagem só é servida pela rota
  `/api/demonstracao/professor/fotos/[id]`, que exige o cookie de sessão do professor e responde com
  `Cache-Control: no-store`.
- **Exclusão imediata.** Botão do participante (apaga o próprio envio), botão de apagar envio no painel e botão
  "Encerrar e apagar dados".
- **Exclusão automática.** Pelo TTL do Redis; o painel também ignora atividades já vencidas.
- **Consentimento verificado no servidor.** Um envio sem a autorização de transmissão é recusado; foto ou
  localização só são aceitas com a autorização correspondente. Nada é capturado de forma oculta.
- **Proteções.** Cookie de sessão `HttpOnly`/`Secure`/`SameSite=Strict` assinado por HMAC; verificação de
  `Origin` (anti-CSRF) nas rotas que alteram dados; limites de tentativa por origem; validação estrita da foto
  (JPEG, até 350 KB) e das coordenadas. A CSP geral do app continua `connect-src 'self'`; o host do
  OpenStreetMap é liberado **apenas** na rota do painel.

## Configuração (Vercel)

Defina as variáveis de ambiente no projeto da Vercel:

| Variável | Para quê |
| --- | --- |
| `KV_REST_API_URL` e `KV_REST_API_TOKEN` | Redis REST. O **Upstash for Redis** do Marketplace da Vercel cria essas duas variáveis automaticamente. (Também aceita `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`.) |
| `PROFESSOR_SENHA` | Senha do painel. **Mínimo de 12 caracteres.** Sem ela, o painel fica bloqueado. |
| `PROFESSOR_SESSAO_SEGREDO` | Segredo para assinar a sessão. **Mínimo de 32 caracteres** (ex.: `openssl rand -base64 48`). |
| `PROFESSOR_USUARIO` | Opcional. Usuário do painel (padrão: `professor`). |

Passos:

1. No projeto da Vercel, abra **Storage → Marketplace** e adicione **Upstash for Redis**. As variáveis
   `KV_REST_API_URL` e `KV_REST_API_TOKEN` são criadas sozinhas.
2. Em **Settings → Environment Variables**, defina `PROFESSOR_SENHA` e `PROFESSOR_SESSAO_SEGREDO` (e, se quiser,
   `PROFESSOR_USUARIO`).
3. Publique. Sem Redis configurado, a demonstração fica **desativada em produção** (as rotas respondem que o
   armazenamento não está configurado) — de propósito, para nunca usar um armazenamento não apagável.

**Desenvolvimento local:** sem Redis, o módulo usa a memória do processo (apaga ao reiniciar). Para ligar o
painel localmente, defina `PROFESSOR_SENHA` e `PROFESSOR_SESSAO_SEGREDO`. Para forçar a memória fora de
desenvolvimento, use `DEMO_ALLOW_MEMORY_STORE=1` (não recomendado em produção serverless).

## Roteiro sugerido

1. Abra `/demonstracao/painel`, entre e **inicie uma atividade**. Copie o link e compartilhe o código.
2. Peça que o grupo abra `/demonstracao`, leia as autorizações e participe (no modo combinado).
3. Acompanhe os envios chegando no painel e no mapa.
4. Conduza a conversa: o que a precisão da localização revela? Um app de eventos precisa de uma selfie? O que
   foi entregue a um simples "código de atividade"?
5. Ao final, toque em **"Encerrar e apagar dados"** e oriente quem usou dados reais a revogar as permissões do
   site (guia em `/treinamento/conscientizacao`).
