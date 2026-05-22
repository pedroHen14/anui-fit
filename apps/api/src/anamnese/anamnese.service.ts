import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnamneseService {
  constructor(_prisma: PrismaService) {}
}
