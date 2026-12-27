export interface SSFiscalYear {
  anio: number;
  // Tipos trabajador (%)
  ccBaseTrabajador: number; // 4.70
  meiTrabajador: number; // 2024: 0.12, 2025: 0.13, 2026: 0.15, 2027: 0.17
  ccTotalTrabajador: number; // ccBase + mei
  desempleoIndefinido: number; // 1.55
  desempleoTemporal: number; // 1.60
  formacionProfesional: number; // 0.10
  cpTotalIndefinido: number; // 1.65
  heFuerzaMayorTrabajador: number; // 2.00
  heRestoTrabajador: number; // 4.70
  // Tipos empresa (%)
  ccBaseEmpresa: number; // 23.60
  meiEmpresa: number; // 2024: 0.58, 2025: 0.67, 2026: 0.75, 2027: 0.83
  // Beneficios fiscales
  seguroMedicoExentoAnual: number; // 500 €
  seguroMedicoExentoMensual: number; // 41.67 €
  // Plan de Pensiones convenio (Art. 35 y DA 8ª)
  ppEmpleadoPct: number; // 0.40 %
  ppEmpresaPct: number; // 1.00 %
  // Ajuste Seguro de Vida (DA 1ª)
  ajusteSeguroVidaMes: number; // 4.00 €
}

export const SS_FISCAL_BY_YEAR: Record<number, SSFiscalYear> = {
  2024: {
    anio: 2024,
    ccBaseTrabajador: 4.7,
    meiTrabajador: 0.12,
    ccTotalTrabajador: 4.82,
    desempleoIndefinido: 1.55,
    desempleoTemporal: 1.6,
    formacionProfesional: 0.1,
    cpTotalIndefinido: 1.65,
    heFuerzaMayorTrabajador: 2.0,
    heRestoTrabajador: 4.7,
    ccBaseEmpresa: 23.6,
    meiEmpresa: 0.58,
    seguroMedicoExentoAnual: 500,
    seguroMedicoExentoMensual: 41.67,
    ppEmpleadoPct: 0.4,
    ppEmpresaPct: 1.0,
    ajusteSeguroVidaMes: 4.0,
  },
  2025: {
    anio: 2025,
    ccBaseTrabajador: 4.7,
    meiTrabajador: 0.13,
    ccTotalTrabajador: 4.83,
    desempleoIndefinido: 1.55,
    desempleoTemporal: 1.6,
    formacionProfesional: 0.1,
    cpTotalIndefinido: 1.65,
    heFuerzaMayorTrabajador: 2.0,
    heRestoTrabajador: 4.7,
    ccBaseEmpresa: 23.6,
    meiEmpresa: 0.67,
    seguroMedicoExentoAnual: 500,
    seguroMedicoExentoMensual: 41.67,
    ppEmpleadoPct: 0.4,
    ppEmpresaPct: 1.0,
    ajusteSeguroVidaMes: 4.0,
  },
  2026: {
    anio: 2026,
    ccBaseTrabajador: 4.7,
    meiTrabajador: 0.15,
    ccTotalTrabajador: 4.85,
    desempleoIndefinido: 1.55,
    desempleoTemporal: 1.6,
    formacionProfesional: 0.1,
    cpTotalIndefinido: 1.65,
    heFuerzaMayorTrabajador: 2.0,
    heRestoTrabajador: 4.7,
    ccBaseEmpresa: 23.6,
    meiEmpresa: 0.75,
    seguroMedicoExentoAnual: 500,
    seguroMedicoExentoMensual: 41.67,
    ppEmpleadoPct: 0.4,
    ppEmpresaPct: 1.0,
    ajusteSeguroVidaMes: 4.0,
  },
  2027: {
    anio: 2027,
    ccBaseTrabajador: 4.7,
    meiTrabajador: 0.17,
    ccTotalTrabajador: 4.87,
    desempleoIndefinido: 1.55,
    desempleoTemporal: 1.6,
    formacionProfesional: 0.1,
    cpTotalIndefinido: 1.65,
    heFuerzaMayorTrabajador: 2.0,
    heRestoTrabajador: 4.7,
    ccBaseEmpresa: 23.6,
    meiEmpresa: 0.83,
    seguroMedicoExentoAnual: 500,
    seguroMedicoExentoMensual: 41.67,
    ppEmpleadoPct: 0.4,
    ppEmpresaPct: 1.0,
    ajusteSeguroVidaMes: 4.0,
  },
};

export function getSSFiscalForYear(anio: number): SSFiscalYear {
  if (SS_FISCAL_BY_YEAR[anio]) return SS_FISCAL_BY_YEAR[anio];
  return anio >= 2027 ? SS_FISCAL_BY_YEAR[2027] : SS_FISCAL_BY_YEAR[2025];
}
