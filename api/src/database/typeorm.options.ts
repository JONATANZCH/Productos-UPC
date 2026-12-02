import { join } from 'path';
import { Category } from '../entities/category.entity';
import { Product } from '../entities/product.entity';
import { SubCategory } from '../entities/subcategory.entity';
import { User } from '../entities/user.entity';
import { InitialSchema1733100000000 } from '../migrations/1733100000000-InitialSchema';

export function rootEnvFilePath(moduleDir: string): string {
  return join(moduleDir, '..', '..', '.env');
}

export function createTypeOrmOptions(databaseUrl: string) {
  return {
    type: 'postgres' as const,
    url: databaseUrl,
    entities: [Category, SubCategory, Product, User],
    migrations: [InitialSchema1733100000000],
    migrationsRun: true,
    synchronize: false,
  };
}
