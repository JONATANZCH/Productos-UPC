import { Controller, Post } from '@nestjs/common';
import { LoadService } from './load.service';

@Controller()
export class LoadController {
  constructor(private readonly loadService: LoadService) {}

  @Post('load')
  load() {
    return this.loadService.loadFromDefaultCsv();
  }
}
