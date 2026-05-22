import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AiGenerationService } from './ai-generation.service';

@ApiTags('ai-generation')
@Controller('ai-generation')
export class AiGenerationController {
  constructor(_service: AiGenerationService) {}
}
