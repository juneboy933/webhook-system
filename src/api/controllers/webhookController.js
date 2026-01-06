import Event from "../models/eventModel.js";
import WebhookEvent from "../models/webhookEvent.js";
import { webhookQueue } from "../queue/webhookQueue.js";

export const receiveWebhookEvent = async (req, res) => {
    const { eventType, source, payload } = req.body;
    const idempotencyKey = req.headers['idempotency-key'];

    if(!idempotencyKey){
        return res.status(400).json({
            success: false,
            message: 'Idempotency-key header is required!'
        });
    }

    if(!eventType || !source || !payload){
        return res.status(400).json({
            success: false,
            message: 'Missing fields required!'
        });
    }

    try {
        // Create Event
        const event = await Event.create({
            idempotencyKey,
            eventType,
            source,
            payload
        });

        // Create webhook event linked to Event
        const webhookEvent = await WebhookEvent.create({
            eventId: event._id,
            payload,
        });

        // enqueue job for processing
        await webhookQueue.add(
            'send-webhookEvent',
            { webhookEventId: webhookEvent._id.toString() },
            { jobId: webhookEvent._id.toString() }
        );

        return res.status(202).json({
            success: true,
            message: 'Webhook event received successfully',
            data: {
                id: webhookEvent._id,
                status: 'received',
            }
        });

    } catch (error) {
        // Handle duplicate idempotency key
        if (error.code === 11000) {
            const existingEvent = await Event.findOne({ idempotencyKey });
            const existingWebhook = await WebhookEvent.findOne({ eventId: existingEvent?._id });

            return res.status(200).json({
                success: true,
                message: 'Webhook event already received',
                data: {
                    id: existingWebhook?._id,
                    status: existingWebhook?.status ?? 'received',
                },
            });
        }

        console.error('Error occurred while receiving event', error.message);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};