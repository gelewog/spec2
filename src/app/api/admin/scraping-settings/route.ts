/**
 * @swagger
 * /api/admin/scraping-settings:
 *   get:
 *     tags:
 *       - Admin
 *     summary: Get scraping settings
 *     description: Get all scraping settings for the current user
 *     responses:
 *       200:
 *         description: Settings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       setting_key:
 *                         type: string
 *                       setting_value:
 *                         type: object
 *                       updated_at:
 *                         type: string
 *   post:
 *     tags:
 *       - Admin
 *     summary: Save scraping settings
 *     description: Save or update scraping settings for the current user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               setting_key:
 *                 type: string
 *                 example: "advanced_scraping_settings"
 *               setting_value:
 *                 type: object
 *                 properties:
 *                   maxRetries:
 *                     type: integer
 *                     example: 3
 *                   timeout:
 *                     type: integer
 *                     example: 30
 *                   concurrentRequests:
 *                     type: integer
 *                     example: 1
 *                   enableCircuitBreaker:
 *                     type: boolean
 *                     example: true
 *             required:
 *               - setting_key
 *               - setting_value
 *     responses:
 *       200:
 *         description: Settings saved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     setting_key:
 *                       type: string
 *                     setting_value:
 *                       type: object
 *                     updated_at:
 *                       type: string
 *   delete:
 *     tags:
 *       - Admin
 *     summary: Delete scraping settings
 *     description: Delete specific scraping settings
 *     parameters:
 *       - in: query
 *         name: setting_key
 *         schema:
 *           type: string
 *         required: true
 *         description: The setting key to delete
 *     responses:
 *       200:
 *         description: Settings deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 */
import { NextRequest, NextResponse } from 'next/server';
import { scrapingSettingsDB } from '@/lib/database';

// GET /api/admin/scraping-settings - Get all settings
export async function GET(request: NextRequest) {
  try {
    // For now, we don't have user authentication, so we'll use undefined for user_id
    // In a real application, you'd get the user ID from the session/auth
    const userId = undefined; // TODO: Get from authentication

    const settings = await scrapingSettingsDB.getAllSettings(userId);

    return NextResponse.json({
      success: true,
      data: settings
    });
  } catch (error: any) {
    console.error('Error getting scraping settings:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to get scraping settings',
        details: error.message
      },
      { status: 500 }
    );
  }
}

// POST /api/admin/scraping-settings - Save settings
export async function POST(request: NextRequest) {
  try {
    console.log('🔄 API /admin/scraping-settings POST: Received request');

    const body = await request.json();
    const { setting_key, setting_value } = body;

    console.log('🔄 API /admin/scraping-settings POST: Parsed body:', { setting_key, setting_value });

    if (!setting_key || setting_value === undefined) {
      console.error('❌ API /admin/scraping-settings POST: Missing required fields');
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: setting_key and setting_value'
        },
        { status: 400 }
      );
    }

    // For now, we don't have user authentication, so we'll use undefined for user_id
    // In a real application, you'd get the user ID from the session/auth
    const userId = undefined; // TODO: Get from authentication

    console.log('🔄 API /admin/scraping-settings POST: Calling database saveSettings...');

    const result = await scrapingSettingsDB.saveSettings({
      user_id: userId,
      setting_key,
      setting_value
    });

    console.log('🔄 API /admin/scraping-settings POST: Database saveSettings result:', result);

    if (result === 0) {
      console.error('❌ API /admin/scraping-settings POST: Database returned 0, possible error');
    }

    // Get the updated settings to return
    console.log('🔄 API /admin/scraping-settings POST: Getting updated settings...');
    const updatedSettings = await scrapingSettingsDB.getSettings(setting_key, userId);
    console.log('🔄 API /admin/scraping-settings POST: Updated settings:', updatedSettings);

    console.log('✅ API /admin/scraping-settings POST: Success');
    return NextResponse.json({
      success: true,
      message: 'Scraping settings saved successfully',
      data: updatedSettings
    });
  } catch (error: any) {
    console.error('❌ API /admin/scraping-settings POST: Exception:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to save scraping settings',
        details: error.message
      },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/scraping-settings - Delete settings
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const settingKey = searchParams.get('setting_key');

    if (!settingKey) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required parameter: setting_key'
        },
        { status: 400 }
      );
    }

    // For now, we don't have user authentication, so we'll use undefined for user_id
    // In a real application, you'd get the user ID from the session/auth
    const userId = undefined; // TODO: Get from authentication

    const deleted = await scrapingSettingsDB.deleteSettings(settingKey, userId);

    if (deleted) {
      return NextResponse.json({
        success: true,
        message: 'Scraping settings deleted successfully'
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          error: 'Settings not found or could not be deleted'
        },
        { status: 404 }
      );
    }
  } catch (error: any) {
    console.error('Error deleting scraping settings:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to delete scraping settings',
        details: error.message
      },
      { status: 500 }
    );
  }
}
