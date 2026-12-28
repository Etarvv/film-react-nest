import { JsonLogger } from './json.logger';

describe('JsonLogger', () => {
  let logger: JsonLogger;

  beforeEach(() => {
    logger = new JsonLogger();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('пишет запись в формате JSON с уровнем, сообщением и параметрами', () => {
    const spy = jest.spyOn(console, 'log').mockImplementation();

    logger.log('Сервер запущен', 'Bootstrap');

    expect(spy).toHaveBeenCalledTimes(1);
    expect(JSON.parse(spy.mock.calls[0][0])).toEqual({
      level: 'log',
      message: 'Сервер запущен',
      optionalParams: ['Bootstrap'],
    });
  });

  it('передаёт объекты в сообщении как вложенный JSON', () => {
    const spy = jest.spyOn(console, 'log').mockImplementation();

    logger.log({ film: 'abc', seats: ['1:1'] });

    expect(JSON.parse(spy.mock.calls[0][0]).message).toEqual({
      film: 'abc',
      seats: ['1:1'],
    });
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

      expect(spy).toHaveBeenCalledTimes(1);
      expect(JSON.parse(spy.mock.calls[0][0]).level).toBe(level);
    },
  );

  it('не размазывает optionalParams по вложенным массивам', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation();

    logger.error('Ошибка', 'trace', 'Context');

    expect(JSON.parse(spy.mock.calls[0][0]).optionalParams).toEqual([
      'trace',
      'Context',
    ]);
  });
});
