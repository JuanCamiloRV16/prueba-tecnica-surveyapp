import { Test, TestingModule } from '@nestjs/testing';
import { SurveysController } from './surveys.controller';
import { SurveysService } from './surveys.service';
import { ResultsGateway } from './results.gateway';

describe('SurveysController', () => {
  let controller: SurveysController;
  let service: any;
  let gateway: any;

  beforeEach(async () => {
    service = {
      findAll: jest.fn().mockResolvedValue([{ id: 1, title: 'Survey' }]),
      findOne: jest.fn().mockResolvedValue({ id: 1, title: 'Survey' }),
      create: jest.fn().mockResolvedValue({ id: 1, title: 'New Survey', slug: 'new-survey' }),
      update: jest.fn().mockResolvedValue({ id: 1, title: 'Updated' }),
      toggleActive: jest.fn().mockResolvedValue({ id: 1, isActive: false }),
      remove: jest.fn().mockResolvedValue(undefined),
      getResults: jest.fn().mockResolvedValue({ surveyId: 1, totalResponses: 5 }),
      findBySlug: jest.fn().mockResolvedValue({ id: 1, slug: 'test' }),
      submitResponse: jest.fn().mockResolvedValue({ id: 1 }),
    };

    gateway = {
      emitNewResponse: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [SurveysController],
      providers: [
        { provide: SurveysService, useValue: service },
        { provide: ResultsGateway, useValue: gateway },
      ],
    }).compile();

    controller = module.get<SurveysController>(SurveysController);
  });

  it('findAll should return surveys', async () => {
    const result = await controller.findAll();
    expect(result).toHaveLength(1);
    expect(service.findAll).toHaveBeenCalled();
  });

  it('findOne should return a single survey', async () => {
    const result = await controller.findOne(1);
    expect(result.id).toBe(1);
  });

  it('create should return new survey', async () => {
    const dto = { title: 'New Survey', questions: [] };
    const result = await controller.create(dto);
    expect(result.id).toBe(1);
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('update should call service update', async () => {
    const dto = { title: 'Updated' };
    const result = await controller.update(1, dto);
    expect(result.title).toBe('Updated');
  });

  it('toggleActive should toggle survey', async () => {
    const result = await controller.toggleActive(1);
    expect(result.isActive).toBe(false);
  });

  it('remove should delete survey', async () => {
    await controller.remove(1);
    expect(service.remove).toHaveBeenCalledWith(1);
  });

  it('getResults should return results', async () => {
    const result = await controller.getResults(1);
    expect(result.totalResponses).toBe(5);
  });

  it('findBySlug should return public survey', async () => {
    const result = await controller.findBySlug('test');
    expect(result.slug).toBe('test');
  });

  it('submitResponse should save and emit via websocket', async () => {
    const dto = { answers: [{ questionId: 1, optionId: 1 }] };
    const result = await controller.submitResponse('test', dto);
    expect(result.message).toContain('exitosamente');
    expect(gateway.emitNewResponse).toHaveBeenCalled();
  });
});
