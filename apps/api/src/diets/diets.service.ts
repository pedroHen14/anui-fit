import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DietsService {
  constructor(_prisma: PrismaService) {}
}
