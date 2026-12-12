/**
 * ════════════════════════════════════════════════════════════════════════════
 *  LISTA DE REGALOS — única fuente de verdad del contenido
 * ════════════════════════════════════════════════════════════════════════════
 *
 * Aquí se editan nombres, precios, fotos, enlaces, tallas y prioridades.
 * Los componentes de React leen este archivo; no hace falta tocarlos.
 *
 * El ESTADO de compra NO vive aquí: está en Supabase (tabla gift_status) y se
 * relaciona con cada regalo mediante su `id`.
 *
 * Campos de cada regalo:
 *   id           (obligatorio) Identificador estable en minúsculas-con-guiones.
 *                ¡No lo cambies una vez publicado! Es la clave en la base de datos.
 *   name         (obligatorio) Nombre que se muestra.
 *   description  Descripción breve (o null).
 *   brand        Marca (o null si no está confirmada).
 *   category     id de una categoría de src/data/categories.js.
 *   store        Nombre de la tienda.
 *   price        Precio orientativo en euros (número) o null → «Consultar precio».
 *   priceCheckedAt  Fecha (AAAA-MM-DD) en que se comprobó el precio.
 *   image        Ruta dentro de /public (p. ej. 'images/foto.webp') o null.
 *   note         (opcional) Aviso destacado en la tarjeta (condiciones, exclusiones…).
 *   imageNote    (opcional) Aviso sobre la foto, p. ej. 'Imagen orientativa'
 *                cuando no es la foto exacta del producto.
 *   url          Enlace al producto (si no tiene alternativas).
 *   alternatives Lista de opciones equivalentes; comprar UNA cubre el regalo.
 *                Cada opción: { id, label, url, price, image, store }.
 *   quantity     Unidades solicitadas (debe coincidir con la base de datos).
 *   size         Talla (texto) o null. Si `sizeRequired` es true y size es
 *                null, se muestra «Talla pendiente».
 *   priority     3, 2, 1 o null (sin configurar → no se muestra).
 * ════════════════════════════════════════════════════════════════════════════
 */

/** Fecha de la última revisión manual de precios. */
const CHECKED = '2026-12-12'

