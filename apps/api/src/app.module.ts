import { Module } from '@nestjs/common';
import { ConfigModule } from './config/config.module';
import { PrismaModule } from './prisma/prisma.module';
import { SharedModule } from './shared/shared.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { AnamneseModule } from './anamnese/anamnese.module';
import { AiGenerationModule } from './ai-generation/ai-generation.module';
import { WorkoutsModule } from './workouts/workouts.module';
import { DietsModule } from './diets/diets.module';
import { MealLogsModule } from './meal-logs/meal-logs.module';
import { WorkoutLogsModule } from './workout-logs/workout-logs.module';
import { ChatModule } from './chat/chat.module';
import { PlansModule } from './plans/plans.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { PaymentsModule } from './payments/payments.module';

@Module({
  imports: [
    ConfigModule,
    PrismaModule,
    SharedModule,
    AuthModule,
    UsersModule,
    AnamneseModule,
    AiGenerationModule,
    WorkoutsModule,
    DietsModule,
    MealLogsModule,
    WorkoutLogsModule,
    ChatModule,
    PlansModule,
    SubscriptionsModule,
    PaymentsModule,
  ],
})
export class AppModule {}
