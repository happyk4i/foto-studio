/** Foto demo (Unsplash, lisensi bebas) — pengganti sementara sampai foto asli diunggah. */
const photo = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const IMG = {
  hero: photo("1591604466107-ec97de577aff", 1200),
  studio: photo("1524758631624-e2822e304c36", 1200),
  prewedding: photo("1583939003579-730e3918a45a", 1000),
  graduation: photo("1541339907198-e08756dedf3f", 1000),
  family: photo("1609220136736-443140cffec6", 1000),
  product: photo("1560393464-5c69a73c5770", 1000),
  print: photo("1516035069371-29a1b244cc32", 1000),
};
