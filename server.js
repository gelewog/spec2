import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';

// BullMQ Worker Setup
import { scrapingWorkerFunction } from './src/workers/scraping-worker';

const dev = true;
const hostname = 'localhost';
const port = process.env.PORT || 3000;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

// BullMQ Worker instance (will be initialized after app is ready)
let bullmqWorker = null;

app.prepare().then(async () => {
  const server = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  server.listen(port, async (err) => {
    if (err) throw err;
    console.log(`> Ready on http://localhost:${port}`);
    console.log(`> MySQL-based scraping system ready`);

    // Initialize BullMQ Worker after server is ready
    try {
      console.log('🚀 Initializing BullMQ Worker...');
      console.log('📊 Environment check:', {
        DB_HOST: process.env.DB_HOST || 'localhost',
        DB_USER: process.env.DB_USER || 'root',
        DB_NAME: process.env.DB_NAME || 'spec2',
        DB_PORT: process.env.DB_PORT || '3306'
      });

      // Import BullMQ queue (our MySQL-based implementation)
      console.log('📦 Importing BullMQ module...');
      const { createScrapingWorker } = await import('./src/lib/bullmq');
      console.log('✅ BullMQ module imported successfully');

      // Create worker using our MySQL-based queue
      console.log('🏭 Creating scraping worker...');
      try {
        bullmqWorker = await createScrapingWorker();
        console.log('✅ BullMQ Worker created successfully');
        console.log('🔄 Worker instance:', typeof bullmqWorker);
        console.log('🔧 Worker methods:', Object.keys(bullmqWorker || {}));

        if (bullmqWorker) {
          console.log('✅ BullMQ Worker initialized successfully - ready to process jobs');

          // Test worker functionality immediately
          const workerStatus = bullmqWorker.getStatus ? bullmqWorker.getStatus() : { isProcessing: false, jobCheckCount: 0 };
          console.log('📊 Initial worker status:', workerStatus);

          // Force start a test job check after 1 second (faster)
          setTimeout(async () => {
            console.log('🧪 Testing worker job detection...');
            try {
              const { getActiveJobs } = await import('./src/lib/bullmq');
              const activeJobs = await getActiveJobs();
              console.log(`🧪 Found ${activeJobs.length} active jobs in database`);
              activeJobs.forEach(job => {
                console.log(`🧪 Job ${job.id}: status=${job.status}, session=${job.data?.sessionId || 'unknown'}`);
              });

              // If there are waiting jobs, try to force process the first one
              const waitingJobs = activeJobs.filter(job => job.status === 'waiting');
              if (waitingJobs.length > 0) {
                console.log('🚀 Found waiting jobs, attempting to force process the first one...');
                const { forceProcessJob } = await import('./src/lib/bullmq');
                const firstWaitingJob = waitingJobs[0];
                console.log(`🔧 Force processing job: ${firstWaitingJob.id} for session: ${firstWaitingJob.data?.sessionId}`);

                const success = await forceProcessJob(firstWaitingJob.data?.sessionId);
                if (success) {
                  console.log('✅ Force processing completed successfully');
                } else {
                  console.log('❌ Force processing failed');
                }
              }
            } catch (testError) {
              console.error('❌ Worker test failed:', testError);
            }
          }, 1000);

        } else {
          console.error('❌ BullMQ Worker creation failed - returned null/undefined');
        }
      } catch (workerCreationError) {
        console.error('❌ Failed to create BullMQ Worker:', workerCreationError);
        console.error('❌ Worker creation error details:', {
          message: workerCreationError.message,
          stack: workerCreationError.stack,
          name: workerCreationError.name
        });

        // Try to create worker again after 5 seconds (faster retry)
        console.log('🔄 Retrying worker creation in 5 seconds...');
        setTimeout(async () => {
          try {
            console.log('🔄 Retrying worker creation...');
            bullmqWorker = await createScrapingWorker();
            console.log('✅ BullMQ Worker created successfully on retry');

            // After retry success, immediately check for jobs
            setTimeout(async () => {
              console.log('🧪 Testing worker after retry...');
              try {
                const { getActiveJobs, forceProcessJob } = await import('./src/lib/bullmq');
                const activeJobs = await getActiveJobs();
                console.log(`🧪 Found ${activeJobs.length} active jobs after retry`);

                const waitingJobs = activeJobs.filter(job => job.status === 'waiting');
                if (waitingJobs.length > 0) {
                  const sessionId = waitingJobs[0].data?.sessionId;
                  console.log(`🚀 Force processing after retry: ${sessionId}`);
                  await forceProcessJob(sessionId);
                }
              } catch (retryTestError) {
                console.error('❌ Worker test after retry failed:', retryTestError);
              }
            }, 500);

          } catch (retryError) {
            console.error('❌ Worker creation failed on retry:', retryError);

            // Final fallback: create a simple job processor
            console.log('🚨 Creating emergency job processor...');
            setTimeout(async () => {
              try {
                const { getActiveJobs, forceProcessJob } = await import('./src/lib/bullmq');
                console.log('🚨 Emergency processor started');

                // Check every 2 seconds for jobs
                const emergencyInterval = setInterval(async () => {
                  try {
                    const activeJobs = await getActiveJobs();
                    const waitingJobs = activeJobs.filter(job => job.status === 'waiting');

                    if (waitingJobs.length > 0) {
                      console.log('🚨 Emergency processor found waiting job');
                      const sessionId = waitingJobs[0].data?.sessionId;
                      await forceProcessJob(sessionId);
                    }
                  } catch (emergencyError) {
                    console.error('🚨 Emergency processor error:', emergencyError.message);
                  }
                }, 2000);

                // Stop emergency processor after 5 minutes
                setTimeout(() => {
                  clearInterval(emergencyInterval);
                  console.log('🚨 Emergency processor stopped');
                }, 300000);

              } catch (emergencySetupError) {
                console.error('🚨 Emergency processor setup failed:', emergencySetupError);
              }
            }, 2000);
          }
        }, 5000);
      }

      // Set up graceful shutdown
      const shutdown = async () => {
        console.log('🛑 Shutting down BullMQ Worker...');
        if (bullmqWorker && bullmqWorker.close) {
          await bullmqWorker.close();
        }
        process.exit(0);
      };

      process.on('SIGTERM', shutdown);
      process.on('SIGINT', shutdown);

    } catch (workerError) {
      console.error('❌ Failed to initialize BullMQ Worker:', workerError);
      console.error('❌ Error details:', {
        message: workerError.message,
        stack: workerError.stack,
        name: workerError.name
      });
      // Don't exit process, continue with server
    }

    // 🚨 EMERGENCY JOB PROCESSOR - Always runs regardless of worker status
    console.log('🚨 Starting emergency job processor (failsafe)...');
    setTimeout(async () => {
      try {
        const { getActiveJobs, forceProcessJob } = await import('./src/lib/bullmq');
        console.log('🚨 Emergency processor initialized');

        let emergencyCheckCount = 0;

        // Check for jobs every 1 second (very aggressive)
        const emergencyInterval = setInterval(async () => {
          try {
            emergencyCheckCount++;
            const activeJobs = await getActiveJobs();
            const waitingJobs = activeJobs.filter(job => job.status === 'waiting');

            if (waitingJobs.length > 0) {
              console.log(`🚨 EMERGENCY: Found ${waitingJobs.length} waiting jobs! Processing immediately...`);
              const sessionId = waitingJobs[0].data?.sessionId;
              console.log(`🚨 EMERGENCY: Force processing session: ${sessionId}`);

              const success = await forceProcessJob(sessionId);
              if (success) {
                console.log('🚨 EMERGENCY: Job processed successfully!');
              } else {
                console.log('🚨 EMERGENCY: Job processing failed');
              }
            } else if (emergencyCheckCount % 5 === 0) { // Log every 5 seconds
              console.log(`🚨 EMERGENCY: Check #${emergencyCheckCount} - ${activeJobs.length} active jobs, ${waitingJobs.length} waiting`);
            }
          } catch (emergencyError) {
            console.error('🚨 EMERGENCY: Processor error:', emergencyError.message);
          }
        }, 1000); // Check every 1 second

        console.log('🚨 Emergency processor active - monitoring for jobs every 1 second');

        // Stop emergency processor after 10 minutes (to prevent infinite running)
        setTimeout(() => {
          clearInterval(emergencyInterval);
          console.log('🚨 Emergency processor auto-stopped after 10 minutes');
        }, 600000); // 10 minutes

      } catch (emergencySetupError) {
        console.error('🚨 Emergency processor setup failed:', emergencySetupError);
      }
    }, 1000); // Start after 1 second
  });
}).catch((ex) => {
  console.error(ex.stack);
  process.exit(1);
});
