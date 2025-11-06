import Image from 'next/image';
import Link from 'next/link';

interface BrandCardProps {
  brand: {
    id: string;
    name: string;
    logo: string;
    deviceCount: number;
    foundedYear: number;
    country: string;
    isActive: boolean;
    popularity: number;
  };
}

const BrandCard = ({ brand }: BrandCardProps) => {
  return (
    <Link href={`/brands/${brand.id}/devices`}>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 text-center cursor-pointer">
        <div className="mb-4">
          <Image
            src={brand.logo}
            alt={`${brand.name} logo`}
            width={80}
            height={80}
            className="mx-auto rounded-full"
          />
        </div>

        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          {brand.name}
        </h3>

        <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
          <p>{brand.deviceCount} devices available</p>
          <p>Founded: {brand.foundedYear}</p>
          <p>{brand.country}</p>
          <div className="flex justify-center mt-2">
            <span
              className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                brand.isActive
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                  : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
              }`}
            >
              {brand.isActive ? 'Active' : 'Discontinued'}
            </span>
          </div>
        </div>

        {/* Popularity indicator */}
        <div className="mt-4">
          <div className="flex justify-center items-center space-x-2">
            <span className="text-xs text-gray-500 dark:text-gray-400">Popularity</span>
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full ${
                    i < Math.floor(brand.popularity / 20)
                      ? 'bg-blue-500'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default BrandCard;
