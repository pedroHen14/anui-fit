import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DietsService } from './diets.service';

@ApiTags('diets')
@Controller('diets')
export class DietsController {
  constructor(_service: DietsService) {}
}
