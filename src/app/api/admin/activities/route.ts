import { NextResponse } from 'next/server';

// Mock activities data
const mockActivities = [
  {
    id: '1',
    type: 'device_added',
    description: 'New device "Samsung Galaxy S25 Ultra" added to catalog',
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 minutes ago
    user: 'Admin John',
    userId: 'admin1'
  },
  {
    id: '2',
    type: 'news_published',
    description: 'News article "iPhone 16 Pro Rumors" published',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
    user: 'Editor Sarah',
    userId: 'admin2'
  },
  {
    id: '3',
    type: 'scraper_run',
    description: 'Automatic price scraper completed (52 devices updated)',
    timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(), // 1 hour ago
    user: 'System',
    userId: 'system'
  },
  {
    id: '4',
    type: 'brand_updated',
    description: 'Brand "Apple" information updated',
    timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(), // 1.5 hours ago
    user: 'Admin John',
    userId: 'admin1'
  },
  {
    id: '5',
    type: 'device_updated',
    description: 'Device "OnePlus 12" specifications updated',
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(), // 2 hours ago
    user: 'Editor Mike',
    userId: 'admin3'
  },
  {
    id: '6',
    type: 'news_edited',
    description: 'News article "Samsung Galaxy S24 Ultra Review" edited',
    timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(), // 3 hours ago
    user: 'Editor Sarah',
    userId: 'admin2'
  },
  {
    id: '7',
    type: 'device_removed',
    description: 'Old device "iPhone XR" removed from catalog',
    timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString(), // 4 hours ago
    user: 'Admin John',
    userId: 'admin1'
  },
  {
    id: '8',
    type: 'backup_completed',
    description: 'Database backup completed successfully',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(), // 6 hours ago
    user: 'System',
    userId: 'system'
  },
  {
    id: '9',
    type: 'brand_added',
    description: 'New brand "Xiaomi" added to catalog',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(), // 12 hours ago
    user: 'Admin John',
    userId: 'admin1'
  },
  {
    id: '10',
    type: 'scraper_started',
    description: 'Manual scraper execution started by user',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(), // 18 hours ago
    user: 'Editor Mike',
    userId: 'admin3'
  }
];

export async function GET() {
  try {
    const activities = mockActivities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10); // Get last 10 activities

    // Format for display
    const formattedActivities = activities.map(activity => ({
      ...activity,
      timeAgo: getTimeAgo(new Date(activity.timestamp)),
      icon: getActivityIcon(activity.type)
    }));

    return NextResponse.json({
      success: true,
      data: formattedActivities
    });
  } catch (error) {
    console.error('Error fetching admin activities:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch activities' },
      { status: 500 }
    );
  }
}

// Helper function to get relative time
function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
}

// Helper function to get activity icons
function getActivityIcon(type: string): string {
  const icons = {
    device_added: '📱',
    device_updated: '✨',
    device_removed: '🗑️',
    brand_added: '🏢',
    brand_updated: '🔄',
    news_published: '📰',
    news_edited: '📝',
    scraper_run: '🤖',
    scraper_started: '⚙️',
    backup_completed: '💾'
  };

  return icons[type as keyof typeof icons] || '📄';
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { type, description, user, userId } = body;

    if (!type || !description || !user || !userId) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create new activity (in a real app, this would be saved to database)
    const newActivity = {
      id: Date.now().toString(),
      type,
      description,
      timestamp: new Date().toISOString(),
      user,
      userId
    };

    // Add to mock data (in memory only)
    mockActivities.unshift(newActivity);

    return NextResponse.json({
      success: true,
      data: newActivity
    });
  } catch (error) {
    console.error('Error creating activity:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create activity' },
      { status: 500 }
    );
  }
}
