import { getMetadataArgsStorage } from 'typeorm';
import { Category } from './category.entity';
import { Product } from './product.entity';
import { SubCategory } from './subcategory.entity';
import { User } from './user.entity';

function column(target: Function, propertyName: string) {
  return getMetadataArgsStorage()
    .filterColumns(target)
    .find((item) => {
      return item.propertyName === propertyName;
    });
}

describe('catalog schema', () => {
  it('stores category and subcategory codes as primary keys', () => {
    expect(getMetadataArgsStorage().filterTables(Category)[0]?.name).toBe(
      'categories',
    );
    expect(column(Category, 'code')?.options.primary).toBe(true);
    expect(getMetadataArgsStorage().filterTables(SubCategory)[0]?.name).toBe(
      'subcategories',
    );
    expect(
      getMetadataArgsStorage().filterJoinColumns(SubCategory, 'category')[0]
        ?.name,
    ).toBe('category_code');
  });

  it('keeps product load columns and a nullable bigint upc', () => {
    expect(column(Product, 'sourceRow')?.options).toMatchObject({
      name: 'source_row',
      type: 'int',
      unique: true,
    });
    expect(column(Product, 'sourceId')?.options).toMatchObject({
      name: 'source_id',
      type: 'int',
    });
    expect(column(Product, 'upcRaw')?.options).toMatchObject({
      name: 'upc_raw',
      type: 'text',
      nullable: true,
    });
    expect(column(Product, 'upcCode')?.options).toMatchObject({
      name: 'upc_code',
      type: 'bigint',
      nullable: true,
    });

    const upcIndex = getMetadataArgsStorage()
      .filterIndices(Product)
      .find((index) => index.name === 'idx_products_upc_code');
    expect(upcIndex).toBeDefined();
    expect(upcIndex?.unique).toBeFalsy();

    const subCategory = getMetadataArgsStorage()
      .filterRelations(Product)
      .find((relation) => relation.propertyName === 'subCategory');
    expect(subCategory?.options.nullable).toBe(true);
    expect(
      getMetadataArgsStorage().filterJoinColumns(Product, 'subCategory')[0]
        ?.name,
    ).toBe('subcategory_code');
  });

  it('stores the user password as readable text with a unique username', () => {
    expect(getMetadataArgsStorage().filterTables(User)[0]?.name).toBe('users');
    expect(column(User, 'username')?.options.unique).toBe(true);
    expect(column(User, 'password')?.options.type).toBe('text');
  });
});
