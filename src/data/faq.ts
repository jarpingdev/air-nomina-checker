export type FaqCategory = 'privacidad' | 'pdf' | 'convenio' | 'abril' | 'ss_irpf';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  reference?: string;
}

export interface VideoChapter {
  time: number;
  label: string;
  timeText: string;
}

export interface VideoGuide {
  id: string;
  title: string;
  duration: string;
  description: string;
  src: string;
  available: boolean;
  chapters: VideoChapter[];
}

export const FAQ_CATEGORIES: Record<FaqCategory, string> = {
  privacidad: 'Privacidad y seguridad',
  pdf: 'Lectura del PDF',
  convenio: 'Convenio y atrasos',
  abril: 'Efecto Abril',
  ss_irpf: 'Seguridad Social e IRPF',
};

export const VIDEO_GUIDES: VideoGuide[] = [
  {
    id: 'guia-completa',
    title: 'Videoguía completa de AIR Nómina Checker',
    duration: '2:39',
    description:
      'Explicación completa con voz en español de todos los apartados: privacidad, auditoría PDF, claves SAP, informe anonimizado, Simulador 2027, Efecto Abril y Tablas 2026.',
    src: './videos/guia-completa.mp4?v=2',
    available: true,
    chapters: [
      { time: 0.0, timeText: '0:00', label: '1. Bienvenida y normativa vigente' },
      { time: 14.4, timeText: '0:14', label: '2. Privacidad local y carga del PDF' },
      { time: 37.7, timeText: '0:38', label: '3. Auditoría automática y semáforo' },
      { time: 61.0, timeText: '1:01', label: '4. Explicador de claves SAP y avisos' },
      { time: 83.8, timeText: '1:24', label: '5. Informe anonimizado para RR. HH.' },
      { time: 101.9, timeText: '1:42', label: '6. Simulador 2027 y cambio de nivel' },
      { time: 119.1, timeText: '1:59', label: '7. Calculadora del Efecto Abril' },
      { time: 137.5, timeText: '2:17', label: '8. Tablas 2026, claves y tema visual' },
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'priv-1',
    category: 'privacidad',
    question: '¿Mi nómina se sube a algún servidor o la ve alguien?',
    answer:
      'No. Todo el análisis del PDF se ejecuta al 100 % en la memoria de tu propio navegador. La aplicación no tiene servidor ni base de datos externa y aplica una política de seguridad (CSP) que bloquea envíos a terceros. Puedes comprobarlo activando el modo avión antes de arrastrar tu PDF.',
  },
  {
    id: 'priv-2',
    category: 'privacidad',
    question: '¿Qué incluye el botón «Copiar informe anonimizado»?',
    answer:
      'Genera un resumen en texto con tus importes, comprobaciones y avisos eliminando tu nombre, DNI, IBAN, N.º de Seguridad Social y N.º de empleado, para que puedas consultarlo con RR. HH. o con la representación sindical sin exponer datos personales.',
  },
  {
    id: 'pdf-1',
    category: 'pdf',
    question: '¿Por qué no lee una foto o un PDF escaneado?',
    answer:
      'El comprobador lee el texto y las columnas exactas del recibo oficial de SAP generado por AIR. Si haces una foto con el móvil o escaneas un papel, el archivo es una imagen sin texto seleccionable. Descarga siempre el PDF original desde el portal del empleado.',
  },
  {
    id: 'pdf-2',
    category: 'pdf',
    question: 'Me sale una clave SAP sin catalogar, ¿es un error en mi nómina?',
    answer:
      'No necesariamente. En AIR existen decenas de claves específicas (permisos, préstamos, retribución flexible, dietas locales, IT...). Que una clave no esté aún en el diccionario solo significa que la app no tiene todavía su texto explicativo; su importe sí se incluye en el cuadre total.',
  },
  {
    id: 'conv-1',
    category: 'convenio',
    question: '¿Por qué me descuentan −4,00 € en «A1 2770 AJUSTE INCR. S.VIDA»?',
    answer:
      'Está pactado en la Disposición Adicional 1ª del VII Convenio Colectivo: para cofinanciar la mejora del seguro de vida colectivo (1 anualidad de salario base), se descuenta 4,00 €/mes en 12 mensualidades sin afectar a tu base de cotización de Seguridad Social.',
    reference: 'Art. 36 y DA 1ª (BOE-A-2025-9799)',
  },
  {
    id: 'conv-2',
    category: 'convenio',
    question: '¿Qué es «A2 2193 IMPORTE A CUENTA» en negativo cuando hay atrasos?',
    answer:
      'Mientras se negociaba la subida salarial de 2026, AIR adelantaba un porcentaje a cuenta cada mes (3 %). Al aplicarse la subida provisional del +5 % con efectos retroactivos, la nómina abona el +5 % en cada concepto y descuenta en A2 2193 lo que ya te adelantó a cuenta. Si hiciste huelga ese mes, comprueba que no te descuenten más de lo que realmente cobraste en su día en A2 2193.',
    reference: 'BOE-A-2026-23241',
  },
  {
    id: 'conv-3',
    category: 'convenio',
    question: '¿Cuándo se regulariza la diferencia entre el IPC a cuenta y el IPC real?',
    answer:
      'En enero o febrero del año siguiente, una vez el INE publica el dato definitivo del IPC interanual de diciembre. La diferencia se abona en un pago único de atrasos (sin topes ni suelos) y se consolida en las tablas del año siguiente.',
    reference: 'Puntos 2.2, 2.3 y 2.4 (BOE-A-2026-23241)',
  },
  {
    id: 'abril-1',
    category: 'abril',
    question: '¿Qué es el «Efecto Abril» y cómo me afecta?',
    answer:
      'A partir de 2028, la subida salarial anual de AIR España deja de aplicarse el 1 de enero y pasa al 1 de abril (ciclo abril–marzo). Las pagas extras de julio y diciembre siguen cobrando la subida completa. Para compensar el desfase de 3 meses se abonó un pago único de 2.000 € brutos en octubre de 2026.',
    reference: 'Punto 2.1 (BOE-A-2026-23241)',
  },
  {
    id: 'ss-1',
    category: 'ss_irpf',
    question: '¿Por qué aparecen líneas con clave «D» que no suman a mi bruto?',
    answer:
      'Las claves D («Solo incide en base computable S.S.») reflejan retribuciones en especie o prorratas de cotización: aportación del 1 % de AIR al Plan de Pensiones (D 3352), seguro médico financiado por la empresa (D 778E/777E), seguro de vida (D 2772), comedor en especie (D 5220) o prorrata de pagas no periódicas (D /34C). No se ingresan en cuenta porque ya las disfrutas en especie o en el plan, pero por ley cotizan a Seguridad Social.',
    reference: 'Art. 147 LGSS · Art. 35 y DT 6ª VII Convenio',
  },
  {
    id: 'ss-2',
    category: 'ss_irpf',
    question: '¿Por qué el tipo de Contingencias Comunes es 4,85 % en 2026 y 4,87 % en 2027?',
    answer:
      'Al tipo clásico del 4,70 % del trabajador se le suma el Mecanismo de Equidad Intergeneracional (MEI), que sube progresivamente cada año: 0,13 % en 2025 (4,83 %), 0,15 % en 2026 (4,85 %) y 0,17 % en 2027 (4,87 %).',
    reference: 'DT 43ª LGSS',
  },
];
