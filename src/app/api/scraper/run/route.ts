import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs';

const execAsync = promisify(exec);

export async function GET(request: Request) {
  try {
    const scraperPath = path.join(process.cwd(), 'public', 'scrap', 'scrapall.php');

    // Check if PHP file exists
    if (!fs.existsSync(scraperPath)) {
      return new NextResponse(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>PHP Scraper - File Not Found</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; background: #f5f5f5; }
            .error { color: #d32f2f; background: #ffebee; padding: 20px; border-radius: 8px; border-left: 4px solid #d32f2f; }
            .code { background: #f5f5f5; padding: 10px; border-radius: 4px; font-family: monospace; margin: 10px 0; }
          </style>
        </head>
        <body>
          <h1>❌ PHP Scraper Error</h1>
          <div class="error">
            <h3>File Not Found</h3>
            <p>The scraper file was not found at the expected location.</p>
            <div class="code">Expected path: ${scraperPath}</div>
            <p>Please ensure the file <code>scrapall.php</code> exists in the <code>public/scrap/</code> directory.</p>
          </div>
        </body>
        </html>
      `, {
        status: 404,
        headers: { 'Content-Type': 'text/html' }
      });
    }

    // Check if PHP is available
    try {
      await execAsync('php -v', { timeout: 5000 });
    } catch (phpError) {
      return new NextResponse(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>PHP Scraper - PHP Not Available</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; background: #f5f5f5; }
            .error { color: #f88000; background: #fff3e0; padding: 20px; border-radius: 8px; border-left: 4px solid #f88000; }
            .code { background: #f5f5f5; padding: 10px; border-radius: 4px; font-family: monospace; margin: 10px 0; }
          </style>
        </head>
        <body>
          <h1>⚠️ PHP Not Available</h1>
          <div class="error">
            <h3>PHP Runtime Required</h3>
            <p>PHP CLI is not available on this system. The scraper requires PHP to run.</p>
            <div class="code">Error: ${phpError instanceof Error ? phpError.message : 'PHP not found'}</div>
            <p>Please install PHP CLI to run the scraper.</p>
          </div>
        </body>
        </html>
      `, {
        status: 500,
        headers: { 'Content-Type': 'text/html' }
      });
    }

    // Execute PHP scraper with proper working directory
    const scrapDir = path.join(process.cwd(), 'public', 'scrap');
    console.log('🔍 Debug Info:');
    console.log('- Current working directory:', process.cwd());
    console.log('- Target scrap directory:', scrapDir);
    console.log('- PHP script path:', scraperPath);
    console.log('- PHP script exists:', fs.existsSync(scraperPath));
    console.log('- Scrap directory exists:', fs.existsSync(scrapDir));

    // Try to list files in scrap directory
    try {
      const files = fs.readdirSync(scrapDir);
      console.log('- Files in scrap directory:', files);
    } catch (dirError) {
      console.log('- Error reading scrap directory:', (dirError as Error).message);
    }

    // Test PHP command first
    try {
      const { stdout: phpTest } = await execAsync('php --version', { timeout: 5000 });
      console.log('- PHP version check:', phpTest.split('\n')[0]);
    } catch (phpTestError) {
      console.log('- PHP test failed:', (phpTestError as Error).message);
    }

    const { stdout, stderr } = await execAsync(`php "${scraperPath}"`, {
      cwd: scrapDir,
      timeout: 300000, // 5 minutes timeout
      maxBuffer: 1024 * 1024 * 10, // 10MB buffer
      env: {
        ...process.env,
        // Ensure PHP can find its extensions and config
        PHPRC: process.env.PHPRC || '',
        PHP_INI_SCAN_DIR: process.env.PHP_INI_SCAN_DIR || ''
      }
    });

    // Check if JSON file was created
    const jsonPath = path.join(process.cwd(), 'public', 'scrap', 'phonedb_combined_data.json');
    const csvPath = path.join(process.cwd(), 'public', 'scrap', 'phonedb_specs.csv');
    const galleryPath = path.join(process.cwd(), 'public', 'scrap', 'gallery');

    let jsonData = null;
    const csvExists = fs.existsSync(csvPath);
    const galleryExists = fs.existsSync(galleryPath);

    if (fs.existsSync(jsonPath)) {
      try {
        jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      } catch (e) {
        // JSON parsing failed, but that's ok
      }
    }

    // Create HTML response
    const htmlResponse = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>PHP Scraper Results</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            color: #333;
          }
          .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 12px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
            overflow: hidden;
          }
          .header {
            background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
            color: white;
            padding: 30px;
            text-align: center;
          }
          .header h1 {
            margin: 0;
            font-size: 2.5em;
            font-weight: 300;
          }
          .header p {
            margin: 10px 0 0 0;
            opacity: 0.9;
            font-size: 1.1em;
          }
          .content {
            padding: 30px;
          }
          .status-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
          }
          .status-card {
            background: #f8f9fa;
            border-radius: 8px;
            padding: 20px;
            border-left: 4px solid #28a745;
            transition: transform 0.2s;
          }
          .status-card:hover {
            transform: translateY(-2px);
          }
          .status-card.success { border-left-color: #28a745; }
          .status-card.warning { border-left-color: #ffc107; }
          .status-card.error { border-left-color: #dc3545; }
          .status-card h3 {
            margin: 0 0 10px 0;
            font-size: 1.2em;
            font-weight: 600;
          }
          .status-card p {
            margin: 0;
            color: #666;
          }
          .output-section {
            background: #f8f9fa;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 20px;
          }
          .output-section h2 {
            margin: 0 0 15px 0;
            color: #333;
            font-size: 1.4em;
          }
          .output-content {
            background: #2d3748;
            color: #e2e8f0;
            border-radius: 6px;
            padding: 15px;
            font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
            font-size: 14px;
            line-height: 1.4;
            white-space: pre-wrap;
            max-height: 400px;
            overflow-y: auto;
          }
          .json-preview {
            background: #2d3748;
            color: #68d391;
            border-radius: 6px;
            padding: 15px;
            font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
            font-size: 12px;
            line-height: 1.4;
            white-space: pre-wrap;
            max-height: 300px;
            overflow-y: auto;
          }
          .actions {
            text-align: center;
            padding: 20px;
            background: #f8f9fa;
            border-top: 1px solid #e9ecef;
          }
          .btn {
            display: inline-block;
            padding: 12px 24px;
            margin: 0 10px;
            border: none;
            border-radius: 6px;
            text-decoration: none;
            font-weight: 500;
            transition: all 0.2s;
            cursor: pointer;
          }
          .btn-primary {
            background: #007bff;
            color: white;
          }
          .btn-primary:hover {
            background: #0056b3;
            transform: translateY(-1px);
          }
          .btn-secondary {
            background: #6c757d;
            color: white;
          }
          .btn-secondary:hover {
            background: #545b62;
            transform: translateY(-1px);
          }
          .success { color: #28a745; }
          .error { color: #dc3545; }
          .warning { color: #ffc107; }
          .info { color: #17a2b8; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎯 PHP Scraper Execution Results</h1>
            <p>Web scraping completed successfully</p>
          </div>

          <div class="content">
            <div class="status-grid">
              <div class="status-card success">
                <h3>✅ Execution Status</h3>
                <p>PHP scraper completed successfully</p>
              </div>

              <div class="status-card ${jsonData ? 'success' : 'error'}">
                <h3>${jsonData ? '✅' : '❌'} JSON Output</h3>
                <p>${jsonData ? 'Data saved to phonedb_combined_data.json' : 'JSON file not created'}</p>
              </div>

              <div class="status-card ${csvExists ? 'success' : 'warning'}">
                <h3>${csvExists ? '✅' : '⚠️'} CSV Export</h3>
                <p>${csvExists ? 'Specs exported to CSV' : 'CSV file not created'}</p>
              </div>

              <div class="status-card ${galleryExists ? 'success' : 'warning'}">
                <h3>${galleryExists ? '✅' : '⚠️'} Gallery Images</h3>
                <p>${galleryExists ? 'Images downloaded to gallery/' : 'Gallery folder not created'}</p>
              </div>
            </div>

            ${jsonData ? `
            <div class="output-section">
              <h2>📊 Scraped Data Summary</h2>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 20px;">
                <div style="background: #e3f2fd; padding: 15px; border-radius: 6px;">
                  <strong>Device:</strong> ${jsonData.device_name || 'Unknown'}
                </div>
                <div style="background: #f3e5f5; padding: 15px; border-radius: 6px;">
                  <strong>Features:</strong> ${jsonData.features?.length || 0} icons
                </div>
                <div style="background: #e8f5e8; padding: 15px; border-radius: 6px;">
                  <strong>Specifications:</strong> ${jsonData.sections?.length || 0} sections
                </div>
                <div style="background: #fff3e0; padding: 15px; border-radius: 6px;">
                  <strong>Gallery:</strong> ${jsonData.gallery?.images?.length || 0} images
                </div>
              </div>
            </div>
            ` : ''}

            <div class="output-section">
              <h2>📝 Console Output</h2>
              <div class="output-content">${stdout.replace(/\n/g, '<br>')}</div>
            </div>

            ${stderr ? `
            <div class="output-section">
              <h2>⚠️ Error Output</h2>
              <div class="output-content" style="color: #fc8181;">${stderr.replace(/\n/g, '<br>')}</div>
            </div>
            ` : ''}

            ${jsonData ? `
            <div class="output-section">
              <h2>🔍 JSON Data Preview</h2>
              <div class="json-preview">${JSON.stringify(jsonData, null, 2)}</div>
            </div>
            ` : ''}
          </div>

          <div class="actions">
            <a href="/api/scraper/run" class="btn btn-primary">🔄 Run Again</a>
            <a href="/admin/scraper" class="btn btn-secondary">📊 Admin Panel</a>
            <a href="/api/admin/scraper" class="btn btn-secondary">🔗 API Status</a>
          </div>
        </div>
      </body>
      </html>
    `;

    return new NextResponse(htmlResponse, {
      status: 200,
      headers: { 'Content-Type': 'text/html' }
    });

  } catch (error: any) {
    console.error('Scraper execution error:', error);

    const errorHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>PHP Scraper - Execution Error</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
            min-height: 100vh;
            color: white;
          }
          .container {
            max-width: 800px;
            margin: 0 auto;
            background: rgba(255,255,255,0.1);
            border-radius: 12px;
            padding: 30px;
            backdrop-filter: blur(10px);
          }
          .error-icon {
            font-size: 4em;
            text-align: center;
            margin-bottom: 20px;
          }
          .error-details {
            background: rgba(255,255,255,0.2);
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
          }
          .code {
            background: rgba(0,0,0,0.3);
            padding: 10px;
            border-radius: 4px;
            font-family: monospace;
            margin: 10px 0;
            word-break: break-all;
          }
          .actions {
            text-align: center;
            margin-top: 30px;
          }
          .btn {
            display: inline-block;
            padding: 12px 24px;
            margin: 0 10px;
            border: 2px solid white;
            border-radius: 6px;
            text-decoration: none;
            color: white;
            font-weight: 500;
            transition: all 0.2s;
          }
          .btn:hover {
            background: white;
            color: #ee5a24;
            transform: translateY(-1px);
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="error-icon">💥</div>
          <h1>Scraper Execution Failed</h1>
          <p>An error occurred while running the PHP scraper.</p>

          <div class="error-details">
            <h3>Error Details:</h3>
            <div class="code">${error.message}</div>
            <p><strong>Possible causes:</strong></p>
            <ul>
              <li>Network connectivity issues</li>
              <li>Target website blocking requests</li>
              <li>PHP execution timeout</li>
              <li>Insufficient permissions</li>
              <li>Memory or resource limits</li>
            </ul>
          </div>

          <div class="actions">
            <a href="/api/scraper/run" class="btn">🔄 Try Again</a>
            <a href="/admin/scraper" class="btn">📊 Admin Panel</a>
          </div>
        </div>
      </body>
      </html>
    `;

    return new NextResponse(errorHtml, {
      status: 500,
      headers: { 'Content-Type': 'text/html' }
    });
  }
}
