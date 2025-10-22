import ExcelJS from 'exceljs';
import AppDataSource from '../../database/data-source';
import {
  Location,
  Role,
  Tool,
  User,
  Vendor,
  WorkOrder,
} from '../../database/entities';
import { RoleCode, ToolStatus } from '../../types/enums';

interface ImportResult {
  summary: Record<string, number>;
  errors: string[];
}

type RowObject = Record<string, unknown>;

function normalizeKey(key: string): string {
  return key
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_');
}

function extractRows(sheet: ExcelJS.Worksheet): RowObject[] {
  const headers: string[] = [];
  const headerRow = sheet.getRow(1);
  headerRow.eachCell((cell, colNumber) => {
    headers[colNumber - 1] = normalizeKey(String(cell.value ?? `col_${colNumber}`));
  });

  const rows: RowObject[] = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const rowObj: RowObject = {};
    let hasValue = false;
    row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      const header = headers[colNumber - 1] ?? `col_${colNumber}`;
      const value = cell.value;
      if (value !== null && value !== undefined && value !== '') {
        hasValue = true;
      }
      rowObj[header] = value;
    });
    if (hasValue) {
      rows.push(rowObj);
    }
  });
  return rows;
}

class ExcelImportService {
  private locationRepo = AppDataSource.getRepository(Location);

  private roleRepo = AppDataSource.getRepository(Role);

  private userRepo = AppDataSource.getRepository(User);

  private toolRepo = AppDataSource.getRepository(Tool);

  private workOrderRepo = AppDataSource.getRepository(WorkOrder);

  private vendorRepo = AppDataSource.getRepository(Vendor);

  async importFromBuffer(buffer: Buffer): Promise<ImportResult> {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);

    const summary: Record<string, number> = {};
    const errors: string[] = [];

    const locationSheet = workbook.getWorksheet('Konumlar');
    if (locationSheet) {
      summary.locations = await this.importLocations(locationSheet, errors);
    }

    const roleSheet = workbook.getWorksheet('Roller');
    if (roleSheet) {
      summary.roles = await this.importRoles(roleSheet, errors);
    }

    const userSheet = workbook.getWorksheet('Kullanicilar');
    if (userSheet) {
      summary.users = await this.importUsers(userSheet, errors);
    }

    const vendorSheet = workbook.getWorksheet('BilemeTedarikcileri');
    if (vendorSheet) {
      summary.vendors = await this.importVendors(vendorSheet, errors);
    }

    const workOrderSheet = workbook.getWorksheet('IsEmirleri');
    if (workOrderSheet) {
      summary.workOrders = await this.importWorkOrders(workOrderSheet, errors);
    }

    const toolSheet = workbook.getWorksheet('Takimlar');
    if (toolSheet) {
      summary.tools = await this.importTools(toolSheet, errors);
    }

    const stockSheet = workbook.getWorksheet('StokEsikleri');
    if (stockSheet) {
      summary.stockThresholds = await this.importStockThresholds(stockSheet, errors);
    }

