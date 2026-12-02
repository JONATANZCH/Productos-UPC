import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { LoadService } from './load.service';

async function load() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });
  try {
    const summary = await app.get(LoadService).loadFromDefaultCsv();
    console.log(JSON.stringify(summary, null, 2));
  } finally {
    await app.close();
  }
}

void load();
