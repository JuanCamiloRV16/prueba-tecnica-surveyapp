import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: any;

  beforeEach(async () => {
    authService = {
      login: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  describe('login', () => {
    it('should return access_token on valid login', async () => {
      const mockResponse = { access_token: 'jwt-token', username: 'admin' };
      authService.login.mockResolvedValue(mockResponse);

      const result = await controller.login({ username: 'admin', password: 'admin123' });

      expect(result).toEqual(mockResponse);
      expect(authService.login).toHaveBeenCalledWith('admin', 'admin123');
    });

    it('should propagate error from service', async () => {
      authService.login.mockRejectedValue(new Error('Credenciales inválidas'));

      await expect(
        controller.login({ username: 'wrong', password: 'wrong' }),
      ).rejects.toThrow('Credenciales inválidas');
    });
  });
});
