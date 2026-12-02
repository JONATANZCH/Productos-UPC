import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { SubCategory } from './subcategory.entity';

@Entity('products')
@Index('idx_products_upc_code', ['upcCode'])
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'source_row', type: 'int', unique: true })
  sourceRow: number;

  @Column({ name: 'source_id', type: 'int' })
  sourceId: number;

  @Column({ name: 'upc_code', type: 'bigint', nullable: true })
  upcCode: string | null;

  @Column({ name: 'upc_raw', type: 'text', nullable: true })
  upcRaw: string | null;

  @Column({ name: 'upc_description', type: 'text' })
  upcDescription: string;

  @ManyToOne(() => SubCategory, (subCategory) => subCategory.products, {
    nullable: true,
  })
  @JoinColumn({ name: 'subcategory_code' })
  subCategory: SubCategory | null;

  @Column({ name: 'date_added', type: 'timestamptz', nullable: true })
  dateAdded: Date | null;

  @Column({ name: 'updated_date', type: 'timestamptz', nullable: true })
  updatedDate: Date | null;

  @Column({ name: 'added_by', type: 'varchar', nullable: true })
  addedBy: string | null;

  @Column({ name: 'modified_by', type: 'varchar', nullable: true })
  modifiedBy: string | null;
}
