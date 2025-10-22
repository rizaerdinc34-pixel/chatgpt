import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import AppDataSource from '../../database/data-source';
import { User } from '../../database/entities';
import config from '../../config/env';
import { validateDto } from '../../utils/validation';
import { LoginDto } from './dto/login.dto';
import { AppError } from '../../utils/errors';

export class AuthController {
  async login(req: Request, res: Response) {
    const dto = await validateDto(LoginDto, req.body);
    const userRepo = AppDataSource.getRepository(User);
    const user = await userRepo.findOne({
      where: { email: dto.email.toLowerCase() },
      relations: ['role'],
    });

    if (!user || !user.isActive) {
      throw new AppError('User not found or inactive', 404);
    }

    if (user.passwordHash) {
      if (!dto.password) {
        throw new AppError('Password required', 401);
      }
      const passwordOk = await bcrypt.compare(dto.password, user.passwordHash);
      if (!passwordOk) {
        throw new AppError('Invalid credentials', 401);
      }
    }

    const token = jwt.sign({ sub: user.id, role: user.role.code }, config.jwtSecret, {
      expiresIn: '12h',
    });

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role.code,
      },
    });
  }
}

const authController = new AuthController();

export default authController;
