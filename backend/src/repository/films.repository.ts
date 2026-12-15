import { FilmDto, SessionDto } from '../films/films.dto';

export interface SeatReservation {
  filmId: string;
  sessionId: string;
  seats: string[];
}

export abstract class FilmsRepository {
  abstract findAll(): Promise<FilmDto[]>;
  abstract findSchedule(filmId: string): Promise<SessionDto[] | null>;
  abstract reserveSeats(reservations: SeatReservation[]): Promise<boolean>;
}
