import {
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';
import { Category } from './category.entity';
import { Product } from './product.entity';

@Entity('subcategories')
export class SubCategory {
  @PrimaryColumn({ type: 'varchar' })
  code: string;

  @ManyToOne(() => Category, (category) => category.subCategories)
  @JoinColumn({ name: 'category_code' })
  category: Category;

  @OneToMany(() => Product, (product) => product.subCategory)
  products: Product[];
}
