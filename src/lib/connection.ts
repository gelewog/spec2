interface ConnectionDetails {
  isConnected: boolean;
  latency: number;
  timestamp: string;
}

export async function getConnectionDetails(): Promise<ConnectionDetails> {
  const timestamp = new Date().toISOString();
  const testUrls = [
    'https://www.google.com',
    'https://www.cloudflare.com',
    'https://1.1.1.1'
  ];

  for (const url of testUrls) {
    try {
      const startTime = Date.now();
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

      const response = await fetch(url, {
        method: 'HEAD',
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; ConnectionChecker/1.0)'
        }
      });

      clearTimeout(timeoutId);
      const latency = Date.now() - startTime;

      if (response.ok) {
        return {
          isConnected: true,
          latency,
          timestamp
        };
      }
    } catch (error) {
      // Continue to next URL if this one fails
      continue;
    }
  }

  // If all URLs failed, return disconnected status
  return {
    isConnected: false,
    latency: 0,
    timestamp
  };
}
