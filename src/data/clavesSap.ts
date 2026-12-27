export interface ClaveSapInfo {
  codigo: string;
  titulo: string;
  categoria: string;
  explicacion: string;
  referenciaConvenio: string;
  /** Campo en PlusesTabla contra el que validar la tasa unitaria (si aplica) */
  plusKey?: string;
}

export const CLAVES_SAP: Record<string, ClaveSapInfo> = {
  '0080': {
    codigo: '0080',
    titulo: 'Salario Base',
    categoria: 'Percepción salarial fija',
    explicacion:
      'Retribución fija mensual correspondiente a tu Banda y Nivel/Subnivel en 14 pagas. Cuando aparece con fecha de origen de meses anteriores, corresponde a los atrasos por revisión salarial.',
    referenciaConvenio: 'Art. 17 y Anexo I (VII Convenio) · Punto 2.6 BOE-A-2026-23241',
  },
  '2770': {
    codigo: '2770',
    titulo: 'Ajuste Incremento Seguro de Vida',
    categoria: 'Ajuste retributivo (beneficio convenio)',
    explicacion:
      'Descuento fijo de 4,00 €/mes (en 12 mensualidades) pactado en convenio para cofinanciar la mejora del seguro de vida colectivo (capital de 1 anualidad de salario base). No reduce la base de Seguridad Social.',
    referenciaConvenio: 'Art. 36 y Disposición Adicional 1ª (VII Convenio)',
  },
  '2193': {
    codigo: '2193',
    titulo: 'Importe a Cuenta (Revisión Salarial)',
    categoria: 'Anticipo / regularización salarial',
    explicacion:
      'Cantidad adelantada a cuenta de la subida salarial mientras se negociaba el convenio (ej. 3 % a cuenta en 2026). Al liquidarse la subida definitiva/provisional (+5 %), aparece en negativo para compensar lo ya adelantado en meses anteriores.',
    referenciaConvenio: 'Disposición Adicional 1ª · Acuerdo BOE-A-2026-23241',
  },
  '5200': {
    codigo: '5200',
    titulo: 'Plus Doble Turno',
    categoria: 'Plus de puesto de trabajo',
    explicacion:
      'Complemento por cada hora efectivamente trabajada en régimen de doble turno rotativo (mañana/tarde). Se abona a mes vencido y computa en vacaciones si se percibe al menos 6 de los últimos 11 meses.',
    referenciaConvenio: 'Art. 23, Art. 11 y Anexo I (VII Convenio)',
    plusKey: 'dobleTurnoHora',
  },
  '5201': {
    codigo: '5201',
    titulo: 'Plus Triple Turno',
    categoria: 'Plus de puesto de trabajo',
    explicacion:
      'Complemento por hora trabajada en régimen de triple turno rotativo (mañana/tarde/noche).',
    referenciaConvenio: 'Art. 23 y Anexo I (VII Convenio)',
    plusKey: 'tripleTurnoHora',
  },
  '5160': {
    codigo: '5160',
    titulo: 'Plus de Nocturnidad',
    categoria: 'Plus de puesto de trabajo',
    explicacion:
      'Complemento por cada hora trabajada en horario nocturno (entre las 22:00 y las 06:00). Se abona a mes vencido.',
    referenciaConvenio: 'Art. 22 y Anexo I (VII Convenio)',
    plusKey: 'nocturnidadHora',
  },
  '5534': {
    codigo: '5534',
    titulo: 'Horas Exceso (Extra) Mensuales — Informativo',
    categoria: 'Registro horario informativo',
    explicacion:
      'Línea informativa que registra el número de horas extraordinarias acumuladas en el mes de origen. Su importe económico se abona en la clave 5310 (Tipo A) o 5320 (Tipo B).',
    referenciaConvenio: 'Art. 12.1 (VII Convenio)',
  },
  '5571': {
    codigo: '5571',
    titulo: 'Horas Bolsa Flexible — Día No Laborable',
    categoria: 'Plus flexibilidad / cantidad de trabajo',
    explicacion:
      'Compensación económica por horas trabajadas de bolsa flexible en días no laborables según calendario (sábados, domingos, festivos o días libres). Equivale a la jornada especial prorrateada por hora.',
    referenciaConvenio: 'Art. 10.1 (Compensación 2) y Anexo I (VII Convenio)',
    plusKey: 'bolsaFlexNoLaborableHora',
  },
  '5570': {
    codigo: '5570',
    titulo: 'Horas Bolsa Flexible — Día Laborable',
    categoria: 'Plus flexibilidad / cantidad de trabajo',
    explicacion:
      'Compensación económica por prolongación de jornada con bolsa flexible en día laborable.',
    referenciaConvenio: 'Art. 10.1 (Compensación 1) y Anexo I (VII Convenio)',
    plusKey: 'bolsaFlexLaborableHora',
  },
  '5310': {
    codigo: '5310',
    titulo: 'Horas Extraordinarias Tipo A',
    categoria: 'Horas extraordinarias',
    explicacion:
      'Horas extraordinarias realizadas en días que no son domingos ni festivos, retribuidas al valor fijo de tu nivel/subnivel. Cotizan aparte al 4,70 % trabajador y suman a la base de Contingencias Profesionales (no a Comunes).',
    referenciaConvenio: 'Art. 12.1 y Anexo I (VII Convenio)',
    plusKey: 'heTipoA',
  },
  '5320': {
    codigo: '5320',
    titulo: 'Horas Extraordinarias Tipo B (Domingos/Festivos)',
    categoria: 'Horas extraordinarias',
    explicacion:
      'Horas extraordinarias realizadas en domingos o festivos, retribuidas a tarifa B de tu nivel/subnivel.',
    referenciaConvenio: 'Art. 12.1 y Anexo I (VII Convenio)',
    plusKey: 'heTipoB',
  },
  '5599': {
    codigo: '5599',
    titulo: 'Horas Conflicto Laboral (Sin Cotización)',
    categoria: 'Descuento por huelga (día completo)',
    explicacion:
      'Descuento salarial por jornadas completas de huelga (en alta especial sin cotización a Seguridad Social). Si aparece con fecha de meses pasados junto a atrasos, corresponde al ajuste del incremento salarial sobre esas horas.',
    referenciaConvenio: 'Normativa legal de huelga (alta especial S.S.)',
  },
  '5516': {
    codigo: '5516',
    titulo: 'Horas Conflicto Laboral (Paros parciales)',
    categoria: 'Descuento por huelga parcial',
    explicacion:
      'Descuento proporcional por horas sueltas de paro o conflicto laboral dentro de la jornada.',
    referenciaConvenio: 'Art. 28 / normativa legal de huelga',
  },
  '0500': {
    codigo: '0500',
    titulo: 'Descuento Horas Falta en Paga Extra',
    categoria: 'Ajuste paga extraordinaria',
    explicacion:
      'Reducción proporcional de la paga extraordinaria por horas no trabajadas, ausencias sin devengo o conflicto laboral durante el semestre (aparece como A4 0500 o A5 0500). En Cantidad figuran las horas descontadas sobre la jornada semestral (842,5 h en jornada general = 1.685 h / 2).',
    referenciaConvenio: 'Art. 24 y Art. 9.1 (VII Convenio)',
  },
  '0414': {
    codigo: '0414',
    titulo: 'Gratificación Extraordinaria de Julio',
    categoria: 'Paga extraordinaria',
    explicacion:
      'Paga extra de julio: 1 mensualidad de salario base (+ antigüedad si procede), devengada proporcionalmente al tiempo trabajado en el 1.er semestre (enero–junio). En Cantidad aparece el % devengado (100,00 si trabajaste todo el semestre). No cotiza al cobrarse porque ya se prorratea mes a mes.',
    referenciaConvenio: 'Art. 24 (VII Convenio)',
  },
  '0415': {
    codigo: '0415',
    titulo: 'Gratificación Extraordinaria de Diciembre',
    categoria: 'Paga extraordinaria',
    explicacion:
      'Paga extra de diciembre: 1 mensualidad de salario base (+ antigüedad si procede), devengada proporcionalmente al tiempo trabajado en el 2.º semestre (julio–diciembre). No cotiza al cobrarse porque ya se prorratea mes a mes.',
    referenciaConvenio: 'Art. 24 (VII Convenio)',
  },
  '0418': {
    codigo: '0418',
    titulo: 'Gratificación Extraordinaria de Navidad',
    categoria: 'Paga extraordinaria',
    explicacion:
      'Paga extra de Navidad (diciembre): 1 mensualidad de salario base (+ antigüedad si procede), devengada proporcionalmente al tiempo trabajado en el 2.º semestre (julio–diciembre). En Cantidad figura el % del semestre devengado (100,00 si estuviste de alta todo el semestre). No cotiza a S.S. al cobrarse porque ya se prorratea mes a mes.',
    referenciaConvenio: 'Art. 24 (VII Convenio)',
  },
  '2063': {
    codigo: '2063',
    titulo: 'Ayuda a la Enseñanza',
    categoria: 'Percepción no salarial (ayuda social)',
    explicacion:
      'Ayuda mensual por cada hijo/a escolarizado de 3 a 9 años o de 10 a 18 años. Se abona solo durante los meses oficiales del curso escolar (septiembre a junio; no en julio ni agosto). Si ambos progenitores trabajan en AIR, 50 % cada uno.',
    referenciaConvenio: 'Art. 16.2, Art. 32.1 y Anexo I (VII Convenio)',
    plusKey: 'ayudaEnsenanza',
  },
  '5208': {
    codigo: '5208',
    titulo: 'Ayuda Comida — Turno',
    categoria: 'Percepción no salarial (ayuda turno)',
    explicacion:
      'Subvención de comida por cada día efectivamente trabajado en turno de tarde o noche dentro de un turno rotativo o jornada especial. Se liquida a mes vencido.',
    referenciaConvenio: 'Art. 32.4 y Anexo I (VII Convenio)',
    plusKey: 'ayudaComidaTurnoDia',
  },
  '2350': {
    codigo: '2350',
    titulo: 'Aportación Obligatoria Empleado — Plan de Pensiones',
    categoria: 'Descuento ahorro / previsión social',
    explicacion:
      'Tu aportación al Plan de Pensiones de Empleo de AIR: exactamente el 0,40 % de tu salario base mensual bruto. Es condición necesaria para recibir la aportación del 1,00 % de la empresa y el reparto lineal.',
    referenciaConvenio: 'Art. 35.2 y Disposición Adicional 8ª (VII Convenio)',
  },
  '3352': {
    codigo: '3352',
    titulo: 'Aportación Obligatoria Empresa — Plan de Pensiones',
    categoria: 'Aportación empresarial (cotiza S.S.)',
    explicacion:
      'Contribución que AIR ingresa a tu favor en el Plan de Pensiones de Empleo: 1,00 % de tu salario base mensual bruto. No se paga en cuenta sino en el plan, pero suma a tu base de cotización de Seguridad Social.',
    referenciaConvenio: 'Art. 35.1 y Disposición Adicional 8ª (VII Convenio)',
  },
  '/398': {
    codigo: '/398',
    titulo: 'Cotización Seguridad Social (Trabajador)',
    categoria: 'Descuento obligatorio S.S.',
    explicacion:
      'Suma de tus cuotas a la Seguridad Social del mes (Contingencias Comunes + MEI + Desempleo + Formación Profesional + cotización adicional de Horas Extra). En meses con atrasos aparece una línea por cada mes regularizado.',
    referenciaConvenio: 'LGSS y Orden de Cotización anual',
  },
  '/401': {
    codigo: '/401',
    titulo: 'Retención a cuenta de IRPF',
    categoria: 'Descuento fiscal (Hacienda)',
    explicacion:
      'Retención del Impuesto sobre la Renta aplicada sobre la base imponible del periodo según tu porcentaje calculado (situación familiar y previsión de ingresos anuales).',
    referenciaConvenio: 'Ley y Reglamento del IRPF',
  },
  '/34C': {
    codigo: '/34C',
    titulo: 'Prorrata Retribución No Periódica (Base S.S.)',
    categoria: 'Solo cotización Seguridad Social',
    explicacion:
      'Prorrata mensual en la base de cotización de una paga no periódica de vencimiento superior al mes (como el pago único de 2.000 € de octubre 2026 o un bonus). No afecta al bruto en cuenta, solo a la base de S.S.',
    referenciaConvenio: 'Art. 147 LGSS · Pago único BOE-A-2026-23241',
  },
  '5220': {
    codigo: '5220',
    titulo: 'Comedores — Pago en Especie',
    categoria: 'Retribución en especie (cotiza S.S.)',
    explicacion:
      'Valoración de los servicios de comedor/cantina disfrutados gratuitamente en el mes indicado. Solo suma a la base de cotización de Seguridad Social (exento de IRPF hasta el límite legal diario).',
    referenciaConvenio: 'Disposición Adicional 6ª (modif. BOE-A-2026-23241)',
  },
  '2310': {
    codigo: '2310',
    titulo: 'Seguro Accidentes y Resp. Civil — Pago Especie',
    categoria: 'Retribución en especie (cotiza S.S.)',
    explicacion:
      'Prima mensual asumida por la empresa del seguro colectivo de accidentes y responsabilidad civil. Solo incide en la base de cotización S.S.',
    referenciaConvenio: 'Beneficios sociales AIR',
  },
  '2772': {
    codigo: '2772',
    titulo: 'Seguro de Vida — Pago Especie',
    categoria: 'Retribución en especie (cotiza S.S.)',
    explicacion:
      'Prima mensual imputada por la póliza del seguro de vida colectivo (capital asegurado de 1 anualidad de salario base por muerte o incapacidad permanente absoluta).',
    referenciaConvenio: 'Art. 36 (VII Convenio)',
  },
  '777E': {
    codigo: '777E',
    titulo: 'Seguro Médico Empresa — Exceso Pago en Especie',
    categoria: 'Retribución en especie (cotiza S.S.)',
    explicacion:
      'Parte del coste mensual del seguro médico financiado por AIR que supera el límite exento de IRPF de 500 €/año (41,67 €/mes).',
    referenciaConvenio: 'Disposición Transitoria 6ª (VII Convenio) · Art. 42.3.c LIRPF',
  },
  '778E': {
    codigo: '778E',
    titulo: 'Seguro Médico Empresa — Tramo Exento IRPF (S.S.)',
    categoria: 'Retribución en especie (cotiza S.S.)',
    explicacion:
      'Tramo del seguro médico financiado por AIR exento de IRPF (hasta 500 €/año = 41,67 €/mes), pero sujeto a cotización en Seguridad Social.',
    referenciaConvenio: 'Disposición Transitoria 6ª (VII Convenio) · Art. 42.3.c LIRPF',
  },
  '/399': {
    codigo: '/399',
    titulo: 'Aportación Empresa a la Seguridad Social (Informativo)',
    categoria: 'Resumen informativo S.S.',
    explicacion:
      'Cuota patronal que paga AIR a la Seguridad Social por ti en ese mes. Es meramente informativo y no se descuenta de tu nómina.',
    referenciaConvenio: 'Obligación informativa art. 104.2 LGSS',
  },
  '/342': {
    codigo: '/342',
    titulo: 'Base Cotización Contingencias Comunes (Informativo)',
    categoria: 'Resumen informativo S.S.',
    explicacion:
      'Base de cotización de Contingencias Comunes (enfermedad común, jubilación) correspondiente al mes de origen (o incremento de base por atrasos).',
    referenciaConvenio: 'LGSS',
  },
  '/343': {
    codigo: '/343',
    titulo: 'Base Cotización Contingencias Profesionales (Informativo)',
    categoria: 'Resumen informativo S.S.',
    explicacion:
      'Base de cotización de Contingencias Profesionales (accidente laboral, desempleo, FP). Coincide con la de Comunes más las Horas Extraordinarias de ese mes.',
    referenciaConvenio: 'LGSS',
  },
  '0090': {
    codigo: '0090',
    titulo: 'Plus de Antigüedad (Quinquenios)',
    categoria: 'Complemento personal',
    explicacion:
      'Complemento mensual por cada 5 años de permanencia en la empresa (solo para quienes hayan optado por no sustituirlo por el Plus de Previsión Social en el Plan de Pensiones).',
    referenciaConvenio: 'Art. 21 y Anexo I (VII Convenio)',
    plusKey: 'antiguedadQuinquenio',
  },
  '5180': {
    codigo: '5180',
    titulo: 'Plus de Línea de Vuelo',
    categoria: 'Plus de puesto de trabajo',
    explicacion:
      'Complemento por hora para el personal que realiza trabajos en el exterior de las secciones de línea de vuelo de Getafe, San Pablo y Albacete.',
    referenciaConvenio: 'Art. 22 y Anexo I (VII Convenio)',
    plusKey: 'lineaVueloHora',
  },
};
