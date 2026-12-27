import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { ParsedPayroll } from '../types/payroll';
import { parseTokensFromPages, type PdfTextToken } from './sapTokensParser';

// Worker 100 % local empaquetado por Vite (sin peticiones a CDNs externos)
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export async function parsePayrollPdf(file: File): Promise<ParsedPayroll> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const pagesTokens: PdfTextToken[][] = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();

    const tokens: PdfTextToken[] = [];
    for (const item of content.items) {
      if ('str' in item && item.str.trim()) {
        tokens.push({
          str: item.str,
          x: item.transform[4],
          y: item.transform[5],
          width: item.width,
          height: item.height || Math.abs(item.transform[3]),
        });
      }
    }
    pagesTokens.push(tokens);
  }

  return parseTokensFromPages(pagesTokens);
}
