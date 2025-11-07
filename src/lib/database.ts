// Mock Prisma clients for development
// This provides the same interface as Prisma clients but doesn't connect to actual databases

class MockPrismaClient {
  $disconnect = async () => {};

  // Device database operations
  device = {
    create: async (data: any) => ({ id: Date.now(), ...data.data }),
    findMany: async (options: any) => [],
    findUnique: async (options: any) => null,
    count: async (options: any) => 0,
    aggregate: async (options: any) => ({ _count: { id: 0 } }),
    update: async (options: any) => ({}),
    delete: async (options: any) => ({})
  };

  brand = {
    create: async (data: any) => ({ id: Date.now(), ...data.data }),
    findUnique: async (options: any) => null,
    update: async (options: any) => ({}),
    aggregate: async (options: any) => ({ _count: { id: 0 } })
  };

  deviceKeyFeature = {
    create: async (data: any) => ({ id: Date.now(), ...data.data })
  };

  // Website database operations
  activity = {
    create: async (data: any) => ({
      id: Date.now(),
      ...data.data,
      createdAt: new Date()
    }),
    findMany: async (options: any) => []
  };
}

// Create mock instances
export const devicesPrisma = new MockPrismaClient();
export const websitePrisma = new MockPrismaClient();
