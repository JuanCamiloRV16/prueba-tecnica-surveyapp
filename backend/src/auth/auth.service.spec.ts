import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { Admin } from './admin.entity';

describe('AuthService', () => {
  let service: AuthService;
  let adminRepo: any;
  let jwtService: any;

  const mockAdmin: Admin = {
    id: 1,
    username: 'admin',
    passwordHash: '', // will be set in beforeAll
  };

  beforeAll(async () => {
    mockAdmin.passwordHash = await bcrypt.hash('admin123', 10);
  });

  beforeEach(async () => {
    adminRepo = {
      findOne: jest.fn(),
      save: jest.fn(),
    };

    jwtService = {
      sign: jest.fn().mockReturnValue('mock-jwt-token'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(Admin), useValue: adminRepo },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('seedAdmin', () => {
    it('should create admin if not exists', async () => {
      adminRepo.findOne.mockResolvedValue(null);
      adminRepo.save.mockResolvedValue(mockAdmin);

      await service.seedAdmin();

      expect(adminRepo.findOne).toHaveBeenCalledWith({ where: { username: 'admin' } });
      expect(adminRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({ username: 'admin' }),
      );
    });

    it('should not create admin if already exists', async () => {
      adminRepo.findOne.mockResolvedValue(mockAdmin);

      await service.seedAdmin();

      expect(adminRepo.save).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('should return JWT on valid credentials', async () => {
      adminRepo.findOne.mockResolvedValue(mockAdmin);

      const result = await service.login('admin', 'admin123');

      expect(result).toEqual({
        access_token: 'mock-jwt-token',
        username: 'admin',
      });
      expect(jwtService.sign).toHaveBeenCalledWith({ sub: 1, username: 'admin' });
    });

    it('should throw UnauthorizedException on wrong username', async () => {
      adminRepo.findOne.mockResolvedValue(null);

      await expect(service.login('wrong', 'admin123')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException on wrong password', async () => {
      adminRepo.findOne.mockResolvedValue(mockAdmin);

      await expect(service.login('admin', 'wrongpassword')).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('validateAdmin', () => {
    it('should return admin on valid credentials', async () => {
      adminRepo.findOne.mockResolvedValue(mockAdmin);

      const result = await service.validateAdmin('admin', 'admin123');
      expect(result).toEqual(mockAdmin);
    });
  });
});
