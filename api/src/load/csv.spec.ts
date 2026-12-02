import { readFileSync } from 'fs';
import { join } from 'path';
import { defaultCsvPath, normalizeCsv } from './csv';

const csv = readFileSync(
  join(__dirname, '..', '..', '..', 'data', 'productos.csv'),
  'utf8',
);

function byId(sourceId: number, occurrence = 0) {
  return normalizeCsv(csv).products.filter(
    (product) => product.sourceId === sourceId,
  )[occurrence];
}

describe('normalizeCsv', () => {
  const loaded = normalizeCsv(csv);

  it('assigns source_row 1..120 and keeps both copies of a repeated id', () => {
    expect(loaded.products).toHaveLength(120);
    expect(loaded.products.map((product) => product.sourceRow)).toEqual(
      Array.from({ length: 120 }, (_, index) => index + 1),
    );
    expect(loaded.products.filter((product) => product.sourceId === 2)).toHaveLength(
      2,
    );
    const duplicate = loaded.products.filter((product) => product.sourceId === 2)[1];
    expect(loaded.warnings).toContain(
      `Fila ${duplicate.sourceRow} (Id 2): Id duplicado en el CSV; se cargan ambas.`,
    );
    const secondId50 = loaded.products.filter(
      (product) => product.sourceId === 50,
    )[1];
    expect(loaded.warnings).toContain(
      `Fila ${secondId50.sourceRow} (Id 50): Id duplicado en el CSV; se cargan ambas.`,
    );
  });

  it('keeps an invalid UPC raw and leaves upc_code null', () => {
    expect(byId(103)).toMatchObject({
      upcRaw: '10433218194',
      upcCode: null,
    });
    expect(byId(104)).toMatchObject({ upcRaw: '4.24E+11', upcCode: null });
    expect(byId(105)).toMatchObject({
      upcRaw: '32871O122691',
      upcCode: null,
    });
    expect(byId(107)).toMatchObject({
      upcRaw: ' 863794026546 ',
      upcCode: '863794026546',
    });
    for (const sourceId of [103, 104, 105]) {
      const product = byId(sourceId);
      expect(loaded.warnings).toContain(
        `Fila ${product.sourceRow} (Id ${sourceId}): UPC inválido "${product.upcRaw}"; upc_code queda NULL.`,
      );
    }
  });

  it('derives the category from the subcategory when they disagree or it is empty', () => {
    expect(byId(112).subCategoryCode).toBe('LAC-LEC');
    expect(
      loaded.subCategories.find((sub) => sub.code === 'LAC-LEC')?.categoryCode,
    ).toBe('LAC');
    expect(loaded.warnings).toContain(
      `Fila ${byId(112).sourceRow} (Id 112): categoría BEB no coincide con subcategoría LAC-LEC; se usa LAC.`,
    );
    expect(byId(113).subCategoryCode).toBe('LIM-PAP');
    expect(
      loaded.subCategories.find((sub) => sub.code === 'LIM-PAP')?.categoryCode,
    ).toBe('LIM');
  });

  it('loads an empty subcategory, an empty description, and inverted dates as they are', () => {
    expect(byId(114)).toMatchObject({
      categoryCode: 'SNK',
      subCategoryCode: null,
    });
    expect(loaded.warnings).toContain(
      `Fila ${byId(114).sourceRow} (Id 114): subcategoría vacía; el producto queda sin subcategoría.`,
    );
    expect(byId(111).upcDescription).toBe('');
    expect(byId(117).dateAdded?.toISOString()).toBe('2026-06-20T10:00:00.000Z');
    expect(byId(117).updatedDate?.toISOString()).toBe(
      '2026-01-05T09:00:00.000Z',
    );
    expect(loaded.warnings).toContain(
      `Fila ${byId(117).sourceRow} (Id 117): UpdatedDate anterior a DateAdded; se carga tal cual.`,
    );
  });

  it('joins extra columns, keeps quoted commas, and uppercases codes', () => {
    expect(byId(118).upcDescription).toBe(
      'Cereal Maíz Azucarado 500g, Pack 2',
    );
    expect(byId(109).upcDescription).toBe(
      'Galletas de Avena, Pasas y Miel 300g',
    );
    expect(byId(110).upcDescription).toBe('Agua "Premium" Alcalina 600ml');
    expect(byId(108)).toMatchObject({
      categoryCode: 'LAC',
      subCategoryCode: 'LAC-YOG',
    });
    expect(byId(116).dateAdded?.toISOString()).toBe('2026-03-15T10:00:00.000Z');
  });

  it('points the default path at the repository CSV', () => {
    expect(defaultCsvPath(join('repo', 'api', 'dist', 'load'))).toBe(
      join('repo', 'data', 'productos.csv'),
    );
  });
});
