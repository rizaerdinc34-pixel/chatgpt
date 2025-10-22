import AppDataSource from '../../database/data-source';
import { Location } from '../../database/entities';
import { AppError } from '../../utils/errors';
import realtimeGateway from '../../lib/realtime';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';

class LocationsService {
  private locationRepo = AppDataSource.getRepository(Location);

  async list() {
    return this.locationRepo.find({ order: { code: 'ASC' } });
  }

  async findById(id: string) {
    const location = await this.locationRepo.findOne({ where: { id } });
    if (!location) {
      throw new AppError('Location not found', 404);
    }
    return location;
  }

  async create(dto: CreateLocationDto) {
    const existing = await this.locationRepo.findOne({ where: { code: dto.code } });
    if (existing) {
      throw new AppError('Location code already exists', 409);
    }
    const location = this.locationRepo.create(dto);
    const saved = await this.locationRepo.save(location);
    realtimeGateway.emit({ type: 'location.created', payload: saved });
    return saved;
  }

  async update(id: string, dto: UpdateLocationDto) {
    const location = await this.findById(id);
    Object.assign(location, dto);
    const saved = await this.locationRepo.save(location);
    realtimeGateway.emit({ type: 'location.updated', payload: saved });
    return saved;
  }
}

export const locationsService = new LocationsService();

export default locationsService;
