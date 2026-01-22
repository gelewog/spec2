import { createRepositoryWithId } from '@/lib/database';

export interface RepositoryRecord {
  repositoryId: string; // Original repositoryId dari URL parameter
  name: string;         // Nama lengkap repository
  type: string;         // Repository type (git, svn, mercurial, etc.)
  specs: string;        // Specs dalam format text
}

/**
 * Service untuk menangani operasi database repositories table
 */
export class RepositoryDataService {

  /**
   * Extract repository type dari repository name atau description
   */
  extractRepositoryType(repositoryName: string): string {
    const cleanedName = repositoryName.trim().toLowerCase();

    // Common repository type patterns
    const repoPatterns = [
      { pattern: /\b(git|github|gitlab|bitbucket)\b/i, type: 'Git' },
      { pattern: /\b(svn|subversion)\b/i, type: 'SVN' },
      { pattern: /\b(mercurial|hg)\b/i, type: 'Mercurial' },
      { pattern: /\b(cvs|concurrent versions system)\b/i, type: 'CVS' },
      { pattern: /\b(perforce|p4)\b/i, type: 'Perforce' },
      { pattern: /\b(tfs|team foundation server)\b/i, type: 'TFS' },
      { pattern: /\b(bazaar|bzr)\b/i, type: 'Bazaar' },
      { pattern: /\b(fossil)\b/i, type: 'Fossil' },
      { pattern: /\b(darcs)\b/i, type: 'Darcs' }
    ];

    for (const { pattern, type } of repoPatterns) {
      if (pattern.test(cleanedName)) {
        return type;
      }
    }

    // Check for common repository hosting services
    const hostingPatterns = [
      { pattern: /github\.com/i, type: 'Git' },
      { pattern: /gitlab\.com/i, type: 'Git' },
      { pattern: /bitbucket\.org/i, type: 'Git' },
      { pattern: /sourceforge\.net/i, type: 'Various' },
      { pattern: /codeplex\.com/i, type: 'TFS' },
      { pattern: /googlecode\.com/i, type: 'Various' }
    ];

    for (const { pattern, type } of hostingPatterns) {
      if (pattern.test(cleanedName)) {
        return type;
      }
    }

    // If no specific type found, try to infer from name structure
    const nameParts = cleanedName.split(/[\s\/\-_]/);
    const firstWord = nameParts[0];

    // Common repository naming patterns
    if (firstWord === 'repo' || firstWord === 'repository') {
      return 'Generic';
    }

    // Check for version control keywords in name
    if (cleanedName.includes('version') || cleanedName.includes('control')) {
      return 'Generic VCS';
    }

    // Default fallback
    return 'Git';
  }

  /**
   * Simpan atau update repository record
   */
  async saveRepositoryRecord(repositoryId: string, repositoryData: RepositoryRecord): Promise<any> {
    try {
     // console.log(`📝 Saving repository record for repositoryId: ${repositoryId}`);

      // Generate deterministic UUID based on type and ID
      const deterministicUuid = this.generateDeterministicUuid(repositoryId);
     // console.log(`🔗 Repository ID "${repositoryId}" maps to deterministic UUID: "${deterministicUuid}"`);

      // Create or update repository with the deterministic UUID as primary key
      const repository = await createRepositoryWithId(deterministicUuid, {
        repositoryId: repositoryData.repositoryId,
        name: repositoryData.name,
        type: repositoryData.type,
        specs: repositoryData.specs
      });

     // console.log(`✅ Repository ${repositoryData.name} saved with consistent ID: ${repository.id}`);
      return repository;

    } catch (error) {
    //  console.error(`❌ Failed to save repository record for ${repositoryId}:`, error);
      throw error;
    }
  }

  /**
   * Validasi dan clean repository data
   */
  validateRepositoryData(repositoryData: Partial<RepositoryRecord>): RepositoryRecord {
    const name = repositoryData.name?.trim();
    if (!name || name.length === 0) {
      throw new Error('Repository name is required and cannot be empty');
    }

    const type = this.extractRepositoryType(name);

    return {
      repositoryId: repositoryData.repositoryId || '',
      name,
      type,
      specs: repositoryData.specs || ''
    };
  }

  /**
   * Generate deterministic UUID untuk repository
   */
  private generateDeterministicUuid(repositoryId: string): string {
    const crypto = require('crypto');
    // Create deterministic UUID with repository prefix
    const hash = crypto.createHash('md5').update(`repository_${repositoryId}`).digest('hex');
    // Convert to UUID format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
    return `${hash.substring(0, 8)}-${hash.substring(8, 12)}-4${hash.substring(13, 16)}-${hash.substring(16, 20)}-${hash.substring(20, 32)}`;
  }
}
