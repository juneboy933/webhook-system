import mongoose from "mongoose";

const eventLogSchema = new mongoose.Schema({
    eventId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'WebhookEvent',
        required: true,
    },
    attemptNumber: {
        type: Number,
        default: 0,
        required: true
    },
    status: {
        type: String,
        enum: ['success', 'failed'],
        required: true
    },
    provider: {
        name: { type: String, default: null},
        requestId: { type: String, default: null},
        responseCode: { type: String, default: null},
        responseMessage: { type: String, default: null},
    },
    error: {
        code: { type: String},
        message: { type: String}
    },
    latencyMs: {
        type: Number,
    }
}, { timestamps: true });

const EventLog = mongoose.model('EventLog', eventLogSchema);

export default EventLog;