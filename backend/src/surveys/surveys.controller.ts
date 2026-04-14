import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { SurveysService } from './surveys.service';
import { CreateSurveyDto } from './dto/create-survey.dto';
import { UpdateSurveyDto } from './dto/update-survey.dto';
import { SubmitResponseDto } from './dto/submit-response.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ResultsGateway } from './results.gateway';

@Controller('surveys')
export class SurveysController {
  constructor(
    private surveysService: SurveysService,
    private resultsGateway: ResultsGateway,
  ) {}

  // ─── Admin (protected) ────────────────────────────────
  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.surveysService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.surveysService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() dto: CreateSurveyDto) {
    return this.surveysService.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSurveyDto) {
    return this.surveysService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/toggle')
  toggleActive(@Param('id', ParseIntPipe) id: number) {
    return this.surveysService.toggleActive(id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.surveysService.remove(id);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/results')
  getResults(@Param('id', ParseIntPipe) id: number) {
    return this.surveysService.getResults(id);
  }

  // ─── Public ────────────────────────────────────────────
  @Get('public/:slug')
  findBySlug(@Param('slug') slug: string) {
    return this.surveysService.findBySlug(slug);
  }

  @Post('public/:slug/respond')
  async submitResponse(
    @Param('slug') slug: string,
    @Body() dto: SubmitResponseDto,
  ) {
    const response = await this.surveysService.submitResponse(slug, dto);

    // Emit real-time update
    const survey = await this.surveysService.findBySlug(slug);
    const results = await this.surveysService.getResults(survey.id);
    this.resultsGateway.emitNewResponse(survey.id, results);

    return { message: '¡Respuesta enviada exitosamente!', responseId: response.id };
  }
}
