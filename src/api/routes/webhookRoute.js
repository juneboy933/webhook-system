import express from 'express';
import { receiveWebhookEvent } from '../controllers/webhookController.js';

const router = express.Router();

router.post('/', receiveWebhookEvent);

export default router;