import { Request, Response } from 'express';
import { AppError } from '../../utils/errors';
import excelImportService from './excel-import.service';

class ExcelImportController {
  async import(req: Request, res: Response) {
    const file = (req as Request & { file?: Express.Multer.File }).file;
    if (!file) {
      throw new AppError('Excel dosyası yüklenmedi', 400);
    }

    const result = await excelImportService.importFromBuffer(file.buffer);
    res.json(result);
  }
}

export const excelImportController = new ExcelImportController();

export default excelImportController;
