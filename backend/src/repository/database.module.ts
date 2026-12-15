import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Film } from './film.entity';
import { Schedule } from './schedule.entity';
import { FilmsRepository } from './films.repository';
import { PostgresFilmsRepository } from './films.postgres.repository';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService): TypeOrmModuleOptions => {
        const driver = config.get<string>('DATABASE_DRIVER');
        if (driver !== 'postgres') {
          throw new Error(
            `Неподдерживаемый DATABASE_DRIVER "${driver}", ожидается "postgres"`,
          );
        }
        const url = new URL(
          config.get<string>('DATABASE_URL', 'postgres://localhost:5432/films'),
        );
        return {
          type: 'postgres',
          host: url.hostname,
          port: Number(url.port) || 5432,
          database: url.pathname.slice(1),
          username:
            config.get<string>('DATABASE_USERNAME') ??
            decodeURIComponent(url.username),
          password:
            config.get<string>('DATABASE_PASSWORD') ??
            decodeURIComponent(url.password),
          entities: [Film, Schedule],
          synchronize: false,
        };
      },
    }),
    TypeOrmModule.forFeature([Film, Schedule]),
  ],
  providers: [{ provide: FilmsRepository, useClass: PostgresFilmsRepository }],
  exports: [FilmsRepository],
})
export class DatabaseModule {}
