import { join } from 'path';

const COLUMN_COUNT = 9;

export interface NormalizedProduct {
  sourceRow: number;
  sourceId: number;
  upcRaw: string;
  upcCode: string | null;
  upcDescription: string;
  categoryCode: string | null;
  subCategoryCode: string | null;
  dateAdded: Date | null;
  updatedDate: Date | null;
  addedBy: string;
  modifiedBy: string;
}

export interface NormalizedCategory {
  code: string;
  name: string;
}

export interface NormalizedSubCategory {
  code: string;
  categoryCode: string;
}

export interface NormalizedLoad {
  products: NormalizedProduct[];
  categories: NormalizedCategory[];
  subCategories: NormalizedSubCategory[];
  warnings: string[];
}

export function defaultCsvPath(moduleDir: string): string {
  return join(moduleDir, '..', '..', '..', 'data', 'productos.csv');
}

export function parseCsv(content: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let index = 0; index < content.length; index++) {
    const char = content[index];
    if (inQuotes) {
      if (char === '"') {
        if (content[index + 1] === '"') {
          field += '"';
          index++;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }
    if (char === '"') {
      inQuotes = true;
      continue;
    }
    if (char === ',') {
      row.push(field);
      field = '';
      continue;
    }
    if (char === '\n' || char === '\r') {
      if (char === '\r' && content[index + 1] === '\n') index++;
      row.push(field);
      field = '';
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      continue;
    }
    field += char;
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((cell) => cell !== '')) rows.push(row);
  }
  return rows;
}

export function normalizeCsv(content: string): NormalizedLoad {
  const [header, ...dataRows] = parseCsv(content);
  if (!header || header[0] !== 'Id') {
    throw new Error('El CSV no tiene el encabezado esperado');
  }

  const warnings: string[] = [];
  const seenIds = new Set<number>();
  const categories = new Map<string, NormalizedCategory>();
  const subCategories = new Map<string, NormalizedSubCategory>();
  const products = dataRows.map((cells, index) => {
    const sourceRow = index + 1;
    const columns = alignColumns(cells);
    const sourceId = Number(columns[0]);
    if (seenIds.has(sourceId)) {
      warnings.push(
        `Fila ${sourceRow} (Id ${sourceId}): Id duplicado en el CSV; se cargan ambas.`,
      );
    }
    seenIds.add(sourceId);

    const upcRaw = columns[2];
    const trimmedUpc = upcRaw.trim();
    const upcCode = /^\d{12}$/.test(trimmedUpc) ? trimmedUpc : null;
    if (!upcCode) {
      warnings.push(
        `Fila ${sourceRow} (Id ${sourceId}): UPC inválido "${upcRaw}"; upc_code queda NULL.`,
      );
    }

    const resolved = resolveCategory(columns[3], columns[4]);
    if (resolved.warning) {
      warnings.push(`Fila ${sourceRow} (Id ${sourceId}): ${resolved.warning}`);
    }
    if (resolved.categoryCode) {
      categories.set(resolved.categoryCode, {
        code: resolved.categoryCode,
        name: resolved.categoryCode,
      });
    }
    if (resolved.subCategoryCode && resolved.categoryCode) {
      subCategories.set(resolved.subCategoryCode, {
        code: resolved.subCategoryCode,
        categoryCode: resolved.categoryCode,
      });
    }

    const dateAdded = parseDate(columns[5]);
    const updatedDate = parseDate(columns[6]);
    if (dateAdded && updatedDate && updatedDate < dateAdded) {
      warnings.push(
        `Fila ${sourceRow} (Id ${sourceId}): UpdatedDate anterior a DateAdded; se carga tal cual.`,
      );
    }

    return {
      sourceRow,
      sourceId,
      upcRaw,
      upcCode,
      upcDescription: columns[1],
      categoryCode: resolved.categoryCode,
      subCategoryCode: resolved.subCategoryCode,
      dateAdded,
      updatedDate,
      addedBy: columns[7],
      modifiedBy: columns[8],
    };
  });

  return {
    products,
    categories: [...categories.values()],
    subCategories: [...subCategories.values()],
    warnings,
  };
}

function alignColumns(cells: string[]): string[] {
  if (cells.length < COLUMN_COUNT) {
    throw new Error(`Fila CSV con ${cells.length} columnas`);
  }
  if (cells.length === COLUMN_COUNT) return cells;
  const extra = cells.length - COLUMN_COUNT;
  const description = cells.slice(1, 2 + extra).join(',');
  return [cells[0], description, ...cells.slice(2 + extra)];
}

function resolveCategory(categoryCell: string, subCategoryCell: string) {
  let categoryCode = categoryCell.trim().toUpperCase();
  const subCategoryCode = subCategoryCell.trim().toUpperCase() || null;
  const prefix = subCategoryCode?.split('-')[0] ?? '';
  let warning: string | null = null;

  if (!subCategoryCode) {
    warning =
      'subcategoría vacía; el producto queda sin subcategoría.';
  } else if (!categoryCode) {
    categoryCode = prefix;
    warning = `categoría vacía; se infiere ${categoryCode} desde ${subCategoryCode}.`;
  } else if (categoryCode !== prefix) {
    warning = `categoría ${categoryCode} no coincide con subcategoría ${subCategoryCode}; se usa ${prefix}.`;
    categoryCode = prefix;
  }

  return {
    categoryCode: categoryCode || null,
    subCategoryCode,
    warning,
  };
}

function parseDate(value: string): Date | null {
  const text = value.trim();
  if (!text) return null;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(text)) {
    return new Date(text);
  }
  const match = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/.exec(text);
  if (!match) return null;
  const [, day, month, year, hour, minute] = match;
  return new Date(Date.UTC(+year, +month - 1, +day, +hour, +minute, 0));
}
