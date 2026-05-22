import { Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { EnvSchema, Env } from './env.schema';

@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      validate: (config: Record<string, unknown>): Env => {
        const parsed = EnvSchema.safeParse(config);
        if (!parsed.success) {
          throw new Error(
            `Config validation error:\n${parsed.error.errors
              .map((e) => `  ${e.path.join('.')}: ${e.message}`)
              .join('\n')}`,
          );
        }
        return parsed.data;
      },
    }),
  ],
})
export class ConfigModule {}
