import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { SessionDto } from '../films/films.dto';
import { FilmsRepository } from '../repository/films.repository';
import { CreateOrderDto, TicketDto } from './order.dto';
import { OrderService } from './order.service';

const session: SessionDto = {
  id: 'session-1',
  daytime: '2024-06-28T10:00:53+03:00',
  hall: '0',
  rows: 5,
  seats: 10,
  price: 350,
  taken: ['1:2'],
};

const ticket = (row: number, seat: number): TicketDto => ({
  film: 'film-1',
  session: 'session-1',
  row,
  seat,
  price: 350,
});

const orderOf = (...tickets: TicketDto[]): CreateOrderDto => ({
  email: 'a@b.ru',
  phone: '+79991234567',
  tickets,
});

describe('OrderService', () => {
  let service: OrderService;
  const repo = {
    findSchedule: jest.fn(),
    reserveSeats: jest.fn(),
  };

  beforeEach(() => {
    repo.findSchedule.mockResolvedValue([session]);
    repo.reserveSeats.mockResolvedValue(true);
    service = new OrderService(repo as unknown as FilmsRepository);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('бронирует свободные места и возвращает билеты с id', async () => {
    const result = await service.createOrder(
      orderOf(ticket(1, 1), ticket(1, 3)),
    );

    expect(result.total).toBe(2);
    expect(result.items.every((item) => typeof item.id === 'string')).toBe(
      true,
    );
    expect(repo.reserveSeats).toHaveBeenCalledWith([
      { filmId: 'film-1', sessionId: 'session-1', seats: ['1:1', '1:3'] },
    ]);
  });

  it('загружает расписание фильма один раз на весь заказ', async () => {
    await service.createOrder(
      orderOf(ticket(1, 1), ticket(1, 3), ticket(2, 2)),
    );

    expect(repo.findSchedule).toHaveBeenCalledTimes(1);
  });

  it('отклоняет заказ с одним местом дважды', async () => {
    await expect(
      service.createOrder(orderOf(ticket(1, 1), ticket(1, 1))),
    ).rejects.toThrow(BadRequestException);
    expect(repo.reserveSeats).not.toHaveBeenCalled();
  });

  it('отклоняет место за пределами зала', async () => {
    await expect(service.createOrder(orderOf(ticket(9, 1)))).rejects.toThrow(
      BadRequestException,
    );
    await expect(service.createOrder(orderOf(ticket(1, 11)))).rejects.toThrow(
      BadRequestException,
    );
  });

  it('отклоняет уже занятое место', async () => {
    await expect(service.createOrder(orderOf(ticket(1, 2)))).rejects.toThrow(
      ConflictException,
    );
    expect(repo.reserveSeats).not.toHaveBeenCalled();
  });

  it('возвращает 409, если репозиторий не смог занять места (гонка)', async () => {
    repo.reserveSeats.mockResolvedValue(false);

    await expect(service.createOrder(orderOf(ticket(1, 1)))).rejects.toThrow(
      ConflictException,
    );
  });

  it('возвращает 404 для несуществующего фильма и сеанса', async () => {
    repo.findSchedule.mockResolvedValue(null);
    await expect(service.createOrder(orderOf(ticket(1, 1)))).rejects.toThrow(
      NotFoundException,
    );

    repo.findSchedule.mockResolvedValue([{ ...session, id: 'other' }]);
    await expect(service.createOrder(orderOf(ticket(1, 1)))).rejects.toThrow(
      NotFoundException,
    );
  });
});