export const GIFTS = [
  {
    id: 'tarp-pyrenaik',
    name: 'Tarp Pyrenaik',
    description:
      'Apex Tarp (Founders Edition): tarp ultraligero de unos 670 g, configurable y con accesorios incluidos (piquetas, vientos y bolsas de transporte).',
    brand: 'Pyrenaik',
    category: 'camping',
    store: 'Pyrenaik',
    price: 119,
    priceNote: 'Precio de reserva de lanzamiento',
    priceCheckedAt: CHECKED,
    image: 'images/tarp-pyrenaik.webp',
    url: 'https://pyrenaik.com/#px-details',
    alternatives: [],
    quantity: 1,
    size: null,
    priority: 1,
  },
  {
    id: 'portamazos',
    name: 'Portamazos',
    description:
      'Gamegenic Double Deck Holder 200+ XL en negro: caja para guardar dos mazos de cartas. Me valen hasta 3: se pueden regalar por separado.',
    brand: 'Gamegenic',
    category: 'accesorios',
    store: 'Amazon',
    price: 6.99,
    priceCheckedAt: CHECKED,
    image: 'images/portamazos.webp',
    url: 'https://amzn.eu/d/0e80cXYq',
    alternatives: [],
    quantity: 3,
    size: null,
    priority: 3,
  },
  {
    id: 'mazos-commander-mtg',
    name: 'Mazos Commander MTG',
    description:
      'Cualquier mazo preconstruido de Commander de Magic: The Gathering, de cualquier colección propia de Magic.',
    // Aviso destacado en la tarjeta
    note: 'No valen los mazos de colecciones con licencias externas: Tortugas Ninja, Star Trek, Marvel, Avatar ni ninguna otra IP que no sea de Magic.',
    brand: 'Magic: The Gathering',
    category: 'juegos',
    store: 'Cualquier tienda',
    price: null,
    priceCheckedAt: null,
    image: 'images/mazos-commander-mtg-orientativa.webp',
    imageNote: 'Imagen orientativa',
    url: 'https://www.amazon.es/s?k=mazo+commander+magic+the+gathering',
    alternatives: [],
    quantity: 1,
    size: null,
    priority: null,
  },
  {
    id: 'mochila-forclaz-mt900',
    name: 'Mochila Forclaz MT900 Symbium 50+10 L',
    description: 'Mochila de montaña y trekking de 50 + 10 litros.',
    brand: 'Forclaz',
    category: 'senderismo',
    store: 'Decathlon',
    price: null,
    priceCheckedAt: null,
    image: 'images/mochila-forclaz-mt900.webp',
    url: 'https://www.decathlon.es/es/p/mochila-de-montana-y-trekking-50-10l-hombre-forclaz-mt900-symbium-2/342061/c162c71c392m8751963',
    alternatives: [],
    quantity: 1,
    size: null,
    priority: 2,
  },
  {
    id: 'tarp-solognac',
    name: 'Tarp Solognac 4 × 4 m impermeable',
    description: 'Lona bushcraft y vivac de 4 × 4 m, impermeable, en color caqui.',
    brand: 'Solognac',
    category: 'camping',
    store: 'Decathlon',
    price: null,
    priceCheckedAt: null,
    image: 'images/tarp-solognac.webp',
    url: 'https://www.decathlon.es/es/p/lona-bushcraft-vivac-solognac-tarp-caqui-4x4-m-impermeable/345869/m8796848',
    alternatives: [],
    quantity: 1,
    size: null,
    priority: 2,
  },
  {
    id: 'bastones-mt500',
    name: 'Bastón de senderismo MT500 con puño de corcho',
    description: 'Necesito dos unidades: se pueden regalar por separado.',
    brand: 'Simond',
    category: 'senderismo',
    store: 'Decathlon',
    price: null,
    priceCheckedAt: null,
    image: 'images/bastones-mt500.webp',
    url: 'https://www.decathlon.es/es/p/baston-de-senderismo-con-puno-de-corcho-mt500/374708/c94m8969228',
    alternatives: [],
    quantity: 2,
    size: null,
    priority: 2,
  },
  {
    id: 'abrigo-lana-espiga',
    name: 'Abrigo 3/4 cruzado 100 % lana con espiga',
    description: 'Abrigo cruzado de largo 3/4, en lana con dibujo de espiga.',
    brand: 'Zara',
    category: 'ropa',
    store: 'Zara',
    price: null,
    priceCheckedAt: null,
    // Zara no permite obtener su foto: usamos una imagen libre (Pexels) de un
    // abrigo parecido y lo indicamos con `imageNote`.
    image: 'images/abrigo-lana-espiga-orientativa.webp',
    imageNote: 'Imagen orientativa',
    url: 'https://www.zara.com/es/es/abrigo-cruzado-100-lana--espiga-p06441666.html?v1=577859120',
    alternatives: [],
    quantity: 1,
    size: 'XXL o más',
    sizeRequired: true,
    priority: 3,
  },
  {
    id: 'nike-air-force-1',
    name: 'Mis botines de siempre — Nike Air Force 1',
    description: 'Dos modelos válidos en blanco. Solo necesito uno de los dos.',
    brand: 'Nike',
    category: 'ropa',
    store: 'JD Sports',
    price: 120,
    priceCheckedAt: CHECKED,
    image: 'images/nike-af1-07.webp',
    url: null,
    alternatives: [
      {
        id: 'af1-07',
        label: "Air Force 1 '07",
        url: 'https://www.jdsports.es/product/blanco-nike-air-force-1-07/15958093_jdsportses/',
        price: 120,
        image: 'images/nike-af1-07.webp',
        store: 'JD Sports',
      },
      {
        id: 'af1-07-lv8',
        label: "Air Force 1 '07 LV8",
        url: 'https://www.jdsports.es/product/blanco-nike-air-force-1-07-lv8/19755044_jdsportses/',
        price: 130,
        image: 'images/nike-af1-07-lv8.webp',
        store: 'JD Sports',
      },
    ],
    quantity: 1,
    size: '43',
    sizeRequired: true,
    priority: 3,
  },
  {
    id: 'cuchillo-supervivencia',
    name: 'Cuchillo de supervivencia',
    description: 'Joker Campero CO118: mango de madera de olivo, hoja de 10,5 cm y funda de piel marrón.',
    brand: 'Joker',
    category: 'camping',
    store: 'Amazon',
    price: 97.04,
    priceCheckedAt: CHECKED,
    image: 'images/cuchillo-supervivencia.webp',
    url: 'https://amzn.eu/d/07f43elr',
    alternatives: [],
    quantity: 1,
    size: null,
    priority: 1,
  },
  {
    id: 'new-balance-740',
    name: 'New Balance 740 beige',
    description: 'Zapatilla en tono beige con empeine textil y sintético. Exclusiva de JD Sports.',
    brand: 'New Balance',
    category: 'ropa',
    store: 'JD Sports',
    price: 120,
    priceCheckedAt: CHECKED,
    image: 'images/new-balance-740.webp',
    url: 'https://www.jdsports.es/product/beige-new-balance-740/19768499_jdsportses/',
    alternatives: [],
    quantity: 1,
    size: '43',
    sizeRequired: true,
    priority: 1,
  },
  {
    id: 'manta-confort',
    name: 'Manta de viaje y camping Confort 170 × 140 cm',
    description: 'Manta de viaje para pícnic y camping de 170 × 140 cm.',
    brand: 'Quechua',
    category: 'camping',
    store: 'Decathlon',
    price: null,
    priceCheckedAt: null,
    image: 'images/manta-confort.webp',
    url: 'https://www.decathlon.es/es/p/manta-de-viaje-confort-para-picnic-y-camping-170-x-140-cm/170111/c193m8977684',
    alternatives: [],
    quantity: 1,
    size: null,
    priority: 1,
  },
  {
    id: 'esterilla-forclaz-mt500',
    name: 'Esterilla aislante de trekking Forclaz MT500 195 × 55 cm',
    description: 'Esterilla aislante de trekking de 195 × 55 cm.',
    brand: 'Forclaz',
    category: 'camping',
    store: 'Decathlon',
    price: null,
    priceCheckedAt: null,
    image: 'images/esterilla-forclaz-mt500.webp',
    url: 'https://www.decathlon.es/es/p/esterilla-aislante-de-trekking-195x55cm-forclaz-mt500/306340/c101m8901525',
    alternatives: [],
    quantity: 1,
    size: null,
    priority: 3,
  },
  {
    id: 'aislante-hinchable-mt500',
    name: 'Aislante hinchable Forclaz MT500 Air Isolant XL 195 × 60 cm',
    description: 'Aislante hinchable de trekking, talla XL de 195 × 60 cm.',
    brand: 'Forclaz',
    category: 'camping',
    store: 'Decathlon',
    price: null,
    priceCheckedAt: null,
    image: 'images/aislante-hinchable-mt500.webp',
    url: 'https://www.decathlon.es/es/p/aislante-hinchable-de-trekking-195x60-cm-forclaz-mt500-air-isolant-xl/324600/c221m8853281',
    alternatives: [],
    quantity: 1,
    size: null,
    priority: 2,
  },
  {
    id: 'sierra-nordic-pocket-saw',
    name: 'Sierra plegable Nordic Pocket Saw Fold',
    description: 'Sierra plegable de bolsillo.',
    brand: 'Nordic Pocket Saw',
    category: 'camping',
    store: 'Decathlon',
    price: null,
    priceCheckedAt: null,
    image: 'images/sierra-nordic-pocket-saw.webp',
    url: 'https://www.decathlon.es/es/p/mp/nordic-pocket-saw-fold-sierra-plegable/b95127bc-512c-430b-bc17-6e1edabf6208/c255',
    alternatives: [],
    quantity: 1,
    size: null,
    priority: 2,
  },
]