    return { summary, errors };
  }

  private async importLocations(sheet: ExcelJS.Worksheet, errors: string[]) {
    const rows = extractRows(sheet);
    let count = 0;
    for (const row of rows) {
      const code = String(row.code ?? '').trim();
      if (!code) {
        errors.push('Konum kodu boş bırakılamaz');
        continue;
      }
      const name = String(row.ad ?? row.name ?? code).trim();
      let location = await this.locationRepo.findOne({ where: { code } });
      if (!location) {
        location = this.locationRepo.create({ code, name });
      }
      location.name = name;
      location.description = (row.aciklama ?? row.description ?? '') as string;
      location.isActive = (row.aktif_mi ?? row.active ?? true) as boolean;
      await this.locationRepo.save(location);
      count += 1;
    }
    return count;
  }

  private async importRoles(sheet: ExcelJS.Worksheet, errors: string[]) {
    const rows = extractRows(sheet);
    let count = 0;
    for (const row of rows) {
      const code = String(row.code ?? row.rol_kodu ?? '').trim().toUpperCase();
      if (!code) {
        errors.push('Rol kodu boş bırakılamaz');
        continue;
      }
      if (!Object.values(RoleCode).includes(code as RoleCode)) {
        errors.push(`Bilinmeyen rol kodu: ${code}`);
        continue;
      }
      let role = await this.roleRepo.findOne({ where: { code: code as RoleCode } });
      if (!role) {
        role = this.roleRepo.create({ code: code as RoleCode, name: String(row.ad ?? code) });
      }
      role.name = String(row.ad ?? row.name ?? code);
      role.description = (row.aciklama ?? row.description ?? '') as string;
      await this.roleRepo.save(role);
      count += 1;
    }
    return count;
  }

  private async importUsers(sheet: ExcelJS.Worksheet, errors: string[]) {
    const rows = extractRows(sheet);
    let count = 0;
    for (const row of rows) {
      const email = String(row.e_posta ?? row.email ?? '').trim().toLowerCase();
      const fullName = String(row.ad_soyad ?? row.fullname ?? '').trim();
      const roleCode = String(row.rol ?? row.role ?? '').trim().toUpperCase();
      if (!email || !fullName || !roleCode) {
        errors.push(`Kullanıcı satırı eksik bilgi içeriyor: ${JSON.stringify(row)}`);
        continue;
      }
      const role = await this.roleRepo.findOne({ where: { code: roleCode as RoleCode } });
      if (!role) {
        errors.push(`Rol bulunamadı: ${roleCode}`);
        continue;
      }
      let user = await this.userRepo.findOne({ where: { email } });
      if (!user) {
        user = this.userRepo.create({ email, fullName, role, isActive: true });
      }
      user.fullName = fullName;
      user.role = role;
      user.isActive = (row.aktif_mi ?? row.active ?? true) as boolean;
      await this.userRepo.save(user);
      count += 1;
    }
    return count;
  }

  private async importVendors(sheet: ExcelJS.Worksheet, errors: string[]) {
    const rows = extractRows(sheet);
    let count = 0;
    for (const row of rows) {
      const code = String(row.kod ?? row.code ?? '').trim();
      const name = String(row.ad ?? row.name ?? '').trim();
      if (!code || !name) {
        errors.push(`Tedarikçi satırı eksik: ${JSON.stringify(row)}`);
        continue;
      }
      let vendor = await this.vendorRepo.findOne({ where: { code } });
      if (!vendor) {
        vendor = this.vendorRepo.create({ code, name });
      }
      vendor.name = name;
      vendor.contact = (row.iletisim ?? row.contact ?? '') as string;
      vendor.email = (row.email ?? row.e_posta ?? '') as string;
      vendor.phone = (row.telefon ?? row.phone ?? '') as string;
      vendor.address = (row.adres ?? row.address ?? '') as string;
      vendor.isDefault = Boolean(row.varsayilan ?? row.is_default ?? vendor.isDefault ?? false);
      await this.vendorRepo.save(vendor);
      count += 1;
    }
    return count;
  }

  private async importWorkOrders(sheet: ExcelJS.Worksheet, errors: string[]) {
    const rows = extractRows(sheet);
    let count = 0;
    for (const row of rows) {
      const number = String(row.is_emri_no ?? row.number ?? '').trim();
      if (!number) {
        errors.push(`İş emri numarası zorunludur: ${JSON.stringify(row)}`);
        continue;
      }
      let workOrder = await this.workOrderRepo.findOne({ where: { number } });
      if (!workOrder) {
        workOrder = this.workOrderRepo.create({ number, partName: String(row.parca_adi ?? row.part_name ?? number) });
      }
      workOrder.partName = String(row.parca_adi ?? row.part_name ?? workOrder.partName);
      workOrder.customer = (row.musteri ?? row.customer ?? '') as string;
      workOrder.operation = (row.operasyon ?? row.operation ?? '') as string;
      const plannedDateValue = row.planlanan_tarih ?? row.planned_date;
      if (plannedDateValue) {
        const plannedDate = new Date(plannedDateValue as string | number | Date);
        if (!Number.isNaN(plannedDate.getTime())) {
          workOrder.plannedDate = plannedDate.toISOString().slice(0, 10);
        }
      }
      workOrder.status = (row.durum ?? row.status ?? '') as string;
      workOrder.note = (row.aciklama ?? row.note ?? '') as string;
      await this.workOrderRepo.save(workOrder);
      count += 1;
    }
    return count;
  }

  private async importTools(sheet: ExcelJS.Worksheet, errors: string[]) {
    const rows = extractRows(sheet);
    let count = 0;
    for (const row of rows) {
      const code = String(row.takim_kodu ?? row.code ?? '').trim();
      const name = String(row.takim_adi ?? row.name ?? '').trim();
      if (!code || !name) {
        errors.push(`Takım satırı eksik: ${JSON.stringify(row)}`);
        continue;
      }
      let tool = await this.toolRepo.findOne({ where: { code } });
      if (!tool) {
        tool = this.toolRepo.create({ code, name, status: ToolStatus.AVAILABLE });
      }
      tool.name = name;
      tool.toolNumber = (row.takim_id ?? row.tool_number ?? '') as string;
      tool.diameterMm = Number(row.cap_mm ?? row.diameter_mm ?? tool.diameterMm ?? 0) || null;
      tool.radiusMm = Number(row.radyus_mm ?? row.radius_mm ?? tool.radiusMm ?? 0) || null;
      tool.fluteCount = Number(row.agiz_sayisi ?? row.flute_count ?? tool.fluteCount ?? 0) || null;
      tool.material = (row.malzeme ?? row.material ?? '') as string;
      tool.helixLengthMm = Number(row.helis_boyu_mm ?? row.helix_length_mm ?? tool.helixLengthMm ?? 0) || null;
      tool.shaftLengthMm = Number(row.shaft_boyu_mm ?? row.shaft_length_mm ?? tool.shaftLengthMm ?? 0) || null;
      tool.overallLengthMm = Number(row.tam_boy_mm ?? row.overall_length_mm ?? tool.overallLengthMm ?? 0) || null;
      tool.brand = (row.marka ?? row.brand ?? '') as string;
      tool.description = (row.aciklama ?? row.description ?? '') as string;
      tool.minStock = Number(row.min_stok ?? row.min_stock ?? tool.minStock ?? 0) || 0;
      tool.criticalStock = Number(row.kritik_stok ?? row.critical_stock ?? tool.criticalStock ?? 0) || 0;
      tool.stockQuantity = Number(row.stok_miktari ?? row.stock_qty ?? tool.stockQuantity ?? 0) || 0;
      tool.barcode = (row.barkod ?? row.barcode ?? '') as string;

      const locationCode = String(row.konum ?? row.location_code ?? '').trim();
      if (locationCode) {
        const location = await this.locationRepo.findOne({ where: { code: locationCode } });
        if (!location) {
          errors.push(`Takım için konum bulunamadı: ${locationCode}`);
        } else {
          tool.location = location;
        }
      }

      await this.toolRepo.save(tool);
      count += 1;
    }
    return count;
  }

  private async importStockThresholds(sheet: ExcelJS.Worksheet, errors: string[]) {
    const rows = extractRows(sheet);
    let count = 0;
    for (const row of rows) {
      const code = String(row.takim_kodu ?? row.tool_code ?? '').trim();
      if (!code) {
        continue;
      }
      const tool = await this.toolRepo.findOne({ where: { code } });
      if (!tool) {
        errors.push(`Stok eşiği için takım bulunamadı: ${code}`);
        continue;
      }
      tool.minStock = Number(row.min_stok ?? row.min_stock ?? tool.minStock) || tool.minStock;
      tool.criticalStock = Number(row.kritik_stok ?? row.critical_stock ?? tool.criticalStock) || tool.criticalStock;
      await this.toolRepo.save(tool);
      count += 1;
    }
    return count;
  }
}

export const excelImportService = new ExcelImportService();

export default excelImportService;
