import { ResultsGateway } from './results.gateway';

describe('ResultsGateway', () => {
  let gateway: ResultsGateway;
  let mockServer: any;
  let mockClient: any;

  beforeEach(() => {
    gateway = new ResultsGateway();

    mockServer = {
      to: jest.fn().mockReturnThis(),
      emit: jest.fn(),
    };

    mockClient = {
      join: jest.fn(),
      leave: jest.fn(),
    };

    (gateway as any).server = mockServer;
  });

  it('should join a survey room', () => {
    const result = gateway.handleJoinSurvey(1, mockClient as any);
    expect(mockClient.join).toHaveBeenCalledWith('survey-1');
    expect(result).toEqual({ event: 'joined', room: 'survey-1' });
  });

  it('should leave a survey room', () => {
    gateway.handleLeaveSurvey(1, mockClient as any);
    expect(mockClient.leave).toHaveBeenCalledWith('survey-1');
  });

  it('should emit newResponse to the survey room', () => {
    const mockResults = { totalResponses: 10 };
    gateway.emitNewResponse(1, mockResults);
    expect(mockServer.to).toHaveBeenCalledWith('survey-1');
    expect(mockServer.emit).toHaveBeenCalledWith('newResponse', mockResults);
  });
});
