import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AnamneseService } from './anamnese.service';

@ApiTags('anamnese')
@Controller('anamnese')
export class AnamneseController {
  constructor(_service: AnamneseService) {}
}
