import * as XLSX from 'xlsx';
import type { ColumnMapping, ComparisonResult, ComparisonMetrics, PlanRow, FactRow, ParsedFile } from '../types';

export function parseUploadedFile(file: File): Promise<ParsedFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, { defval: '' });

        if (jsonData.length === 0) {
          resolve({ name: file.name, headers: [], data: [], rowCount: 0, colCount: 0 });
          return;
        }

        const headers = Object.keys(jsonData[0]);
        const stringData: Record<string, string>[] = jsonData.map((row) => {
          const newRow: Record<string, string> = {};
          for (const [key, value] of Object.entries(row)) {
            newRow[key] = String(value ?? '').trim();
          }
          return newRow;
        });

        resolve({
          name: file.name,
          headers,
          data: stringData,
          rowCount: stringData.length,
          colCount: headers.length,
        });
      } catch (err) {
        reject(new Error('Не удалось прочитать файл. Убедитесь, что формат файла — .xlsx или .csv'));
      }
    };
    reader.onerror = () => reject(new Error('Ошибка при чтении файла'));
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Критически важная предобработка:
 * - Приведение госномеров к верхнему регистру
 * - Удаление лишних пробелов (trim) в начале и конце строки
 */
function preprocess(value: string): string {
  return value.trim().toUpperCase();
}

/**
 * Автоопределение колонок по ключевым словам в заголовках
 */
export function autoDetectColumns(headers: string[]): { plateCol: string; addressCol: string } {
  const plateKeywords = ['госномер', 'гос.номер', 'гос номер', 'государственный', 'регистрацион', 'автомобиль', 'номер ТС', 'госномер ТС', 'тс', 'plate', 'vehicle', 'номер'];
  const addressKeywords = ['адрес', 'местополож', 'площадк', 'контейнер', 'объект', 'точк', 'address', 'location', 'населен', 'улица', 'дом'];

  let plateCol = '';
  let addressCol = '';

  for (const kw of plateKeywords) {
    const found = headers.find((h) => h.toLowerCase().includes(kw.toLowerCase()));
    if (found) { plateCol = found; break; }
  }

  for (const kw of addressKeywords) {
    const found = headers.find((h) => h.toLowerCase().includes(kw.toLowerCase()));
    if (found) { addressCol = found; break; }
  }

  return { plateCol, addressCol };
}

export function compareData(
  planData: Record<string, string>[],
  factData: Record<string, string>[],
  mapping: ColumnMapping
): ComparisonResult {
  // Собираем множество ключей Факта: [ГОСНОМЕР|||АДРЕС]
  const factKeys = new Set<string>();
  for (const row of factData) {
    const plate = preprocess(row[mapping.factPlateCol] || '');
    const address = preprocess(row[mapping.factAddressCol] || '');
    if (plate || address) {
      factKeys.add(`${plate}|||${address}`);
    }
  }

  // Собираем множество ключей Плана: [ГОСНОМЕР|||АДРЕС]
  const planKeys = new Set<string>();
  for (const row of planData) {
    const plate = preprocess(row[mapping.planPlateCol] || '');
    const address = preprocess(row[mapping.planAddressCol] || '');
    if (plate || address) {
      planKeys.add(`${plate}|||${address}`);
    }
  }

  // Обрабатываем строки Плана — добавляем статус
  const planWithStatus: PlanRow[] = planData.map((row) => {
    const plate = preprocess(row[mapping.planPlateCol] || '');
    const address = preprocess(row[mapping.planAddressCol] || '');
    const key = `${plate}|||${address}`;
    const visited = factKeys.has(key);
    return {
      ...row,
      _plate: plate,
      _address: address,
      _status: visited ? 'Посещен' as const : 'Не посещен' as const,
    };
  });

  // Обрабатываем строки Факта — находим внеплановые
  const factOutOfPlan: FactRow[] = [];
  for (const row of factData) {
    const plate = preprocess(row[mapping.factPlateCol] || '');
    const address = preprocess(row[mapping.factAddressCol] || '');
    const key = `${plate}|||${address}`;
    const inPlan = planKeys.has(key);
    if (!inPlan) {
      factOutOfPlan.push({
        ...row,
        _plate: plate,
        _address: address,
        _status: 'Вне плана' as const,
      });
    }
  }

  const totalPlan = planWithStatus.length;
  const visited = planWithStatus.filter((r) => r._status === 'Посещен').length;
  const notVisited = planWithStatus.filter((r) => r._status === 'Не посещен').length;
  const outOfPlan = factOutOfPlan.length;

  const metrics: ComparisonMetrics = { totalPlan, visited, notVisited, outOfPlan };

  return { planWithStatus, factOutOfPlan, metrics };
}

export function exportToExcel(result: ComparisonResult, mapping: ColumnMapping): void {
  const wb = XLSX.utils.book_new();

  // Лист 1: Анализ Плана — Гос номер | Адрес | Статус
  const planExport = result.planWithStatus.map((row) => ({
    'Гос номер': row[mapping.planPlateCol] || row._plate || '',
    'Адрес': row[mapping.planAddressCol] || row._address || '',
    'Статус': row._status,
  }));
  const ws1 = XLSX.utils.json_to_sheet(planExport, { header: ['Гос номер', 'Адрес', 'Статус'] });
  ws1['!cols'] = [
    { wch: 16 },  // Гос номер
    { wch: 50 },  // Адрес
    { wch: 14 },  // Статус
  ];
  XLSX.utils.book_append_sheet(wb, ws1, 'Анализ Плана');

  // Лист 2: Внеплановые посещения — Гос номер | Адрес
  const factExport = result.factOutOfPlan.map((row) => ({
    'Гос номер': row[mapping.factPlateCol] || row._plate || '',
    'Адрес': row[mapping.factAddressCol] || row._address || '',
  }));
  const ws2 = XLSX.utils.json_to_sheet(factExport, { header: ['Гос номер', 'Адрес'] });
  ws2['!cols'] = [
    { wch: 16 },  // Гос номер
    { wch: 50 },  // Адрес
  ];
  XLSX.utils.book_append_sheet(wb, ws2, 'Внеплановые посещения');

  XLSX.writeFile(wb, 'Отчет_Сверка_ТКО.xlsx');
}
