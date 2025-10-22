import AppDataSource from '../../database/data-source';
import { Vendor } from '../../database/entities';
import { AppError } from '../../utils/errors';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { UpdateVendorDto } from './dto/update-vendor.dto';

class VendorsService {
  private vendorRepo = AppDataSource.getRepository(Vendor);

  async list() {
    return this.vendorRepo.find({ order: { name: 'ASC' } });
  }

  async findById(id: string) {
    const vendor = await this.vendorRepo.findOne({ where: { id } });
    if (!vendor) {
      throw new AppError('Vendor not found', 404);
    }
    return vendor;
  }

  async create(dto: CreateVendorDto) {
    const existing = await this.vendorRepo.findOne({ where: { code: dto.code } });
    if (existing) {
      throw new AppError('Vendor code already exists', 409);
    }
    const vendor = this.vendorRepo.create(dto);
    const saved = await this.vendorRepo.save(vendor);
    if (dto.isDefault) {
      await this.clearDefaultExcept(saved.id);
    }
    return saved;
  }

  async update(id: string, dto: UpdateVendorDto) {
    const vendor = await this.findById(id);
    Object.assign(vendor, dto);
    const saved = await this.vendorRepo.save(vendor);
    if (dto.isDefault) {
      await this.clearDefaultExcept(saved.id);
    }
    return saved;
  }

  private async clearDefaultExcept(id: string) {
    await this.vendorRepo
      .createQueryBuilder()
      .update(Vendor)
      .set({ isDefault: false })
      .where('id != :id', { id })
      .execute();
  }
}

export const vendorsService = new VendorsService();

export default vendorsService;
