import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  createTypeOrmOptions,
  rootEnvFilePath,
} from './database/typeorm.options';
import { LoadModule } from './load/load.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: rootEnvFilePath(__dirname),
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        createTypeOrmOptions(config.getOrThrow<string>('DATABASE_URL')),
    }),
    LoadModule,
  ],
})
export class AppModule {}
