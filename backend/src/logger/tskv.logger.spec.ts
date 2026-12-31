import { TskvLogger } from './tskv.logger';

describe('TskvLogger', () => {
  let logger: TskvLogger;

  beforeEach(() => {
    logger = new TskvLogger();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('разделяет поля табуляцией и записывает ключ=значение', () => {
    const spy = jest.spyOn(console, 'log').mockImplementation();

    logger.log('Сервер запущен', 'Bootstrap');

    expect(spy).toHaveBeenCalledWith(
      'level=log\tmessage=Сервер запущен\tparam0=Bootstrap',
    );
  });

  it('запись состоит из одной строки без переводов строки внутри', () => {
    const spy = jest.spyOn(console, 'log').mockImplementation();

    logger.log('первая\nвторая\r\nтретья');

    const record: string = spy.mock.calls[0][0];
    expect(record).not.toMatch(/[\n\r]/);
    expect(record).toBe('level=log\tmessage=первая\\nвторая\\r\\nтретья');
  });

  it('экранирует табуляцию и обратный слеш в значениях', () => {
    const spy = jest.spyOn(console, 'log').mockImplementation();

    logger.log('a\tb\\c');

    expect(spy).toHaveBeenCalledWith('level=log\tmessage=a\\tb\\\\c');
  });

  it('превращает нестроковые значения в строки', () => {
    const spy = jest.spyOn(console, 'log').mockImplementation();

    logger.log({ id: 1 }, 42, null);

    expect(spy).toHaveBeenCalledWith(
      'level=log\tmessage={"id":1}\tparam0=42\tparam1=null',
    );
  });

  it('записывает стек ошибки', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation();
    const error = new Error('boom');

    logger.error(error);

    const record: string = spy.mock.calls[0][0];
    expect(record.startsWith('level=error\tmessage=Error: boom')).toBe(true);
  });

  it.each([
    ['error', 'error'],
    ['fatal', 'error'],
    ['warn', 'warn'],
    ['debug', 'debug'],
    ['verbose', 'log'],
  ] as const)(
    'метод %s пишет в console.%s с правильным уровнем',
    (level, consoleMethod) => {
      const spy = jest.spyOn(console, consoleMethod).mockImplementation();

      logger[level]('сообщение');

      expect(spy).toHaveBeenCalledWith(`level=${level}\tmessage=сообщение`);
    },
  );
});
