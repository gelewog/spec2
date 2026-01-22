import { createOperatingSystemWithId } from '@/lib/database';
import crypto from 'crypto';

export interface OperatingSystemRecord {
  opsysId: string; // Original opsysId dari URL parameter
  name: string;    // Nama lengkap operating system
  type: string;    // OS type (Windows, Linux, macOS, etc.)
  version: string; // Version information
  specs: string;   // Specs dalam format text
}

/**
 * Service untuk menangani operasi database operating_systems table
 */
export class OpsysDataService {

  /**
   * Extract OS type dan version dari OS name
   */
  extractOsTypeAndVersion(osName: string): { type: string; version: string } {
    const cleanedName = osName.trim();

    // Common OS type patterns
    const osPatterns = [
      { pattern: /windows/i, type: 'Windows' },
      { pattern: /linux/i, type: 'Linux' },
      { pattern: /mac\s*os|macos|os\s*x/i, type: 'macOS' },
      { pattern: /android/i, type: 'Android' },
      { pattern: /ios/i, type: 'iOS' },
      { pattern: /ubuntu/i, type: 'Ubuntu' },
      { pattern: /centos/i, type: 'CentOS' },
      { pattern: /debian/i, type: 'Debian' },
      { pattern: /fedora/i, type: 'Fedora' },
      { pattern: /red\s*hat/i, type: 'Red Hat' },
      { pattern: /suse/i, type: 'SUSE' },
      { pattern: /freebsd/i, type: 'FreeBSD' },
      { pattern: /openbsd/i, type: 'OpenBSD' },
      { pattern: /netbsd/i, type: 'NetBSD' }
    ];

    let osType = 'Unknown';
    let version = '';

    for (const { pattern, type } of osPatterns) {
      if (pattern.test(cleanedName)) {
        osType = type;
        // Extract version info from the name
        const versionMatch = cleanedName.match(/(\d+\.?\d*)/);
        version = versionMatch ? versionMatch[1] : cleanedName;
        break;
      }
    }

    // If no specific type found, try to extract from name
    if (osType === 'Unknown') {
      const nameParts = cleanedName.split(' ');
      osType = nameParts[0] || 'Unknown';
      version = nameParts.slice(1).join(' ') || cleanedName;
    }

    return { type: osType, version };
  }

  /**
   * Simpan atau update operating system record
   */
  async saveOpsysRecord(opsysId: string, opsysData: OperatingSystemRecord): Promise<any> {
    try {
     // console.log(`📝 Saving operating system record for opsysId: ${opsysId}`); //

      // Generate deterministic UUID based on type and ID
      const deterministicUuid = this.generateDeterministicUuid(opsysId);
    //  console.log(`🔗 Operating System ID "${opsysId}" maps to deterministic UUID: "${deterministicUuid}"`);

      // Create or update operating system with the deterministic UUID as primary key
      const opsys = await createOperatingSystemWithId(deterministicUuid, {
        opsysId: opsysData.opsysId,
        name: opsysData.name,
        type: opsysData.type,
        version: opsysData.version,
        specs: opsysData.specs
      });

//      console.log(`✅ Operating System ${opsysData.name} saved with consistent ID: ${opsys.id}`);
      return opsys;

    } catch (error) {
     // console.error(`❌ Failed to save operating system record for ${opsysId}:`, error);
      throw error;
    }
  }

  /**
   * Validasi dan clean operating system data
   */
  validateOpsysData(opsysData: Partial<OperatingSystemRecord>): OperatingSystemRecord {
    const name = opsysData.name?.trim();
    if (!name || name.length === 0) {
      throw new Error('Operating system name is required and cannot be empty');
    }

    const { type, version } = this.extractOsTypeAndVersion(name);

    return {
      opsysId: opsysData.opsysId || '',
      name,
      type,
      version,
      specs: opsysData.specs || ''
    };
  }

  /**
   * Generate deterministic UUID untuk operating system
   */
  private generateDeterministicUuid(opsysId: string): string {
    // Create deterministic UUID with opsys prefix
    const hash = crypto.createHash('md5').update(`opsys_${opsysId}`).digest('hex');
    // Convert to UUID format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
    return `${hash.substring(0, 8)}-${hash.substring(8, 12)}-4${hash.substring(13, 16)}-${hash.substring(16, 20)}-${hash.substring(20, 32)}`;
  }
}
