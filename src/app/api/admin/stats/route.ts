import { NextResponse } from 'next/server';
import { smartphones, brands, news } from '@/app/mockData';

// Mock data for additional metrics
const mockUsers = 15420;
const mockPageViews = {
  today: 3240,
  week: 18950,
  month: 75890
};

// Generate mock trend data (percentage change)
const generateTrend = (baseValue: number) => {
  const change = Math.random() * 20 - 10; // -10% to +10%
  return {
    value: Math.round(baseValue * (1 + change / 100)),
    change: parseFloat(change.toFixed(2))
  };
};

// Mock popular devices this week
const popularDevices = smartphones
  .slice(0, 5)
  .map(device => ({
    id: device.id,
    name: device.name,
    views: Math.floor(Math.random() * 1000) + 500,
    trend: Math.random() > 0.5 ? 'up' : 'down' as 'up' | 'down'
  }))
  .sort((a, b) => b.views - a.views);

export async function GET() {
  try {
    // Calculate basic statistics
    const totalDevices = smartphones.length;
    const totalBrands = brands.length;
    const totalNews = news.length;
    const totalUsers = mockUsers;

    // Generate trends
    const devicesTrend = generateTrend(totalDevices);
    const brandsTrend = generateTrend(totalBrands);
    const newsTrend = generateTrend(totalNews);
    const usersTrend = generateTrend(totalUsers);

    const stats = {
      totalDevices: {
        current: totalDevices,
        previous: devicesTrend.value,
        change: devicesTrend.change
      },
      totalBrands: {
        current: totalBrands,
        previous: brandsTrend.value,
        change: brandsTrend.change
      },
      totalNewsArticles: {
        current: totalNews,
        previous: newsTrend.value,
        change: newsTrend.change
      },
      totalUsers: {
        current: totalUsers,
        previous: usersTrend.value,
        change: usersTrend.change
      },
      pageViews: mockPageViews,
      popularDevices
    };

    return NextResponse.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch statistics' },
      { status: 500 }
    );
  }
}
