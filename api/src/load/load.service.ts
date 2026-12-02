import { readFile } from 'fs/promises';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Category } from '../entities/category.entity';
import { Product } from '../entities/product.entity';
import { SubCategory } from '../entities/subcategory.entity';
import { User } from '../entities/user.entity';
import { defaultCsvPath, normalizeCsv, NormalizedProduct } from './csv';

export const SEED_USERS = [
  {
    username: 'admin@prueba.local',
    password: 'Admin123!',
    role: 'admin',
  },
  {
    username: 'manager@prueba.local',
    password: 'Manager123!',
    role: 'manager',
  },
];

export interface LoadSummary {
  categories: number;
  subcategories: number;
  products: number;
  users: number;
  warnings: string[];
}

@Injectable()
export class LoadService {
  constructor(private readonly dataSource: DataSource) {}

  loadFromDefaultCsv(): Promise<LoadSummary> {
    return this.loadCsv(defaultCsvPath(__dirname));
  }

  async loadCsv(csvPath: string): Promise<LoadSummary> {
    const normalized = normalizeCsv(await readFile(csvPath, 'utf8'));

    await this.dataSource.transaction(async (manager) => {
      for (const category of normalized.categories) {
        await manager.query(
          `INSERT INTO categories (code, name)
           VALUES ($1, $2)
           ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name`,
          [category.code, category.name],
        );
      }
      for (const subCategory of normalized.subCategories) {
        await manager.query(
          `INSERT INTO subcategories (code, category_code)
           VALUES ($1, $2)
           ON CONFLICT (code) DO UPDATE SET category_code = EXCLUDED.category_code`,
          [subCategory.code, subCategory.categoryCode],
        );
      }
      for (const product of normalized.products) {
        await manager.query(
          `INSERT INTO products (
             source_row, source_id, upc_code, upc_raw, upc_description,
             subcategory_code, date_added, updated_date, added_by, modified_by
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (source_row) DO UPDATE SET
             source_id = EXCLUDED.source_id,
             upc_code = EXCLUDED.upc_code,
             upc_raw = EXCLUDED.upc_raw,
             upc_description = EXCLUDED.upc_description,
             subcategory_code = EXCLUDED.subcategory_code,
             date_added = EXCLUDED.date_added,
             updated_date = EXCLUDED.updated_date,
             added_by = EXCLUDED.added_by,
             modified_by = EXCLUDED.modified_by`,
          productValues(product),
        );
      }
      for (const user of SEED_USERS) {
        await manager.query(
          `INSERT INTO users (username, password, role)
           VALUES ($1, $2, $3)
           ON CONFLICT (username) DO UPDATE SET
             password = EXCLUDED.password,
             role = EXCLUDED.role`,
          [user.username, user.password, user.role],
        );
      }
    });

    const [categories, subcategories, products, users] = await Promise.all([
      this.dataSource.getRepository(Category).count(),
      this.dataSource.getRepository(SubCategory).count(),
      this.dataSource.getRepository(Product).count(),
      this.dataSource.getRepository(User).count(),
    ]);

    return {
      categories,
      subcategories,
      products,
      users,
      warnings: normalized.warnings,
    };
  }
}

function productValues(product: NormalizedProduct): unknown[] {
  return [
    product.sourceRow,
    product.sourceId,
    product.upcCode,
    product.upcRaw,
    product.upcDescription,
    product.subCategoryCode,
    product.dateAdded,
    product.updatedDate,
    product.addedBy,
    product.modifiedBy,
  ];
}
