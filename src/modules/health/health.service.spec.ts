import { Test, TestingModule } from '@nestjs/testing';
import { HealthService } from './health.service';
import { PrismaService } from '@src/database/prisma.service';

describe('HealthService', () => {
  let service: HealthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HealthService,
        {
          provide: PrismaService,
          useValue: {
            $queryRaw: jest.fn().mockResolvedValue([{ ok: 1 }]),
          },
        },
      ],
    }).compile();

    service = module.get(HealthService);
  });

  it('returns UP when database responds', async () => {
    const result = await service.check();
    expect(result.status).toBe('UP');
    expect(result.database).toBe('up');
  });
});
