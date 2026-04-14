import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Survey, Question, Option, Response, Answer } from './entities';
import { SurveysController } from './surveys.controller';
import { SurveysService } from './surveys.service';
import { ResultsGateway } from './results.gateway';

@Module({
  imports: [TypeOrmModule.forFeature([Survey, Question, Option, Response, Answer])],
  controllers: [SurveysController],
  providers: [SurveysService, ResultsGateway],
})
export class SurveysModule {}
