import mongoose from "mongoose";

const webhookEventSchema = new mongoose.Schema({
    eventId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event',
        required: true,
        unique: true,
    },
    payload: {
        type: mongoose.Schema.Types.Mixed,
        required: true,
    },
    status: {
        type: String,
        enum: [ 'received', 'processing', 'processed', 'failed'],
        default: 'received'
    },
    attemptCount: {
        type: Number,
        default: 0,
    },
    maxAttempt: {
        type: Number,
        default: 3,
    },
    lastError: {
        code: { type: String, default: null},
        message: { type: String, default: null}
    }
}, { timestamps: true });

const WebhookEvent = mongoose.model('WebhookEvent', webhookEventSchema);

export default WebhookEvent;