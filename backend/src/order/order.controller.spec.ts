import { Test, TestingModule } from '@nestjs/testing';
import { OrderController } from './order.controller';
import { CreateOrderDto } from './order.dto';
import { OrderService } from './order.service';

describe('OrderController', () => {
  let controller: OrderController;
  const orderService = { createOrder: jest.fn() };

  const dto: CreateOrderDto = {
    email: 'a@b.ru',
    phone: '+79991234567',
    tickets: [
      { film: 'film-1', session: 'session-1', row: 1, seat: 1, price: 350 },
    ],
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [{ provide: OrderService, useValue: orderService }],
    }).compile();

    controller = module.get(OrderController);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('create передаёт тело запроса в сервис и возвращает его ответ', async () => {
    const response = {
      total: 1,
      items: [{ ...dto.tickets[0], id: 'order-1' }],
    };
    orderService.createOrder.mockResolvedValue(response);

    await expect(controller.create(dto)).resolves.toBe(response);
    expect(orderService.createOrder).toHaveBeenCalledWith(dto);
  });

  it('create пробрасывает ошибку сервиса (например, занятое место)', async () => {
    orderService.createOrder.mockRejectedValue(new Error('Место занято'));

    await expect(controller.create(dto)).rejects.toThrow('Место занято');
  });
});
