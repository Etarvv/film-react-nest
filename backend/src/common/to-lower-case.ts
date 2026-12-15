/** Приводит строковые идентификаторы к нижнему регистру до валидации и поиска. */
export const toLowerCase = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.toLowerCase() : value;
