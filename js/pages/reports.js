import { catalogService } from '../services/catalogService.js';
import { productService } from '../services/productService.js';
import { reportService } from '../services/reportService.js';
import { notify, addOption, makeCell, showEmptyState } from './common.js';
import { InputSecurity } from '../utils/validators.js';
import { attachDatePicker } from '../components/datePicker.js';

const from = document.querySelector('#report-from'); const to = document.querySelector('#report-to');
const category = document.querySelector('#report-category'); const product = document.querySelector('#report-product'); const type = document.querySelector('#report-type');
const dateStatus = document.querySelector('#report-date-status');
const reportTable = document.querySelector('#report-table');
const entriesSummary = document.querySelector('#report-entries');
const exitsSummary = document.querySelector('#report-exits');
const totalSummary = document.querySelector('#report-total');
const today = new Date();
const toLocalDate = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
to.value = toLocalDate(today);
from.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;
const fromPicker = attachDatePicker(from, 'Desde');
const toPicker = attachDatePicker(to, 'Hasta');
(await catalogService.getCatalog('categories')).forEach(item => addOption(category, item));
const allProductsList = await productService.getProducts();
allProductsList.forEach(item => addOption(product, item.id, item.nombre));
const productLookup = new Map(allProductsList.map(p => [Number(p.id), p]));

function syncDateRange(changedInput, preserveStatus = false) {
  let adjustment = '';
  if (from.value && to.value && from.value > to.value) {
    if (changedInput === from) {
      to.value = from.value;
      adjustment = 'Se ajustó «Hasta» para que coincida con «Desde».';
    } else {
      from.value = to.value;
      adjustment = "Se ajustó «Desde» para que coincida con «Hasta».";
    }
  }

  from.max = to.value;
  to.min = from.value;
  fromPicker.refresh();
  toPicker.refresh();
  if (adjustment) {
    dateStatus.textContent = adjustment;
    dateStatus.hidden = false;
  } else if (!preserveStatus) {
    dateStatus.textContent = '';
    dateStatus.hidden = true;
  }
}

function filters() {
  const fromDate = InputSecurity.sanitize(from.value);
  const toDate = InputSecurity.sanitize(to.value);
  const dateRange = InputSecurity.validateDateRange(fromDate, toDate);
  if (!dateRange.valid) {
    dateStatus.textContent = dateRange.message;
    dateStatus.hidden = false;
    reportTable.replaceChildren();
    showEmptyState(reportTable, 'Rango de fechas no válido', dateRange.message, '⌕');
    entriesSummary.textContent = 'Entradas: 0';
    exitsSummary.textContent = 'Salidas: 0';
    totalSummary.textContent = '0 registros';
    return null;
  }
  return {
    fromDate: dateRange.fromDate,
    toDate: dateRange.toDate,
    category: InputSecurity.sanitize(category.value),
    pid: InputSecurity.sanitize(product.value),
    tipo: InputSecurity.sanitize(type.value)
  };
}
async function update() {
  const currentFilters = filters();
  if (!currentFilters) return;
  const movements = await reportService.getReportData(currentFilters);
  entriesSummary.textContent = `Entradas: ${movements.filter(item => item.tipo === 'E').length}`;
  exitsSummary.textContent = `Salidas: ${movements.filter(item => item.tipo === 'S').length}`;
  totalSummary.textContent = `${movements.length} registros`;
  reportTable.replaceChildren();
  if (!movements.length) { showEmptyState(reportTable, 'Sin movimientos para mostrar', 'No hay movimientos para los filtros seleccionados.', '↔'); return; }
  const table = document.createElement('table'); const head = table.createTHead().insertRow();['Fecha', 'Producto', 'Tipo', 'Cantidad', 'Motivo', 'Observaciones'].forEach(text => { const th = document.createElement('th'); th.textContent = text; head.append(th); });
  const body = table.createTBody(); movements.forEach((movement, index) => {
    const item = productLookup.get(Number(movement.pid));
    const row = body.insertRow(); row.style.setProperty('--i', index);
    makeCell(row, movement.fecha);
    makeCell(row, item?.nombre || 'Producto eliminado');
    makeCell(row, movement.tipo === 'E' ? 'Entrada' : 'Salida', `movement-type ${movement.tipo === 'E' ? 'movement-type-entry' : 'movement-type-exit'}`);
    makeCell(row, `${movement.cant} ${item?.unidad || ''}`);
    makeCell(row, movement.motivo);
    makeCell(row, movement.obs);
  });
  reportTable.append(table);
}
from.addEventListener('input', () => syncDateRange(from));
to.addEventListener('input', () => syncDateRange(to));
from.addEventListener('change', () => { syncDateRange(from, true); update(); });
to.addEventListener('change', () => { syncDateRange(to, true); update(); });
[category, product, type].forEach(input => input.addEventListener('change', update));
syncDateRange();
document.querySelector('#report-export-csv').addEventListener('click', async () => {
  const currentFilters = filters();
  if (!currentFilters) return;
  const exported = await reportService.exportReport(currentFilters);
  notify(exported ? 'Reporte exportado' : 'No hay datos para exportar', exported ? 'ok' : 'warn');
});
document.querySelector('#report-export-xlsx').addEventListener('click', async () => {
  const currentFilters = filters();
  if (!currentFilters) return;
  const exported = await reportService.exportExcelReport(currentFilters);
  notify(exported ? 'Reporte Excel descargado' : 'No hay datos para exportar', exported ? 'ok' : 'warn');
});
await update();
