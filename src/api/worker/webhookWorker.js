import { Worker } from 'bullmq';
import { connectDB } from '../config/database.js';
import connectRedis from '../config/redis.js';
import WebhookEvent from '../models/webhookEvent.js';
import EventLog from '../models/eventLogModel.js';

const JOB_QUEUE = 'processEvents';

( async () => {
    try {
        await connectDB();
        console.log('Connected to database successfully. Starting webhook worker...');

        const webhookWorker = new Worker(JOB_QUEUE, 
            async (job) => {
                const { webhookEventId } = job.data;

                if(!webhookEventId){
                    throw new Error('Webhook Event ID missing in job payload');
                }

                const webhook = await WebhookEvent.findOneAndUpdate(
                    { 
                        _id: webhookEventId,
                        status: { $in: ['received'] }
                    }, 
                    {
                        $set: { status: 'processing'},
                        $inc: { attemptCount: 1 },
                    },
                    { new: true},
                );

                if(!webhook) return;

                const attemptNumber = webhook.attemptCount;
                const maxRetries = webhook.maxAttempt;
                
                try {                    
                    const startTime = Date.now();
                    await WebhookEvent.findByIdAndUpdate(webhookEventId, {
                        status: 'processed',
                        attemptCount: attemptNumber,
                        maxAttempt: maxRetries,
                        lastError: null,
                    });

                    const latency = Date.now() - startTime;
                    
                    await EventLog.create({
                        eventId: webhookEventId,
                        attemptNumber: attemptNumber,
                        status: 'success',
                        provider: {
                            name: 'Webhook system',
                            responseCode: 'OK',
                            responseMessage: 'Webhook event processed successfully'
                        },
                        error: 'null',
                        latencyMs: latency, 
                    })
                } catch (error) {
                    const isFinalAttempt = job.attemptsMade + 1 >= job.opts.attempts;
                    if(isFinalAttempt){
                        await WebhookEvent.findByIdAndUpdate(webhookEventId, {
                            status: 'failed',
                            lastError: {
                                code: 'MAX RETRIES EXCEEDED',
                                message: 'Maximum retry attempts exceeded'
                            }
                        })
                    }

                    await EventLog.create({
                        eventId: webhookEventId,
                        attemptNumber,
                        status: 'failed',
                        error: {
                            code: 'PROCESS ERROR',
                            message: error.message
                        }
                    });
                    throw error;
                }
            },
        {
            connection: connectRedis,
            concurrency: 5,
            removeOnComplete: true,
            removeOnFail: false,
        })
        console.log('Webhook worker running...');
    } catch (error) {
        console.error('Failed to start worker:', error);
        process.exit(1);
    }
}) ();