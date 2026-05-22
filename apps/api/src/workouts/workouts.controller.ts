import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { WorkoutsService } from './workouts.service';

@ApiTags('workouts')
@Controller('workouts')
export class WorkoutsController {
  constructor(_service: WorkoutsService) {}
}
