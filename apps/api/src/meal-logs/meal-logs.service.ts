import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MealLogsService {
  constructor(_prisma: PrismaService) {}
}
