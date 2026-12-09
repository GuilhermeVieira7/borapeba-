/**
 * Fotografias de banco de imagens livre (Unsplash License).
 * Servidas pelo otimizador do Next.js (/_next/image): o navegador da pessoa
 * não faz requisições a domínios de terceiros.
 */
const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;

export const IMG = {
  concertLights: unsplash("1470229722913-7c0e2dbbafd3"),
  festivalCrowd: unsplash("1501281668745-f7f57925c3b4"),
  concertStage: unsplash("1514525253161-7a46d19cd819"),
  singer: unsplash("1493225457124-a3eb161ffa5f"),
  crowdHands: unsplash("1540039155733-5bb30b53aa14"),
  festivalSunset: unsplash("1506157786151-b8491531f063"),
  concertBlue: unsplash("1429962714451-bb934ecdc4ec"),
  partyLights: unsplash("1533174072545-7a4b6ad7a6c3"),
  confetti: unsplash("1492684223066-81342ee5ff30"),
  foodTable: unsplash("1504674900247-0877df9cc836"),
  restaurant: unsplash("1414235077428-338989a2e8c0"),
  restaurantInterior: unsplash("1517248135467-4c7edcad34c4"),
  diningRoom: unsplash("1555396273-367ea4eb4db5"),
  bowl: unsplash("1546069901-ba9599a7e63c"),
  pizza: unsplash("1565299624946-b28f40a0ae38"),
  hiking: unsplash("1551632811-561732d1e306"),
  running: unsplash("1461896836934-ffe607ba8211"),
  cycling: unsplash("1517649763962-0c623066013b"),
  soccer: unsplash("1574629810360-7efbbe195018"),
  field: unsplash("1459865264687-595d652de67e"),
  bar: unsplash("1514933651103-005eec06c04b"),
  cocktail: unsplash("1566417713940-fe7c737a9ef2"),
  barCounter: unsplash("1572116469696-31de0f17cc34"),
  theater: unsplash("1503095396549-807759245b35"),
  painting: unsplash("1460661419201-fd4cecdf8a8b"),
  friends: unsplash("1511632765486-a01980e01a18"),
  conference: unsplash("1475721027785-f74eccf877e2"),
  audience: unsplash("1540575467063-178a50c2df87"),
  networking: unsplash("1515187029135-18ee286d815b"),
} as const;
