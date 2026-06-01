import { join } from 'path';
import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { HealthModule } from './health/health.module';
import { TradingModule } from './trading/trading.module';

// Compiled backend runs from packages/backend/dist, so the React build at
// packages/frontend/dist resolves two levels up, then into frontend/dist.
const frontendDist = join(__dirname, '..', '..', 'frontend', 'dist');

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: frontendDist,
      // @nestjs/serve-static v4 matches exclude globs with path-to-regexp@0.2.5,
      // where '/api/(.*)' covers '/api', '/api/health', '/api/tasks', etc.
      exclude: ['/api/(.*)'],
    }),
    HealthModule,
    TradingModule,
  ],
})
export class AppModule {}
