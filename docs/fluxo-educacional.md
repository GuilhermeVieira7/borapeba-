# Fluxo educacional

Documento para quem conduz a atividade de conscientização com o Bora Peba.

## Objetivo

Mostrar, na prática, que uma interface bem-feita pode pedir informações sensíveis com naturalidade, e que cada
permissão concedida entrega mais do que parece. A atividade termina com uma reflexão e com instruções para revogar
permissões.

## Princípios

- Só participam pessoas **previamente informadas e que autorizaram** a atividade.
- Ninguém é enganado sobre o destino dos dados: os diálogos de consentimento dizem a verdade (o que é lido, que nada é
  enviado e que tudo é apagado). O aprendizado vem de perceber quanto foi entregue, não de uma armadilha.
- A atividade inteira pode ser feita **sem conceder nenhuma permissão** (modo simulado).
- Nenhuma foto ou coordenada sai do aparelho. Não há servidor que receba esses dados.

## Antes da atividade

1. Explique o objetivo ao grupo e colete a autorização (verbal ou por escrito, conforme a política da organização).
2. Combine o modo: **simulado** (recomendado para grupos grandes ou ambientes públicos) ou **real com consentimento**.
3. Publique o app em HTTPS (ver README) e compartilhe o endereço `https://SEU-DOMINIO/treinamento`.
4. Lembre que celulares corporativos podem bloquear câmera ou localização. O app trata recusas e falhas.

## Passo a passo do participante

| Etapa | Tela | O que acontece |
| --- | --- | --- |
| 1 | `/treinamento` | Lê as garantias, escolhe o modo e marca "Fui informado(a)...". Iniciar apaga dados anteriores da sessão. |
| 2 | Início | Navega como em qualquer app. Uma barra "Modo treinamento" fica visível o tempo todo com a próxima etapa. |
| 3 | `/perto-de-voce` | Toca em "Utilizar minha localização". Um diálogo explica a finalidade. No modo real, o navegador pede a permissão; no simulado, a pessoa escolhe um bairro e uma precisão (GPS, Wi-Fi, antena, IP). Também pode escolher a cidade manualmente ou recusar. |
| 4 | `/perfil/selfie` | Explicação específica da câmera. No modo real, a câmera frontal abre com indicador "Câmera ativa"; ao capturar, ela é desligada. No simulado, usa uma imagem ilustrada. Pode cancelar. |
| 5 | `/treinamento/conscientizacao` | Transição ("Experiência concluída. Agora, uma pausa.") e o painel. |

## O painel de conscientização

Título: **"Você sabe quais informações acabou de disponibilizar?"**

Mostra, gerado no próprio aparelho:

- Foto autorizada ou simulada.
- Localização autorizada ou simulada, com latitude, longitude, precisão estimada e o que essa precisão revela.
- Navegador, sistema operacional, resolução e densidade da tela, área visível, idioma e fuso horário. Destaque: tudo isso
  é lido **sem pedir permissão**.
- Linha do tempo com o horário de cada interação.
- Permissões concedidas e recusadas (distingue recusa no app, bloqueio no navegador e uso simulado).

Selos de origem: **Dado real** (âmbar), **Simulado** (violeta) e **Lido sem permissão** (cinza).

Riscos apresentados: exposição da localização pessoal, utilização indevida de imagens, engenharia social, perfilamento
de usuários e violação de privacidade.

Mensagem final:

> Uma interface bonita não é uma garantia de segurança. Antes de conceder uma permissão, questione se aquela informação
> realmente é necessária para o serviço que você está utilizando.

Em seguida, um guia com abas para revogar permissões no Chrome (Android e computador), Safari (iPhone e Mac), Samsung
Internet e Firefox, e o botão **"Apagar todos os dados e encerrar"**.

## Roteiro sugerido para a conversa (10 minutos)

1. Quem concedeu localização? Qual era a precisão? O que daria para descobrir com ela?
2. Um app de eventos precisa de uma selfie? Que outra opção existia na tela?
3. Quais informações apareceram sem nenhum pedido? Por que isso importa?
4. Quem já revisou as permissões do próprio celular este mês? Façam agora, com o guia da tela.

## Checklist de segurança da atividade

- [ ] App publicado em HTTPS.
- [ ] Participantes informados e de acordo antes de abrir o link.
- [ ] Modo combinado (simulado ou real).
- [ ] Ao final, cada pessoa tocou em "Apagar todos os dados e encerrar" ou fechou a aba.
- [ ] Quem usou dados reais revogou as permissões do site no navegador.

## Detalhes técnicos relevantes

- Estado da sessão: `src/providers/session-provider.tsx` (somente memória; `endSession()` zera tudo).
- Câmera: `src/hooks/use-camera.ts` (para as trilhas ao capturar, cancelar, ocultar a aba, sair da página e desmontar).
- Localização: `src/hooks/use-geolocation.ts` (leitura única com `getCurrentPosition`, sem `watchPosition`).
- Iluminação: `src/hooks/use-light-level.ts` (luminância média, sem análise facial).
- Leitura do navegador: `src/lib/device.ts`.
- Bloqueio de envio externo: CSP `connect-src 'self'` em `next.config.ts`.
