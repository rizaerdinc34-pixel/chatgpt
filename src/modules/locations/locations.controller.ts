import { Request, Response } from 'express';
import { validateDto } from '../../utils/validation';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import locationsService from './locations.service';

class LocationsController {
  async list(_req: Request, res: Response) {
    const locations = await locationsService.list();
    res.json(locations);
  }

  async get(req: Request, res: Response) {
    const location = await locationsService.findById(req.params.id);
    res.json(location);
  }

  async create(req: Request, res: Response) {
    const dto = await validateDto(CreateLocationDto, req.body);
    const location = await locationsService.create(dto);
    res.status(201).json(location);
  }

  async update(req: Request, res: Response) {
    const dto = await validateDto(UpdateLocationDto, req.body);
    const location = await locationsService.update(req.params.id, dto);
    res.json(location);
  }
}

export const locationsController = new LocationsController();

export default locationsController;
