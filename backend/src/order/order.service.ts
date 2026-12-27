import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SessionDto } from '../films/films.dto';
import {
  FilmsRepository,
  SeatReservation,
} from '../repository/films.repository';
import { CreateOrderDto, OrderResponseDto, TicketDto } from './order.dto';

@Injectable()
export class OrderService {
  constructor(private readonly repo: FilmsRepository) {}

  async createOrder(dto: CreateOrderDto): Promise<OrderResponseDto> {
    const reservations = this.groupSeats(dto.tickets);

    const schedules = new Map<string, SessionDto[]>();
    for (const t of dto.tickets) {
      this.validateSeat(t, await this.getSession(t, schedules));
    }

    if (!(await this.repo.reserveSeats(reservations))) {
      throw new ConflictException('Одно из выбранных мест уже занято');
    }

    const items = dto.tickets.map((t) => ({ ...t, id: randomUUID() }));
    return { total: items.length, items };
  }

  private groupSeats(tickets: TicketDto[]): SeatReservation[] {
    const groups = new Map<string, SeatReservation>();
    for (const t of tickets) {
      const key = `${t.film}|${t.session}`;
      const group = groups.get(key) ?? {
        filmId: t.film,
        sessionId: t.session,
        seats: [],
      };
      const seat = `${t.row}:${t.seat}`;
      if (group.seats.includes(seat)) {
        throw new BadRequestException(`Место ${seat} указано в заказе дважды`);
      }
      group.seats.push(seat);
      groups.set(key, group);
    }
    return [...groups.values()];
  }

  private async getSession(t: TicketDto, schedules: Map<string, SessionDto[]>) {
    let schedule = schedules.get(t.film);
    if (!schedule) {
      const found = await this.repo.findSchedule(t.film);
      if (!found) throw new NotFoundException(`Фильм ${t.film} не найден`);
      schedules.set(t.film, found);
      schedule = found;
    }
    const session = schedule.find((s) => s.id === t.session);
    if (!session) throw new NotFoundException(`Сеанс ${t.session} не найден`);
    return session;
  }

  private validateSeat(t: TicketDto, s: SessionDto) {
    if (t.row > s.rows || t.seat > s.seats) {
      throw new BadRequestException(`Места ${t.row}:${t.seat} нет в зале`);
    }
    if (s.taken.includes(`${t.row}:${t.seat}`)) {
      throw new ConflictException(`Место ${t.row}:${t.seat} уже занято`);
    }
  }
}
