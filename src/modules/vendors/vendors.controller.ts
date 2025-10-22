import { Request, Response } from 'express';
import { validateDto } from '../../utils/validation';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { UpdateVendorDto } from './dto/update-vendor.dto';
import vendorsService from './vendors.service';

class VendorsController {
  async list(_req: Request, res: Response) {
    const vendors = await vendorsService.list();
    res.json(vendors);
  }

  async get(req: Request, res: Response) {
    const vendor = await vendorsService.findById(req.params.id);
    res.json(vendor);
  }

  async create(req: Request, res: Response) {
    const dto = await validateDto(CreateVendorDto, req.body);
    const vendor = await vendorsService.create(dto);
    res.status(201).json(vendor);
  }

  async update(req: Request, res: Response) {
    const dto = await validateDto(UpdateVendorDto, req.body);
    const vendor = await vendorsService.update(req.params.id, dto);
    res.json(vendor);
  }
}

export const vendorsController = new VendorsController();

export default vendorsController;
