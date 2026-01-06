import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
    eventType: {
        type: String,
        required: true,
    },
    source: {
        type: String,
        required: true,
        trim: true,
    },
    payload: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    idempotencyKey: {
        type: String,
        required: true,
        unique: true,
        index: true,
    },
    metadata: {
        timestamp: Date,
        version: {
            type: String,
            default: 'v1',
        }
    }
}, { timestamps: true });

const Event = mongoose.model('Event', eventSchema);

export default Event;