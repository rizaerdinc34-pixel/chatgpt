import { ClassConstructor, plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { AppError } from './errors';

export async function validateDto<T, V>(
  cls: ClassConstructor<T>,
  value: V,
  options: { whitelist?: boolean } = { whitelist: true },
): Promise<T> {
  const instance = plainToInstance(cls, value);
  const errors = await validate(instance as object, {
    whitelist: options.whitelist ?? true,
    forbidUnknownValues: true,
  });

  if (errors.length > 0) {
    const formatted = errors.map((error) => ({
      property: error.property,
      constraints: error.constraints,
    }));
    throw new AppError('Validation failed', 422, formatted);
  }

  return instance;
}
