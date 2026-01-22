/**
 * @swagger
 * /api/admin/stats:
 *   get:
 *     tags:
 *       - Admin
 *     summary: Get dashboard statistics
 *     description: Retrieve comprehensive statistics for the admin dashboard including device counts, user metrics, and trending data
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalDevices:
 *                       type: object
 *                       properties:
 *                         current:
 *                           type: integer
 *                           description: Current total number of devices
 *                         previous:
 *                           type: integer
 *                           description: Previous period total number of devices
 *                         change:
 *                           type: number
 *                           format: float
 *                           description: Percentage change from previous period
 *                     totalBrands:
 *                       type: object
 *                       properties:
 *                         current:
 *                           type: integer
 *                         previous:
 *                           type: integer
 *                         change:
 *                           type: number
 *                           format: float
 *                     totalNewsArticles:
 *                       type: object
 *                       properties:
 *                         current:
 *                           type: integer
 *                         previous:
 *                           type: integer
 *                         change:
 *                           type: number
 *                           format: float
 *                     totalUsers:
 *                       type: object
 *                       properties:
 *                         current:
 *                           type: integer
 *                         previous:
 *                           type: integer
 *                         change:
 *                           type: number
 *                           format: float
 *                     pageViews:
 *                       type: object
 *                       properties:
 *                         today:
 *                           type: integer
 *                         week:
 *                           type: integer
 *                         month:
 *                           type: integer
 *                     popularDevices:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           name:
 *                             type: string
 *                           views:
 *                             type: integer
 *                           trend:
 *                             type: string
 *                             enum: [up, down]
 *             example:
 *               success: true
 *               data:
 *                 totalDevices:
 *                   current: 1200
 *                   previous: 1150
 *                   change: 4.35
 *                 totalBrands:
 *                   current: 45
 *                   previous: 42
 *                   change: 7.14
 *                 totalNewsArticles:
 *                   current: 450
 *                   previous: 425
 *                   change: 5.88
 *                 totalUsers:
 *                   current: 15420
 *                   previous: 14850
 *                   change: 3.84
 *                 pageViews:
 *                   today: 3240
 *                   week: 18950
 *                   month: 75890
 *                 popularDevices:
 *                   - id: "iphone-16"
 *                     name: "iPhone 16"
 *                     views: 1250
 *                     trend: "up"
 *       401:
 *         description: Unauthorized - Authentication required
 *       500:
 *         description: Internal server error
 */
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
