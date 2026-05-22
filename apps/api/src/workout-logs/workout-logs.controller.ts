import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { WorkoutLogsService } from './workout-logs.service';

@ApiTags('workout-logs')
@Controller('workout-logs')
export class WorkoutLogsController {
  constructor(_service: WorkoutLogsService) {}
}
