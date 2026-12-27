# AIR Nómina Checker (VII Convenio España)

### 👉 [Abrir aplicación online (GitHub Pages)](https://jarpingdev.github.io/air-nomina-checker/)

Herramienta **100 % local en navegador** para auditar nóminas SAP de **el VII Convenio Colectivo aeroespacial en España (BOE-A-2026-23241)**, explicar cada concepto según el convenio oficial, simular salarios futuros (IPC, cambio de subnivel, horas extra y bolsa flexible) y calcular el impacto del **Efecto Abril**.

## Privacidad garantizada
- **Cero servidores y cero envío de datos**: tu PDF se lee únicamente en la memoria de tu navegador con `pdfjs-dist` (worker empaquetado localmente). Puedes activar el modo avión antes de subir tu nómina.
- **Videoguía 100 % local**: el vídeo explicativo de 2 min 39 s con capítulos interactivos se sirve desde el propio sitio sin YouTube ni trackers.
- **Anonimizador integrado**: al copiar el informe para RR. HH. o el comité, se enmascaran DNI, IBAN, NAF y nombre.

## Normativa incluida
- **VII Convenio Colectivo Interempresas** (`BOE-A-2025-9799`, publicado el 17/05/2025): tablas definitivas 2024 y 2025.
- **Acuerdo de modificación del VII Convenio** (`BOE-A-2026-23241`, publicado el 05/11/2026): tablas provisionales 2026 (+5 % a cuenta: 3 % IPC + 2 %), cláusula de regularización IPC real + 2 % (2026–2028) y +1,95 % (2029), pago único de 2.000 € y Efecto Abril a partir de 2028.

## Desarrollo local
```bash
npm install
npm run dev
npm test
npm run build
```

> *Herramienta comunitaria no oficial con carácter orientativo. No sustituye el asesoramiento legal, sindical ni la información oficial de RR. HH.*
