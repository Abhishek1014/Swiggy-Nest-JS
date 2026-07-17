import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('healthCheck', () => {
    it('should return API health status', () => {
      const result = appController.healthCheck();
      expect(result.status).toBe('UP');
      expect(result.message).toBe('API is running');
      expect(result.timestamp).toBeDefined();
    });
  });
});
