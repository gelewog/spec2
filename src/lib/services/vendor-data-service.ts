import { createVendorWithId } from '@/lib/database';

export interface VendorRecord {
  vendorId: string; // Original vendorId dari URL parameter
  name: string;     // Nama lengkap vendor
  type: string;     // Vendor type/category (Software, Hardware, Cloud, etc.)
  specs: string;    // Specs dalam format text
}

/**
 * Service untuk menangani operasi database vendors table
 */
export class VendorDataService {

  /**
   * Extract vendor type dari vendor name
   */
  extractVendorType(vendorName: string): string {
    const cleanedName = vendorName.trim().toLowerCase();

    // Common vendor type patterns
    const vendorPatterns = [
      { pattern: /\b(software|development|tech|digital)\b/i, type: 'Software' },
      { pattern: /\b(hardware|electronics|manufacturing|device)\b/i, type: 'Hardware' },
      { pattern: /\b(cloud|hosting|infrastructure|platform)\b/i, type: 'Cloud Services' },
      { pattern: /\b(consulting|services|agency|consultancy)\b/i, type: 'Consulting' },
      { pattern: /\b(telecom|communication|mobile|network)\b/i, type: 'Telecommunications' },
      { pattern: /\b(security|cyber|protection|defense)\b/i, type: 'Security' },
      { pattern: /\b(ai|artificial intelligence|machine learning|ml)\b/i, type: 'AI/ML' },
      { pattern: /\b(fintech|financial|banking|payment)\b/i, type: 'FinTech' },
      { pattern: /\b(healthcare|medical|health|pharma)\b/i, type: 'Healthcare' },
      { pattern: /\b(retail|ecommerce|shopping|commerce)\b/i, type: 'Retail' },
      { pattern: /\b(automotive|car|vehicle|transport)\b/i, type: 'Automotive' },
      { pattern: /\b(energy|power|utility|solar)\b/i, type: 'Energy' },
      { pattern: /\b(media|entertainment|streaming|content)\b/i, type: 'Media & Entertainment' }
    ];

    for (const { pattern, type } of vendorPatterns) {
      if (pattern.test(cleanedName)) {
        return type;
      }
    }

    // If no specific type found, try to extract from name structure
    const nameParts = cleanedName.split(' ');
    if (nameParts.length > 1) {
      // Check if second word gives a clue
      const secondWord = nameParts[1].toLowerCase();
      if (['inc', 'ltd', 'corp', 'llc', 'gmbh', 'solutions', 'systems', 'technologies', 'group'].includes(secondWord)) {
        return 'Technology';
      }
    }

    // Default fallback
    return 'Technology';
  }

  /**
   * Simpan atau update vendor record
   */
  async saveVendorRecord(vendorId: string, vendorData: VendorRecord): Promise<any> {
    try {
      // console.log(`📝 Saving vendor record for vendorId: ${vendorId}`);

      // Generate deterministic UUID based on type and ID
      const deterministicUuid = this.generateDeterministicUuid(vendorId);
      // console.log(`🔗 Vendor ID "${vendorId}" maps to deterministic UUID: "${deterministicUuid}"`);

      // Create or update vendor with the deterministic UUID as primary key
      const vendor = await createVendorWithId(deterministicUuid, {
        vendorId: vendorData.vendorId,
        name: vendorData.name,
        type: vendorData.type,
        specs: vendorData.specs
      });

     // console.log(`✅ Vendor ${vendorData.name} saved with consistent ID: ${vendor.id}`);
      return vendor;

    } catch (error) {
     // console.error(`❌ Failed to save vendor record for ${vendorId}:`, error);
      throw error;
    }
  }

  /**
   * Validasi dan clean vendor data
   */
  validateVendorData(vendorData: Partial<VendorRecord>): VendorRecord {
    const name = vendorData.name?.trim();
    if (!name || name.length === 0) {
      throw new Error('Vendor name is required and cannot be empty');
    }

    const type = this.extractVendorType(name);

    return {
      vendorId: vendorData.vendorId || '',
      name,
      type,
      specs: vendorData.specs || ''
    };
  }

  /**
   * Generate deterministic UUID untuk vendor
   */
  private generateDeterministicUuid(vendorId: string): string {
    const crypto = require('crypto');
    // Create deterministic UUID with vendor prefix
    const hash = crypto.createHash('md5').update(`vendor_${vendorId}`).digest('hex');
    // Convert to UUID format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
    return `${hash.substring(0, 8)}-${hash.substring(8, 12)}-4${hash.substring(13, 16)}-${hash.substring(16, 20)}-${hash.substring(20, 32)}`;
  }
}
