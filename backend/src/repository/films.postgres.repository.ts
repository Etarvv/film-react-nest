import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { DataSource, Repository } from 'typeorm';
import { FilmDto, SessionDto } from '../films/films.dto';
import { FilmsRepository, SeatReservation } from './films.repository';
import { Film } from './film.entity';
import { Schedule } from './schedule.entity';

class SeatsTakenError extends Error {}

@Injectable()
export class PostgresFilmsRepository extends FilmsRepository {
  constructor(
    @InjectRepository(Film) private readonly films: Repository<Film>,
    private readonly dataSource: DataSource,
  ) {
    super();
  }

  private toFilmDto(f: Film): FilmDto {
    const {
      id,
      rating,
      director,
      tags,
      image,
      cover,
      title,
      about,
      description,
    } = f;
    return {
      id,
      rating,
      director,
      tags,
      image,
      cover,
      title,
      about,
      description,
    };
  }

  private toSessionDto(s: Schedule): SessionDto {
    const { id, daytime, hall, rows, seats, price, taken } = s;
    return {
      id,
      daytime,
      hall: String(hall),
      rows,
      seats,
      price,
      taken: [...taken],
    };
  }

  async findAll() {
    const films = await this.films.find();
    return films.map((f) => this.toFilmDto(f));
  }

  async findSchedule(filmId: string) {
    if (!isUUID(filmId)) return null;
    const film = await this.films.findOne({
      where: { id: filmId },
      relations: { schedule: true },
      order: { schedule: { daytime: 'ASC' } },
    });
    return film ? film.schedule.map((s) => this.toSessionDto(s)) : null;
  }

  async reserveSeats(reservations: SeatReservation[]) {
    if (reservations.some((r) => !isUUID(r.filmId) || !isUUID(r.sessionId))) {
      return false;
    }

    const ordered = [...reservations].sort((a, b) =>
      a.sessionId.localeCompare(b.sessionId),
    );

    try {
      await this.dataSource.transaction(async (manager) => {
        for (const { filmId, sessionId, seats } of ordered) {
          const session = await manager.findOne(Schedule, {
            where: { id: sessionId, filmId },
            lock: { mode: 'pessimistic_write' },
          });
          if (!session || seats.some((s) => session.taken.includes(s))) {
            throw new SeatsTakenError();
          }
          session.taken = [...session.taken, ...seats];
          await manager.save(session);
        }
      });
      return true;
    } catch (error) {
      if (error instanceof SeatsTakenError) return false;
      throw error;
    }
  }
}
