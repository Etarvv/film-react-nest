import { DevLogger } from './dev.logger';
import { JsonLogger } from './json.logger';
import { createLogger } from './logger.factory';
import { TskvLogger } from './tskv.logger';

describe('createLogger', () => {
  it.each([
    ['json', JsonLogger],
    ['JSON', JsonLogger],
    ['tskv', TskvLogger],
    ['dev', DevLogger],
  ])('для формата "%s" возвращает нужный логгер', (format, expected) => {
    expect(createLogger(format)).toBeInstanceOf(expected);
  });

  it('без указанного формата или с неизвестным возвращает DevLogger', () => {
    expect(createLogger(undefined)).toBeInstanceOf(DevLogger);
    expect(createLogger('xml')).toBeInstanceOf(DevLogger);
  });
});
