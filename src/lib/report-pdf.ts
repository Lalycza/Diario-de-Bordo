export type HproReportOptions = {
  title: string;
  subtitle?: string;
  client?: string | null;
  project?: string | null;
  responsible?: string | null;
  period?: string | null;
  contentHtml: string;
};

export function escapeReportHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function openHproReport(options: HproReportOptions): void {
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    window.alert("Permita a abertura de janelas para gerar o relatório.");
    return;
  }

  const emittedAt = new Date().toLocaleString("pt-BR");
  const metadata = [
    ["Cliente", options.client],
    ["Projeto", options.project],
    ["Responsável", options.responsible],
    ["Período", options.period],
  ].filter((item): item is [string, string] => Boolean(item[1]));

  const metadataHtml = metadata
    .map(
      ([label, value]) =>
        `<div class="meta-item"><span>${escapeReportHtml(label)}</span><strong>${escapeReportHtml(value)}</strong></div>`,
    )
    .join("");

  printWindow.document.open();
  printWindow.document.write(`<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeReportHtml(options.title)}</title>
  <style>
    @page { size: A4; margin: 14mm 13mm 17mm; }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    body {
      color: #243247; background: #fff; font: 10px/1.5 Arial, Helvetica, sans-serif;
      -webkit-print-color-adjust: exact; print-color-adjust: exact;
    }
    .report { width: 100%; }
    .report-header {
      display: flex; align-items: center; justify-content: space-between; gap: 20px;
      padding: 18px 20px; margin: 0 0 15px; background: #102b46; border-radius: 7px; border-bottom: 4px solid #1687c9;
    }
    .brand { display: block; width: 138px; max-height: 52px; object-fit: contain; object-position: left center; filter: brightness(0) invert(1); }
    .report-heading { text-align: right; min-width: 0; }
    .eyebrow { color: #b9d8ee; font-size: 8px; font-weight: 700; letter-spacing: 1.8px; text-transform: uppercase; }
    .report-heading h1 { color: #fff; font-size: 17px; line-height: 1.2; margin: 5px 0; text-transform: uppercase; letter-spacing: .5px; }
    .subtitle { color: #e2edf5; font-size: 9px; margin: 0; }
    .identification {
      display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 18px;
      padding: 11px 13px; margin-bottom: 16px; background: #f3f7fb;
      border: 1px solid #dce6ef; border-radius: 7px;
    }
    .identification > div { min-width: 0; }
    .identification span {
      display: block; margin-bottom: 2px; color: #6b7b8f; font-size: 8px;
      font-weight: 700; letter-spacing: .5px; text-transform: uppercase;
    }
    .identification strong { color: #243b53; font-size: 10px; overflow-wrap: anywhere; }
    .section { margin: 13px 0; break-inside: auto; }
    .section-title {
      margin: 0 0 8px; padding: 0 0 6px; border-bottom: 1px solid #dce6ef;
      color: #173e5c; font-size: 11px; font-weight: 700; letter-spacing: .2px;
    }
    .summary-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin: 9px 0 12px; }
    .summary-card { padding: 10px; border: 1px solid #dce6ef; border-top: 3px solid #1687c9; border-radius: 6px; background: #f8fbfd; break-inside: avoid; }
    .summary-card .label { color: #65778b; font-size: 8px; }
    .summary-card .value { margin-top: 5px; color: #173e5c; font-size: 17px; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; margin: 8px 0 16px; font-size: 9px; }
    thead { display: table-header-group; }
    th { background: #eaf2f8; color: #24445f; font-size: 8px; font-weight: 700; letter-spacing: .35px; text-transform: uppercase; }
    th, td { padding: 7px 8px; border: 1px solid #dce4eb; text-align: left; vertical-align: top; }
    tbody tr:nth-child(even) { background: #f7f9fb; }
    tbody tr { break-inside: avoid; }
    p { margin: 6px 0; }
     .page-number:after { content: counter(page); }
    .report-footer {
      position: fixed; right: 0; bottom: -11mm; left: 0; display: flex;
      justify-content: space-between; gap: 12px; padding-top: 5px;
      border-top: 1px solid #dce4eb; color: #8290a0; font-size: 8px;
    }
    .institution { color: #45627a; font-weight: 700; }
    @media screen {
      body { max-width: 210mm; margin: 20px auto; padding: 18px 22px; box-shadow: 0 4px 24px rgba(20,45,70,.12); }
      .report-footer { position: static; margin-top: 24px; }
    }
    @media print {
      .identification, .summary-card { break-inside: avoid; }
      .report-footer { position: fixed; }
    }
  </style>
</head>
<body>
  <div class="report">
    <header class="report-header">
      <img class="brand" src="/hpro-logo.svg" alt="HPro">
      <div class="report-heading">
        <div class="eyebrow">Documento institucional · IMPLANTA</div>
        <h1>${escapeReportHtml(options.title)}</h1>
        <p class="subtitle">${escapeReportHtml(options.subtitle ?? "Relatório de acompanhamento")}</p>
      </div>
    </header>
    ${metadataHtml ? `<section class="identification">${metadataHtml}</section>` : ""}
    <main>${options.contentHtml}</main>
    <footer class="report-footer">
      <span class="institution">HPRO · IMPLANTA</span>
      <span>${escapeReportHtml(options.title)} · Emitido em ${escapeReportHtml(emittedAt)}</span>
      <span>Página <b class="page-number"></b></span>
    </footer>
  </div>
</body>
</html>`);
  printWindow.document.close();
  printWindow.focus();
  window.setTimeout(() => printWindow.print(), 350);
}
