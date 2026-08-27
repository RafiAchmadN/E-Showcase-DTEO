import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LogbookController } from './logbook.controller';
import { LogbookService } from './logbook.service';
import { LogbookEntry } from './logbook-entry.entity';

@Module({
  imports: [TypeOrmModule.forFeature([LogbookEntry])],
  controllers: [LogbookController],
  providers: [LogbookService],
  exports: [LogbookService],
})
export class LogbookModule {}
