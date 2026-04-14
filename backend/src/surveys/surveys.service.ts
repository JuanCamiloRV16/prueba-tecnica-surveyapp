import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Survey, Question, Option, Response, Answer, QuestionType } from './entities';
import { CreateSurveyDto } from './dto/create-survey.dto';
import { UpdateSurveyDto } from './dto/update-survey.dto';
import { SubmitResponseDto } from './dto/submit-response.dto';

@Injectable()
export class SurveysService {
  constructor(
    @InjectRepository(Survey) private surveyRepo: Repository<Survey>,
    @InjectRepository(Question) private questionRepo: Repository<Question>,
    @InjectRepository(Option) private optionRepo: Repository<Option>,
    @InjectRepository(Response) private responseRepo: Repository<Response>,
    @InjectRepository(Answer) private answerRepo: Repository<Answer>,
    private dataSource: DataSource,
  ) {}

  private generateSlug(title: string): string {
    return (
      title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      Date.now().toString(36)
    );
  }

  async findAll(): Promise<Survey[]> {
    return this.surveyRepo.find({
      order: { createdAt: 'DESC' },
      relations: ['questions', 'questions.options'],
    });
  }

  async findOne(id: number): Promise<Survey> {
    const survey = await this.surveyRepo.findOne({
      where: { id },
      relations: ['questions', 'questions.options'],
    });
    if (!survey) throw new NotFoundException('Encuesta no encontrada');
    return survey;
  }

  async findBySlug(slug: string): Promise<Survey> {
    const survey = await this.surveyRepo.findOne({
      where: { slug, isActive: true },
      relations: ['questions', 'questions.options'],
    });
    if (!survey) throw new NotFoundException('Encuesta no encontrada o inactiva');
    // Sort questions and options by order
    survey.questions.sort((a, b) => a.order - b.order);
    survey.questions.forEach((q) => q.options?.sort((a, b) => a.order - b.order));
    return survey;
  }

  async create(dto: CreateSurveyDto): Promise<Survey> {
    const slug = this.generateSlug(dto.title);

    const survey = this.surveyRepo.create({
      title: dto.title,
      description: dto.description,
      slug,
      questions: dto.questions.map((q, qi) => ({
        text: q.text,
        type: q.type,
        order: q.order ?? qi,
        required: q.required ?? false,
        options:
          q.type === QuestionType.MULTIPLE_CHOICE && q.options
            ? q.options.map((o, oi) => ({
                text: o.text,
                order: o.order ?? oi,
              }))
            : [],
      })),
    });

    return this.surveyRepo.save(survey);
  }

  async update(id: number, dto: UpdateSurveyDto): Promise<Survey> {
    const survey = await this.findOne(id);

    if (dto.title !== undefined) survey.title = dto.title;
    if (dto.description !== undefined) survey.description = dto.description;
    if (dto.isActive !== undefined) survey.isActive = dto.isActive;

    if (dto.questions) {
      // Delete old questions (cascade deletes options)
      await this.questionRepo.delete({ surveyId: id });

      survey.questions = dto.questions.map((q, qi) => {
        const question = new Question();
        question.text = q.text;
        question.type = q.type;
        question.order = q.order ?? qi;
        question.required = q.required ?? false;
        question.surveyId = id;
        question.options =
          q.type === QuestionType.MULTIPLE_CHOICE && q.options
            ? q.options.map((o, oi) => {
                const opt = new Option();
                opt.text = o.text;
                opt.order = o.order ?? oi;
                return opt;
              })
            : [];
        return question;
      });
    }

    return this.surveyRepo.save(survey);
  }

  async toggleActive(id: number): Promise<Survey> {
    const survey = await this.findOne(id);
    survey.isActive = !survey.isActive;
    return this.surveyRepo.save(survey);
  }

  async remove(id: number): Promise<void> {
    const survey = await this.findOne(id);
    await this.surveyRepo.remove(survey);
  }

  async submitResponse(slug: string, dto: SubmitResponseDto): Promise<Response> {
    const survey = await this.findBySlug(slug);

    // Validate required questions
    const requiredIds = survey.questions
      .filter((q) => q.required)
      .map((q) => q.id);
    const answeredIds = dto.answers.map((a) => a.questionId);
    const missing = requiredIds.filter((id) => !answeredIds.includes(id));
    if (missing.length > 0) {
      throw new BadRequestException(
        `Preguntas obligatorias sin responder: ${missing.join(', ')}`,
      );
    }

    // Validate question IDs belong to survey
    const validQuestionIds = survey.questions.map((q) => q.id);
    for (const answer of dto.answers) {
      if (!validQuestionIds.includes(answer.questionId)) {
        throw new BadRequestException(
          `La pregunta ${answer.questionId} no pertenece a esta encuesta`,
        );
      }
    }

    const response = this.responseRepo.create({
      surveyId: survey.id,
      respondentName: dto.respondentName,
      answers: dto.answers.map((a) => {
        const answer = new Answer();
        answer.questionId = a.questionId;
        answer.optionId = a.optionId || null;
        answer.textValue = a.textValue || null;
        answer.numericValue = a.numericValue ?? null;
        return answer;
      }),
    });

    return this.responseRepo.save(response);
  }

  async getResults(id: number) {
    const survey = await this.findOne(id);
    const totalResponses = await this.responseRepo.count({
      where: { surveyId: id },
    });

    const questionResults = await Promise.all(
      survey.questions.map(async (question) => {
        const answers = await this.answerRepo.find({
          where: { questionId: question.id },
          relations: ['option'],
        });

        let data: any = {};

        switch (question.type) {
          case QuestionType.MULTIPLE_CHOICE:
            data = {
              options: question.options.map((opt) => ({
                id: opt.id,
                text: opt.text,
                count: answers.filter((a) => a.optionId === opt.id).length,
              })),
            };
            break;

          case QuestionType.YES_NO:
            const yesCount = answers.filter(
              (a) => a.textValue?.toLowerCase() === 'yes' || a.textValue?.toLowerCase() === 'sí',
            ).length;
            data = {
              yes: yesCount,
              no: answers.length - yesCount,
            };
            break;

          case QuestionType.SCALE:
            const values = answers
              .map((a) => a.numericValue)
              .filter((v) => v !== null);
            const avg =
              values.length > 0
                ? values.reduce((s, v) => s + v, 0) / values.length
                : 0;
            const distribution: Record<number, number> = {};
            for (let i = 1; i <= 10; i++) distribution[i] = 0;
            values.forEach((v) => {
              if (distribution[v] !== undefined) distribution[v]++;
            });
            data = { average: Math.round(avg * 100) / 100, distribution };
            break;

          case QuestionType.FREE_TEXT:
            data = {
              responses: answers
                .filter((a) => a.textValue)
                .map((a) => ({
                  text: a.textValue,
                  date: a.response?.createdAt,
                })),
            };
            break;
        }

        return {
          questionId: question.id,
          text: question.text,
          type: question.type,
          totalAnswers: answers.length,
          data,
        };
      }),
    );

    return {
      surveyId: survey.id,
      title: survey.title,
      totalResponses,
      questions: questionResults,
    };
  }
}
