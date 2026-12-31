import { Test, TestingModule } from '@nestjs/testing';
import { FilmsController } from './films.controller';
import { FilmsService } from './films.service';

describe('FilmsController', () => {
  let controller: FilmsController;
  const filmsService = {
    getFilms: jest.fn(),
    getSchedule: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FilmsController],
      providers: [{ provide: FilmsService, useValue: filmsService }],
    }).compile();

    controller = module.get(FilmsController);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('getFilms возвращает ответ сервиса без изменений', async () => {
    const response = { total: 1, items: [{ id: 'film-1', title: 'Фильм' }] };
    filmsService.getFilms.mockResolvedValue(response);

    await expect(controller.getFilms()).resolves.toBe(response);
    expect(filmsService.getFilms).toHaveBeenCalledTimes(1);
  });

  it('getSchedule передаёт id фильма в сервис и возвращает расписание', async () => {
    const response = { total: 1, items: [{ id: 'session-1' }] };
    filmsService.getSchedule.mockResolvedValue(response);

    await expect(controller.getSchedule({ id: 'film-1' })).resolves.toBe(
      response,
    );
    expect(filmsService.getSchedule).toHaveBeenCalledWith('film-1');
  });

  it('getSchedule пробрасывает ошибку сервиса', async () => {
    filmsService.getSchedule.mockRejectedValue(new Error('Фильм не найден'));

    await expect(controller.getSchedule({ id: 'nope' })).rejects.toThrow(
      'Фильм не найден',
    );
  });
});
