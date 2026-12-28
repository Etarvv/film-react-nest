import { ConsoleLogger } from '@nestjs/common';
import { DevLogger } from './dev.logger';

describe('DevLogger', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('наследуется от стандартного ConsoleLogger', () => {
    expect(new DevLogger()).toBeInstanceOf(ConsoleLogger);
  });

  it('пишет сообщение в стандартный вывод', () => {
    const spy = jest
      .spyOn(process.stdout, 'write')
      .mockImplementation(() => true);

    new DevLogger().log('Сервер запущен');

    expect(spy).toHaveBeenCalled();
    expect(String(spy.mock.calls[0][0])).toContain('Сервер запущен');
  });
});
