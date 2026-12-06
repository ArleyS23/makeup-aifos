export const productosIniciales = [
  // 1. KITS & COMBOS
  {
    id: "kit-arroz",
    nombre: "Kit de Arroz",
    marca: "Bioaqua",
    categoria: "Kits & Combos",
    precio: 49000,
    precioUnidadTotal: 56000,
    ahorro: 7000,
    descripcion: "Incluye: Jabón facial (100g), Serum esencia (20ml) y Contorno de ojos (20g)",
    items: [
      { nombre: "Jabón facial (100g)", precioCombo: 20000, precioUnidad: 23000 },
      { nombre: "Serum esencia (20ml)", precioCombo: 16000, precioUnidad: 18000 },
      { nombre: "Contorno de ojos (20g)", precioCombo: 13000, precioUnidad: 15000 }
    ],
    stock: 5,
    imagen: "/logo.png"
  },
  {
    id: "kit-centella",
    nombre: "Kit de Centella Asiática",
    marca: "Bioaqua",
    categoria: "Kits & Combos",
    precio: 37500,
    precioUnidadTotal: 43500,
    ahorro: 6000,
    descripcion: "Incluye: Crema facial, Contorno de ojos y Velo facial",
    items: [
      { nombre: "Crema facial", precioCombo: 21000, precioUnidad: 24000 },
      { nombre: "Contorno de ojos", precioCombo: 13000, precioUnidad: 15000 },
      { nombre: "Velo facial", precioCombo: 3500, precioUnidad: 4500 }
    ],
    stock: 5,
    imagen: "/logo.png"
  },
  {
    id: "kit-vitamina-c",
    nombre: "Kit de Vitamina C",
    marca: "Bioaqua",
    categoria: "Kits & Combos",
    precio: 25000,
    precioUnidadTotal: 29500,
    ahorro: 4500,
    descripcion: "Incluye: Contorno de ojos, Hidratante para labios y Velo facial",
    items: [
      { nombre: "Contorno de ojos", precioCombo: 13000, precioUnidad: 15000 },
      { nombre: "Hidratante labios", precioCombo: 8500, precioUnidad: 10000 },
      { nombre: "Velo facial", precioCombo: 3500, precioUnidad: 4500 }
    ],
    stock: 5,
    imagen: "/logo.png"
  },
  {
    id: "kit-acido-hialuronico",
    nombre: "Kit de Ácido Hialurónico",
    marca: "Bioaqua",
    categoria: "Kits & Combos",
    precio: 44500,
    precioUnidadTotal: 51500,
    ahorro: 7000,
    descripcion: "Incluye: Jabón facial (100g), Crema facial y Velo facial",
    items: [
      { nombre: "Jabón facial", precioCombo: 20000, precioUnidad: 23000 },
      { nombre: "Crema facial", precioCombo: 21000, precioUnidad: 24000 },
      { nombre: "Velo facial", precioCombo: 3500, precioUnidad: 4500 }
    ],
    stock: 5,
    imagen: "/logo.png"
  },
  {
    id: "kit-retinol",
    nombre: "Kit de Retinol",
    marca: "Bioaqua",
    categoria: "Kits & Combos",
    precio: 39500,
    precioUnidadTotal: 45500,
    ahorro: 6000,
    descripcion: "Incluye: Jabón facial (100g), Serum (30ml) y Velo facial",
    items: [
      { nombre: "Jabón facial (100g)", precioCombo: 20000, precioUnidad: 23000 },
      { nombre: "Serum (30ml)", precioCombo: 16000, precioUnidad: 18000 },
      { nombre: "Velo facial", precioCombo: 3500, precioUnidad: 4500 }
    ],
    stock: 5,
    imagen: "/logo.png"
  },

  // 2. CUIDADO FACIAL Y CORPORAL
  {
    id: "prod-solar-bioaqua",
    nombre: "Protector Solar SPF 50",
    marca: "Bioaqua",
    categoria: "Cuidado Facial",
    precio: 25000,
    descripcion: "Protege la piel de los rayos UV dañinos",
    stock: 6,
    imagen: "/logo.png"
  },
  {
    id: "mantequilla-vs",
    nombre: "Mantequilla Corporal Glitter",
    marca: "Victoria Secret",
    categoria: "Cuidado Facial",
    precio: 20000,
    descripcion: "165 ml con glitter. Variedades: Sheer Love, Bombshell, Love Spell, Pure Seduction",
    stock: 4,
    imagen: "/logo.png"
  },
  {
    id: "hidratante-miel",
    nombre: "Hidratante de Miel para Labios",
    marca: "Bioaqua",
    categoria: "Cuidado Facial",
    precio: 10000,
    descripcion: "Reparación e hidratación profunda labial",
    stock: 8,
    imagen: "/logo.png"
  },
  {
    id: "cacao-engol",
    nombre: "Mantequilla de Cacao",
    marca: "Engol",
    categoria: "Cuidado Facial",
    precio: 4500,
    descripcion: "Hidratante de labios sin color",
    stock: 10,
    imagen: "/logo.png"
  },
  {
    id: "tonico-rosas",
    nombre: "Tónico de Rosas y Manzanilla",
    marca: "Trendy",
    categoria: "Cuidado Facial",
    precio: 22000,
    descripcion: "Contenido 360 ml",
    stock: 5,
    imagen: "/logo.png"
  },
  {
    id: "aceite-desmaquillante",
    nombre: "Aceite Desmaquillante",
    marca: "Trendy",
    categoria: "Cuidado Facial",
    precio: 16000,
    descripcion: "Contenido 100 ml",
    stock: 4,
    imagen: "/logo.png"
  },
  {
    id: "fijador-retro-face",
    nombre: "Fijador de Maquillaje Retro Face",
    marca: "Trendy",
    categoria: "Cuidado Facial",
    precio: 20000,
    descripcion: "Contenido 110 ml",
    stock: 5,
    imagen: "/logo.png"
  },
  {
    id: "desmaquillante-bifasico",
    nombre: "Desmaquillante Bifásico",
    marca: "Trendy",
    categoria: "Cuidado Facial",
    precio: 20000,
    descripcion: "Fórmula suave para rostro y ojos",
    stock: 4,
    imagen: "/logo.png"
  },
  {
    id: "papel-matificante",
    nombre: "Papel Absorbente Matificante",
    marca: "Karité",
    categoria: "Cuidado Facial",
    precio: 9500,
    descripcion: "100 unidades. Quita grasa sin retirar el maquillaje",
    stock: 6,
    imagen: "/logo.png"
  },
  {
    id: "gel-matificante",
    nombre: "Matificante en Gel Balm Control Grasa",
    marca: "Engol",
    categoria: "Cuidado Facial",
    precio: 15000,
    descripcion: "Control de brillo facial duradero",
    stock: 5,
    imagen: "/logo.png"
  },
  {
    id: "jabon-cejas",
    nombre: "Jabón de Cejas Orgánicas",
    marca: "Karité",
    categoria: "Cuidado Facial",
    precio: 14000,
    descripcion: "Incluye cepillo aplicador",
    stock: 6,
    imagen: "/logo.png"
  },
  {
    id: "shimmer-spray",
    nombre: "Shimmer Spray Glow Up",
    marca: "Ushas",
    categoria: "Cuidado Facial",
    precio: 20000,
    descripcion: "Contenido 180 ml iluminador",
    stock: 4,
    imagen: "/logo.png"
  },

  // 3. VELOS Y MASCARILLAS
  {
    id: "velo-salicilico",
    nombre: "Velo Facial Ácido Salicílico",
    marca: "Bioaqua",
    categoria: "Velos & Mascarillas",
    precio: 4500,
    descripcion: "Control de acné y reducción de rojeces",
    stock: 12,
    imagen: "/logo.png"
  },
  {
    id: "velo-vitamina-c",
    nombre: "Velo Facial Vitamina C",
    marca: "Bioaqua",
    categoria: "Velos & Mascarillas",
    precio: 4500,
    descripcion: "Antioxidante e iluminador",
    stock: 12,
    imagen: "/logo.png"
  },
  {
    id: "velo-hialuronico",
    nombre: "Velo Facial Ácido Hialurónico",
    marca: "Bioaqua",
    categoria: "Velos & Mascarillas",
    precio: 4500,
    descripcion: "Hidratación profunda intensiva",
    stock: 12,
    imagen: "/logo.png"
  },
  {
    id: "velo-retinol",
    nombre: "Velo Facial Retinol",
    marca: "Bioaqua",
    categoria: "Velos & Mascarillas",
    precio: 4500,
    descripcion: "Efecto antiedad y tensor de piel",
    stock: 10,
    imagen: "/logo.png"
  },
  {
    id: "velo-centella",
    nombre: "Velo Facial Centella Asiática",
    marca: "Bioaqua",
    categoria: "Velos & Mascarillas",
    precio: 4500,
    descripcion: "Calmante y reparador de barrera cutánea",
    stock: 10,
    imagen: "/logo.png"
  },
  {
    id: "velo-pepino",
    nombre: "Velo Facial Pepino",
    marca: "Bioaqua",
    categoria: "Velos & Mascarillas",
    precio: 4500,
    descripcion: "Contenido 25g hidratante y fresco",
    stock: 10,
    imagen: "/logo.png"
  },
  {
    id: "velo-nicotinamida",
    nombre: "Velo Facial Nicotinamida",
    marca: "Bioaqua",
    categoria: "Velos & Mascarillas",
    precio: 4500,
    descripcion: "Tono uniforme y luminosidad",
    stock: 10,
    imagen: "/logo.png"
  },
  {
    id: "velo-arandanos",
    nombre: "Velo Facial Arándanos",
    marca: "Bioaqua",
    categoria: "Velos & Mascarillas",
    precio: 4500,
    descripcion: "Antioxidante con colágeno (25g)",
    stock: 10,
    imagen: "/logo.png"
  },
  {
    id: "velo-arroz",
    nombre: "Velo Facial Arroz",
    marca: "Bioaqua",
    categoria: "Velos & Mascarillas",
    precio: 4500,
    descripcion: "Nutrición y textura suave",
    stock: 10,
    imagen: "/logo.png"
  },
  {
    id: "velo-hialuronico-b5",
    nombre: "Velo Ácido Hialurónico + Vitamina B5",
    marca: "Bioaqua",
    categoria: "Velos & Mascarillas",
    precio: 4500,
    descripcion: "Reparación intensiva de piel seca",
    stock: 8,
    imagen: "/logo.png"
  },
  {
    id: "velo-colageno",
    nombre: "Velo Facial Colágeno",
    marca: "Bioaqua",
    categoria: "Velos & Mascarillas",
    precio: 4500,
    descripcion: "Firmeza y elasticidad",
    stock: 10,
    imagen: "/logo.png"
  },
  {
    id: "velo-camelias",
    nombre: "Velo Facial Camelias",
    marca: "Bioaqua",
    categoria: "Velos & Mascarillas",
    precio: 4500,
    descripcion: "Nutrición botánica delicada",
    stock: 8,
    imagen: "/logo.png"
  },
  {
    id: "velo-minnie",
    nombre: "Velo Facial Minnie",
    marca: "Aifos",
    categoria: "Velos & Mascarillas",
    precio: 5500,
    descripcion: "Edición especial hidratante",
    stock: 6,
    imagen: "/logo.png"
  },
  {
    id: "mascarilla-puntos-negros-3p",
    nombre: "Mascarilla 3 Pasos Puntos Negros",
    marca: "Bioaqua",
    categoria: "Velos & Mascarillas",
    precio: 4500,
    descripcion: "Limpieza profunda para nariz",
    stock: 10,
    imagen: "/logo.png"
  },
  {
    id: "colageno-labios",
    nombre: "Colágeno para Labios",
    marca: "Bioaqua",
    categoria: "Velos & Mascarillas",
    precio: 3000,
    descripcion: "Hidratación y reparación de labios",
    stock: 15,
    imagen: "/logo.png"
  },
  {
    id: "colageno-ojeras",
    nombre: "Colágeno para Ojeras",
    marca: "Bioaqua",
    categoria: "Velos & Mascarillas",
    precio: 3000,
    descripcion: "Reduce aspecto de ojeras y fatiga",
    stock: 15,
    imagen: "/logo.png"
  },
  {
    id: "colageno-labios-vitc",
    nombre: "Colágeno Labios Vitamina C",
    marca: "Bioaqua",
    categoria: "Velos & Mascarillas",
    precio: 3000,
    descripcion: "Antioxidante para labios",
    stock: 12,
    imagen: "/logo.png"
  },
  {
    id: "colageno-ojeras-vitc",
    nombre: "Colágeno Ojeras Vitamina C",
    marca: "Bioaqua",
    categoria: "Velos & Mascarillas",
    precio: 3000,
    descripcion: "Ilumina y reduce ojeras",
    stock: 12,
    imagen: "/logo.png"
  },
  {
    id: "colageno-labios-miel",
    nombre: "Colágeno Labios de Miel",
    marca: "Bioaqua",
    categoria: "Velos & Mascarillas",
    precio: 3000,
    descripcion: "Nutrición suave de miel",
    stock: 12,
    imagen: "/logo.png"
  },

  // 4. PARCHES ANTIACNÉ
  {
    id: "parches-karite",
    nombre: "Parches AC Mild Antiacné",
    marca: "Karité",
    categoria: "Parches Antiacné",
    precio: 8000,
    descripcion: "24 unidades de 3 tamaños diferentes",
    stock: 8,
    imagen: "/logo.png"
  },
  {
    id: "parches-panda",
    nombre: "Parches Antiacné Osos Panda",
    marca: "Acne Patch",
    categoria: "Parches Antiacné",
    precio: 7000,
    descripcion: "40 unidades de 2 tamaños",
    stock: 6,
    imagen: "/logo.png"
  },
  {
    id: "parches-figuras",
    nombre: "Parches Antiacné Figuras Surtidas",
    marca: "Acne Patch",
    categoria: "Parches Antiacné",
    precio: 6500,
    descripcion: "24 unidades decorativas",
    stock: 6,
    imagen: "/logo.png"
  },
  {
    id: "parches-huellitas",
    nombre: "Parches Antiacné Huellitas",
    marca: "Acne Patch",
    categoria: "Parches Antiacné",
    precio: 6500,
    descripcion: "24 unidades",
    stock: 6,
    imagen: "/logo.png"
  },
  {
    id: "parches-flores",
    nombre: "Parches Antiacné Flores",
    marca: "Acne Patch",
    categoria: "Parches Antiacné",
    precio: 6500,
    descripcion: "24 unidades",
    stock: 6,
    imagen: "/logo.png"
  },
  {
    id: "parches-animalitos",
    nombre: "Parches Antiacné Animalitos",
    marca: "Acne Patch",
    categoria: "Parches Antiacné",
    precio: 6500,
    descripcion: "24 unidades",
    stock: 6,
    imagen: "/logo.png"
  },

  // 5. ACCESORIOS Y HERRAMIENTAS
  {
    id: "gemas-brillantes",
    nombre: "Cartón Gemas Brillantes",
    marca: "Aifos",
    categoria: "Accesorios & Gemas",
    precio: 6500,
    descripcion: "165 gemas faciales y uñas. Negro, morado, tornasol",
    stock: 8,
    imagen: "/logo.png"
  },
  {
    id: "gemas-corazon",
    nombre: "Cartón Gemas Corazón",
    marca: "Aifos",
    categoria: "Accesorios & Gemas",
    precio: 8500,
    descripcion: "88 gemas faciales en forma de corazón",
    stock: 5,
    imagen: "/logo.png"
  },
  {
    id: "gemas-ojos-engol",
    nombre: "Cartón Gemas Ojos",
    marca: "Engol",
    categoria: "Accesorios & Gemas",
    precio: 4200,
    descripcion: "104 gemas en 3 tamaños (blanco y plateado)",
    stock: 7,
    imagen: "/logo.png"
  },
  {
    id: "gemas-alice-story",
    nombre: "Gemas Faciales Alice Story",
    marca: "Alice Story",
    categoria: "Accesorios & Gemas",
    precio: 7000,
    descripcion: "768 gemas para ojos (blanco y plateado)",
    stock: 6,
    imagen: "/logo.png"
  },
  {
    id: "pomos-engol",
    nombre: "Pomitos Desmaquillantes",
    marca: "Engol",
    categoria: "Accesorios & Gemas",
    precio: 14000,
    descripcion: "100 unidades en algodón puro",
    stock: 8,
    imagen: "/logo.png"
  },
  {
    id: "panitos-mini",
    nombre: "Pañitos Húmedos Mini Wipes",
    marca: "Mini Wipes",
    categoria: "Accesorios & Gemas",
    precio: 4000,
    descripcion: "Diseño Stitch o Snoopy",
    stock: 12,
    imagen: "/logo.png"
  },
  {
    id: "limpiador-brochas-oso",
    nombre: "Limpiador de Brochas Oso",
    marca: "Aifos",
    categoria: "Accesorios & Gemas",
    precio: 14000,
    descripcion: "Accesorio doble: limpieza en seco y con jabón",
    stock: 5,
    imagen: "/logo.png"
  },
  {
    id: "tajalapiz-pg",
    nombre: "Tajalápiz Cosmético Doble",
    marca: "PG",
    categoria: "Accesorios & Gemas",
    precio: 8000,
    descripcion: "Doble servicio para lápices delgados y gruesos",
    stock: 6,
    imagen: "/logo.png"
  },
  {
    id: "encrespador-engol",
    nombre: "Encrespador de Pestañas",
    marca: "Engol",
    categoria: "Accesorios & Gemas",
    precio: 9000,
    descripcion: "Incluye repuesto de silicona",
    stock: 6,
    imagen: "/logo.png"
  },
  {
    id: "mona-satin",
    nombre: "Moña de Satín para el Cabello",
    marca: "Aifos",
    categoria: "Accesorios & Gemas",
    precio: 5000,
    descripcion: "Colores: blanca, rosada, beige, café, negra, roja, lila, caramelo",
    stock: 15,
    imagen: "/logo.png"
  },
  {
    id: "balaca-puffy",
    nombre: "Balaca Puffy Skin Care",
    marca: "Aifos",
    categoria: "Accesorios & Gemas",
    precio: 12000,
    descripcion: "Suave balaca acolchada lila / rosada",
    stock: 7,
    imagen: "/logo.png"
  },
  {
    id: "balaca-mono-engol",
    nombre: "Balaca Maquillaje con Moño",
    marca: "Engol",
    categoria: "Accesorios & Gemas",
    precio: 9500,
    descripcion: "Fucsia, beige, lila o gris",
    stock: 8,
    imagen: "/logo.png"
  },
  {
    id: "guasha-facial",
    nombre: "Gua Sha Facial Masajeador",
    marca: "Sweet Beauty",
    categoria: "Accesorios & Gemas",
    precio: 3000,
    descripcion: "Ideal para masajes faciales y desinflamar",
    stock: 10,
    imagen: "/logo.png"
  }
];