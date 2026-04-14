import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { SurveysService } from './surveys.service';
import { Survey, Question, Option, Response, Answer, QuestionType } from './entities';

describe('SurveysService', () => {
  let service: SurveysService;
  let surveyRepo: any;
  let questionRepo: any;
  let optionRepo: any;
  let responseRepo: any;
  let answerRepo: any;

  const mockSurvey: Partial<Survey> = {
    id: 1,
    title: 'Test Survey',
    description: 'A test survey',
    slug: 'test-survey-abc123',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    questions: [
      {
        id: 1,
        text: '¿Pregunta de opción múltiple?',
        type: QuestionType.MULTIPLE_CHOICE,
        order: 0,
        required: true,
        surveyId: 1,
        options: [
          { id: 1, text: 'Opción A', order: 0, questionId: 1 } as Option,
          { id: 2, text: 'Opción B', order: 1, questionId: 1 } as Option,
        ],
      } as Question,
      {
        id: 2,
        text: '¿Texto libre?',
        type: QuestionType.FREE_TEXT,
        order: 1,
        required: false,
        surveyId: 1,
        options: [],
      } as Question,
    ],
  };

  beforeEach(async () => {
    surveyRepo = {
      find: jest.fn().mockResolvedValue([mockSurvey]),
      findOne: jest.fn(),
      create: jest.fn((data) => ({ ...data })),
      save: jest.fn((data) => Promise.resolve({ id: 1, ...data })),
      remove: jest.fn().mockResolvedValue(undefined),
    };

    questionRepo = {
      delete: jest.fn().mockResolvedValue(undefined),
    };

    optionRepo = {};
    responseRepo = {
      create: jest.fn((data) => ({ ...data })),
      save: jest.fn((data) => Promise.resolve({ id: 1, ...data })),
      count: jest.fn().mockResolvedValue(5),
    };

    answerRepo = {
      find: jest.fn().mockResolvedValue([]),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SurveysService,
        { provide: getRepositoryToken(Survey), useValue: surveyRepo },
        { provide: getRepositoryToken(Question), useValue: questionRepo },
        { provide: getRepositoryToken(Option), useValue: optionRepo },
        { provide: getRepositoryToken(Response), useValue: responseRepo },
        { provide: getRepositoryToken(Answer), useValue: answerRepo },
        { provide: DataSource, useValue: {} },
      ],
    }).compile();

    service = module.get<SurveysService>(SurveysService);
  });

  describe('findAll', () => {
    it('should return all surveys', async () => {
      const result = await service.findAll();
      expect(result).toEqual([mockSurvey]);
      expect(surveyRepo.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a survey by id', async () => {
      surveyRepo.findOne.mockResolvedValue(mockSurvey);
      const result = await service.findOne(1);
      expect(result).toEqual(mockSurvey);
    });

    it('should throw NotFoundException if not found', async () => {
      surveyRepo.findOne.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findBySlug', () => {
    it('should return active survey by slug', async () => {
      surveyRepo.findOne.mockResolvedValue(mockSurvey);
      const result = await service.findBySlug('test-survey-abc123');
      expect(result.title).toBe('Test Survey');
    });

    it('should throw NotFoundException if not found', async () => {
      surveyRepo.findOne.mockResolvedValue(null);
      await expect(service.findBySlug('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create a survey with questions and options', async () => {
      const dto = {
        title: 'New Survey',
        description: 'Description',
        questions: [
          {
            text: 'Q1',
            type: QuestionType.MULTIPLE_CHOICE,
            required: true,
            options: [{ text: 'A' }, { text: 'B' }],
          },
          {
            text: 'Q2',
            type: QuestionType.FREE_TEXT,
          },
        ],
      };

      const result = await service.create(dto);

      expect(surveyRepo.create).toHaveBeenCalled();
      expect(surveyRepo.save).toHaveBeenCalled();
      expect(result).toBeDefined();
      expect(result.title).toBe('New Survey');
    });
  });

  describe('update', () => {
    it('should update survey title and questions', async () => {
      surveyRepo.findOne.mockResolvedValue({ ...mockSurvey });

      const dto = {
        title: 'Updated Title',
        questions: [
          {
            text: 'Updated Q',
            type: QuestionType.YES_NO,
            required: true,
          },
        ],
      };

      await service.update(1, dto);

      expect(questionRepo.delete).toHaveBeenCalledWith({ surveyId: 1 });
      expect(surveyRepo.save).toHaveBeenCalled();
    });
  });

  describe('toggleActive', () => {
    it('should toggle isActive status', async () => {
      const survey = { ...mockSurvey, isActive: true };
      surveyRepo.findOne.mockResolvedValue(survey);

      await service.toggleActive(1);

      expect(survey.isActive).toBe(false);
      expect(surveyRepo.save).toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('should delete a survey', async () => {
      surveyRepo.findOne.mockResolvedValue(mockSurvey);

      await service.remove(1);

      expect(surveyRepo.remove).toHaveBeenCalledWith(mockSurvey);
    });
  });

  describe('submitResponse', () => {
    it('should save a response', async () => {
      surveyRepo.findOne.mockResolvedValue(mockSurvey);

      const dto = {
        respondentName: 'John',
        answers: [
          { questionId: 1, optionId: 1 },
          { questionId: 2, textValue: 'Some text' },
        ],
      };

      const result = await service.submitResponse('test-survey-abc123', dto);
      expect(responseRepo.save).toHaveBeenCalled();
      expect(result).toBeDefined();
    });

    it('should throw BadRequestException if required question missing', async () => {
      surveyRepo.findOne.mockResolvedValue(mockSurvey);

      const dto = {
        answers: [
          { questionId: 2, textValue: 'Text' },
          // Missing required question 1
        ],
      };

      await expect(
        service.submitResponse('test-survey-abc123', dto),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException if question not in survey', async () => {
      surveyRepo.findOne.mockResolvedValue(mockSurvey);

      const dto = {
        answers: [
          { questionId: 1, optionId: 1 },
          { questionId: 999, textValue: 'Invalid' },
        ],
      };

      await expect(
        service.submitResponse('test-survey-abc123', dto),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('getResults', () => {
    it('should return aggregated results', async () => {
      surveyRepo.findOne.mockResolvedValue(mockSurvey);
      answerRepo.find.mockResolvedValue([]);
      responseRepo.count.mockResolvedValue(5);

      const result = await service.getResults(1);

      expect(result.surveyId).toBe(1);
      expect(result.title).toBe('Test Survey');
      expect(result.totalResponses).toBe(5);
      expect(result.questions).toHaveLength(2);
    });
  });
});
