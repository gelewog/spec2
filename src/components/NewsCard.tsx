import Image from 'next/image';

interface NewsCardProps {
  news: {
    id: number;
    title: string;
    excerpt: string;
    image: string;
    date: string;
    category: string;
  };
}

const NewsCard = ({ news }: NewsCardProps) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <Image
        src={news.image}
        alt={news.title}
        width={400}
        height={250}
        className="w-full h-48 object-cover"
      />
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 text-xs font-semibold px-2 py-1 rounded-full">
            {news.category}
          </span>
          <span className="text-sm text-gray-500 dark:text-gray-400">{formatDate(news.date)}</span>
        </div>
        <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-2 leading-tight">
          {news.title}
        </h3>
        <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
          {news.excerpt}
        </p>
      </div>
    </div>
  );
};

export default NewsCard;
