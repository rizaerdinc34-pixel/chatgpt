import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import config from '../../config/env';
import { AppError } from '../../utils/errors';
import AppDataSource from '../../database/data-source';
import { RoleCode } from '../../types/enums';
import { User } from '../../database/entities';

export interface AuthenticatedRequest extends Request {
  user?: User;
}

interface JwtPayload {
  sub: string;
  role: RoleCode;
}

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header) {
    throw new AppError('Unauthorized', 401);
  }

  const [, token] = header.split(' ');
  if (!token) {
    throw new AppError('Unauthorized', 401);
  }

  let payload: JwtPayload;
  try {
    payload = jwt.verify(token, config.jwtSecret) as JwtPayload;
  } catch (error) {
    throw new AppError('Invalid token', 401, error);
  }

  const user = await AppDataSource.getRepository(User).findOne({
    where: { id: payload.sub },
    relations: ['role'],
  });

  if (!user || !user.isActive) {
    throw new AppError('Unauthorized', 401);
  }

  (req as AuthenticatedRequest).user = user;
  next();
}

export function requireRoles(...allowed: RoleCode[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const user = (req as AuthenticatedRequest).user;

    if (!user) {
      throw new AppError('Unauthorized', 401);
    }

    if (!allowed.includes(user.role.code as RoleCode) && user.role.code !== RoleCode.ADMIN) {
      throw new AppError('Forbidden', 403);
    }

    next();
  };
}
