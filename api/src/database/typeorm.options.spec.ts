import { join } from 'path';
import { QueryRunner } from 'typeorm';
import { InitialSchema1733100000000 } from '../migrations/1733100000000-InitialSchema';
import { createTypeOrmOptions, rootEnvFilePath } from './typeorm.options';

describe('TypeORM setup', () => {
  it('reads the repository root .env from the compiled api folder', () => {
    expect(rootEnvFilePath(join('repo', 'api', 'dist'))).toBe(
      join('repo', '.env'),
    );
  });

  it('runs migrations on startup and does not synchronize the schema', () => {
    const options = createTypeOrmOptions(
      'postgresql://prueba:prueba123@localhost:5432/productos_upc',
    );

    expect(options.type).toBe('postgres');
    expect(options.url).toContain('productos_upc');
    expect(options.migrationsRun).toBe(true);
    expect(options.synchronize).toBe(false);
    expect(options.migrations).toEqual([InitialSchema1733100000000]);
  });

  it('creates categories, subcategories, products and users', async () => {
    const queries: string[] = [];
    const queryRunner = {
      query: (sql: string) => {
        queries.push(sql);
        return Promise.resolve();
      },
    };

    await new InitialSchema1733100000000().up(queryRunner as QueryRunner);

    const sql = queries.join('\n').toLowerCase();
    expect(sql).toContain('create table "categories"');
    expect(sql).toContain('create table "subcategories"');
    expect(sql).toContain('create table "products"');
    expect(sql).toContain('create table "users"');
    expect(sql).toContain('"source_row" integer not null');
    expect(sql).toContain('"source_id" integer not null');
    expect(sql).toContain('"upc_raw" text');
    expect(sql).toContain('"upc_code" bigint');
    expect(sql).not.toContain('"upc_code" bigint not null');
    expect(sql).toContain('unique ("source_row")');
    expect(sql).toContain('create index "idx_products_upc_code"');
  });
});
