import Image from 'next/image';

interface PhoneCardProps {
  phone: {
    id: number;
    name: string;
    brand: string;
    releaseDate: string;
    price: string;
    rating: number;
    image: string;
    specs: {
      ram: string;
      storage: string;
      camera: string;
    };
  };
}

const PhoneCard = ({ phone }: PhoneCardProps) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow group">
      <div className="relative">
        <Image
          src={phone.image}
          alt={phone.name}
          width={300}
          height={400}
          className="w-full h-48 object-cover"
        />
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
          <div className="flex space-x-2">
            <button className="bg-white text-gray-900 px-4 py-2 rounded-md font-semibold text-sm hover:bg-gray-100">
              Details
            </button>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-md font-semibold text-sm hover:bg-blue-700">
              Add to Compare
            </button>
          </div>
        </div>
      </div>

      <div className="p-4">
        <div className="mb-2">
          <p className="text-gray-600 dark:text-gray-400 text-sm">{phone.brand}</p>
          <h3 className="font-semibold text-lg text-gray-900 dark:text-white">{phone.name}</h3>
        </div>

        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-500 dark:text-gray-400">Released {formatDate(phone.releaseDate)}</span>
          <span className="font-bold text-lg text-green-600 dark:text-green-400">{phone.price}</span>
        </div>

        {/* Rating */}
        <div className="flex items-center mb-3">
          <div className="flex text-yellow-400">
            {[...Array(5)].map((_, i) => (
              <svg
                key={i}
                className={`w-4 h-4 ${i < Math.floor(phone.rating) ? 'fill-current' : 'text-gray-300'}`}
                viewBox="0 0 24 24"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            ))}
          </div>
          <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">({phone.rating})</span>
        </div>

        {/* Quick specs */}
        <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
          <div><strong>RAM:</strong> {phone.specs.ram}</div>
          <div><strong>Storage:</strong> {phone.specs.storage}</div>
          <div><strong>Camera:</strong> {phone.specs.camera}</div>
        </div>
      </div>
    </div>
  );
};

export default PhoneCard;
