import { NextResponse } from 'next/server';
import { smartphones, brands } from '@/app/mockData';

// Generate device additions over time (last 30 days)
function generateDeviceAdditions(last30Days = true) {
  const data: Array<{
    date: Date;
    dateStr: string;
    additions: number;
    total: number;
  }> = [];
  const days = last30Days ? 30 : 90;

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

    // Simulate varying additions (0-5 devices per day)
    const additions = Math.floor(Math.random() * 6) + (i % 7 === 0 ? 2 : 0); // Slightly more on Sundays
    const runningTotal = smartphones.length + Math.floor(Math.random() * 500) - i * 10;

    data.push({
      date,
      dateStr,
      additions,
      total: Math.max(0, runningTotal + data.reduce((sum, item) => sum + item.additions, 0))
    });
  }

  return data;
}

// Generate devices distribution by brand
function generateBrandDistribution() {
  const distribution = brands.map(brand => ({
    name: brand.name,
    devices: brand.deviceCount + Math.floor(Math.random() * 100) - 50,
    percentage: Math.round(Math.random() * 30) + 10 // Random percentage between 10-40%
  }));

  // Sort by device count descending
  return distribution.sort((a, b) => b.devices - a.devices);
}

// Generate most viewed devices (bar chart data)
function generateMostViewedDevices() {
  return smartphones.map(device => ({
    id: device.id,
    name: device.name,
    brand: device.brand,
    views: Math.floor(Math.random() * 5000) + 1000,
    trend: Math.random() > 0.5 ? 'up' : 'down' as 'up' | 'down',
    trendValue: Math.floor(Math.random() * 20) - 10 // -10% to +10%
  })).sort((a, b) => b.views - a.views).slice(0, 10);
}

// Generate website traffic data (last 7 days)
function generateWebsiteTraffic(last7Days = true) {
  const data: Array<{
    date: string;
    pageViews: number;
    uniqueVisitors: number;
    bounceRate: number;
  }> = [];
  const days = last7Days ? 7 : 30;
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dayName = dayNames[date.getDay()];

    // Simulate daily traffic (higher on weekdays, lower on weekends)
    const baseTraffic = date.getDay() === 0 || date.getDay() === 6 ? 2000 : 3500;
    const variation = Math.random() * 2000 - 1000;
    const traffic = Math.max(1000, baseTraffic + variation);

    data.push({
      date: dayName,
      pageViews: Math.round(traffic),
      uniqueVisitors: Math.round(traffic * 0.7),
      bounceRate: Math.round((Math.random() * 20 + 30) * 100) / 100 // 30-50%
    });
  }

  return data;
}

// Generate cumulative traffic data for month view
function generateMonthlyTraffic() {
  const data: Array<{
    day: number;
    pageViews: number;
    uniqueVisitors: number;
    newUsers: number;
  }> = [];
  const daysInMonth = 30;

  for (let i = 1; i <= daysInMonth; i++) {
    const pageViews = Math.round(3000 + Math.sin(i / 7) * 1000 + Math.random() * 2000);
    const uniqueVisitors = Math.round(pageViews * 0.7);

    data.push({
      day: i,
      pageViews,
      uniqueVisitors,
      newUsers: Math.round(uniqueVisitors * 0.4)
    });
  }

  return data;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const chartType = searchParams.get('type');
    const timeRange = searchParams.get('range') || '30d';

    let data;

    switch (chartType) {
      case 'device-additions':
        data = generateDeviceAdditions(timeRange === '30d');
        break;

      case 'brand-distribution':
        data = generateBrandDistribution();
        break;

      case 'most-viewed':
        data = generateMostViewedDevices();
        break;

      case 'website-traffic':
        if (timeRange === '7d') {
          data = generateWebsiteTraffic(true);
        } else if (timeRange === '30d') {
          data = generateWebsiteTraffic(false);
        } else {
          data = generateMonthlyTraffic();
        }
        break;

      default:
        // Return all chart data
        data = {
          deviceAdditions: generateDeviceAdditions(true),
          brandDistribution: generateBrandDistribution(),
          mostViewedDevices: generateMostViewedDevices(),
          websiteTraffic: generateWebsiteTraffic(true),
          monthlyTraffic: generateMonthlyTraffic()
        };
        break;
    }

    return NextResponse.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Error fetching chart data:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch chart data' },
      { status: 500 }
    );
  }
}
