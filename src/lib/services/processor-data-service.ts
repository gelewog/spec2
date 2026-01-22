import { createProcessorWithId } from '@/lib/database';

export interface ProcessorRecord {
  processorId: string; // Original processorId dari URL parameter
  name: string;        // Nama lengkap processor
  manufacturer: string; // Manufacturer (Intel, AMD, Apple, etc.)
  type: string;        // Processor type/family (Core i7, Ryzen 7, M1, etc.)
  specs: string;       // Specs dalam format text
}

/**
 * Service untuk menangani operasi database processors table
 */
export class ProcessorDataService {

  /**
   * Extract manufacturer dan type dari processor name
   */
  extractManufacturerAndType(processorName: string): { manufacturer: string; type: string } {
    const cleanedName = processorName.trim();

    // Common manufacturer patterns
    const manufacturerPatterns = [
      { pattern: /\b(intel|core|i3|i5|i7|i9|pentium|celeron)\b/i, manufacturer: 'Intel' },
      { pattern: /\b(amd|ryzen|athlon|phenom|fx|apu)\b/i, manufacturer: 'AMD' },
      { pattern: /\b(apple|m1|m2|m3|a12|a13|a14|a15|a16|a17)\b/i, manufacturer: 'Apple' },
      { pattern: /\b(qualcomm|snapdragon)\b/i, manufacturer: 'Qualcomm' },
      { pattern: /\b(samsung|exynos)\b/i, manufacturer: 'Samsung' },
      { pattern: /\b(mediatek|helio|dimensity)\b/i, manufacturer: 'MediaTek' },
      { pattern: /\b(huawei|kirin|harmony)\b/i, manufacturer: 'Huawei' },
      { pattern: /\b(nvidia|geforce|rtx|gtx|tesla)\b/i, manufacturer: 'NVIDIA' },
      { pattern: /\b(amd radeon|radeon)\b/i, manufacturer: 'AMD Radeon' }
    ];

    let manufacturer = 'Unknown';
    let type = '';

    for (const { pattern, manufacturer: mfg } of manufacturerPatterns) {
      if (pattern.test(cleanedName)) {
        manufacturer = mfg;
        break;
      }
    }

    // Extract processor type/family from the name
    if (manufacturer === 'Intel') {
      const intelPatterns = [
        /\b(core i[3579])\b/i,
        /\b(pentium|celeron|atom)\b/i,
        /\b(xeon)\b/i
      ];
      for (const pattern of intelPatterns) {
        const match = cleanedName.match(pattern);
        if (match) {
          type = match[1] || match[0];
          break;
        }
      }
    } else if (manufacturer === 'AMD') {
      const amdPatterns = [
        /\b(ryzen [3579])\b/i,
        /\b(ryzen threadripper)\b/i,
        /\b(athlon|phenom|fx)\b/i,
        /\b(apu)\b/i
      ];
      for (const pattern of amdPatterns) {
        const match = cleanedName.match(pattern);
        if (match) {
          type = match[1] || match[0];
          break;
        }
      }
    } else if (manufacturer === 'Apple') {
      const applePatterns = [
        /\b(m[123][\s-]?pro|max|ultra)\b/i,
        /\b(a1[23456789]\b|bionic)\b/i
      ];
      for (const pattern of applePatterns) {
        const match = cleanedName.match(pattern);
        if (match) {
          type = match[1] || match[0];
          break;
        }
      }
    }

    // If no specific type found, use the cleaned name
    if (!type) {
      type = cleanedName;
    }

    return { manufacturer, type };
  }

  /**
   * Simpan atau update processor record
   */
  async saveProcessorRecord(processorId: string, processorData: ProcessorRecord): Promise<any> {
    try {
    //  console.log(`📝 Saving processor record for processorId: ${processorId}`);

      // Generate deterministic UUID based on type and ID
      const deterministicUuid = this.generateDeterministicUuid(processorId);
     // console.log(`🔗 Processor ID "${processorId}" maps to deterministic UUID: "${deterministicUuid}"`);

      // Create or update processor with the deterministic UUID as primary key
      const processor = await createProcessorWithId(deterministicUuid, {
        processorId: processorData.processorId,
        name: processorData.name,
        manufacturer: processorData.manufacturer,
        type: processorData.type,
        specs: processorData.specs
      });

    //  console.log(`✅ Processor ${processorData.name} saved with consistent ID: ${processor.id}`);
      return processor;

    } catch (error) {
     // console.error(`❌ Failed to save processor record for ${processorId}:`, error);
      throw error;
    }
  }

  /**
   * Validasi dan clean processor data
   */
  validateProcessorData(processorData: Partial<ProcessorRecord>): ProcessorRecord {
    const name = processorData.name?.trim();
    if (!name || name.length === 0) {
      throw new Error('Processor name is required and cannot be empty');
    }

    const { manufacturer, type } = this.extractManufacturerAndType(name);

    return {
      processorId: processorData.processorId || '',
      name,
      manufacturer,
      type,
      specs: processorData.specs || ''
    };
  }

  /**
   * Generate deterministic UUID untuk processor
   */
  private generateDeterministicUuid(processorId: string): string {
    const crypto = require('crypto');
    // Create deterministic UUID with processor prefix
    const hash = crypto.createHash('md5').update(`processor_${processorId}`).digest('hex');
    // Convert to UUID format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
    return `${hash.substring(0, 8)}-${hash.substring(8, 12)}-4${hash.substring(13, 16)}-${hash.substring(16, 20)}-${hash.substring(20, 32)}`;
  }
}
