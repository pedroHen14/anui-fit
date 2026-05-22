import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { MealLogsService } from './meal-logs.service';

@ApiTags('meal-logs')
@Controller('meal-logs')
export class MealLogsController {
  constructor(_service: MealLogsService) {}
}
