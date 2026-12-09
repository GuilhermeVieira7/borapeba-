import type { NewsItem } from "@/types";
import { IMG } from "./images";

export const NEWS: NewsItem[] = [
  {
    id: "roteiro-orla",
    label: "Roteiro",
    title: "Um sábado inteiro na orla, do almoço ao último drink",
    excerpt: "Montamos um roteiro para quem quer aproveitar o Beira Rio sem pegar o carro.",
    image: IMG.festivalSunset,
    href: "/explorar?categoria=gastronomia",
  },
  {
    id: "offline",
    label: "Novidade no app",
    title: "A agenda agora abre mesmo sem internet",
    excerpt: "Instale o Bora Peba na tela inicial e consulte eventos salvos quando o sinal cair.",
    image: IMG.friends,
    href: "/perfil",
  },
  {
    id: "gratuitos",
    label: "Seleção",
    title: "Doze programas gratuitos para o fim do ano",
    excerpt: "Cinema ao ar livre, sarau, oficinas para crianças e muito mais sem gastar nada.",
    image: IMG.audience,
    href: "/explorar?categoria=gratuitos",
  },
  {
    id: "privacidade",
    label: "Privacidade",
    title: "Você no controle: como o Bora Peba trata seus dados",
    excerpt: "Localização e câmera são opcionais e nada sai do seu aparelho. Entenda como funciona.",
    image: IMG.conference,
    href: "/privacidade",
  },
];
