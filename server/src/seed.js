require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Incident = require('./models/Incident');

const SAMPLE_INCIDENTS = [
  {
    title: 'Checkout API 504 Gateway Timeouts in EU-West',
    description: 'Customers experiencing intermittent 504 timeouts during payment authorization after v2.14 rollout.',
    service: 'payments-api',
    severity: 'critical',
    status: 'investigating',
    assignee: 'Arjun',
    timeline: [
      { author: 'Arjun', message: 'Incident opened from Datadog latency alert (> 8s p99).' },
      { author: 'Arjun', message: 'Rolled back payment-gateway-client timeout config; monitoring recovery.' },
    ],
  },
  {
    title: 'Redis Session Cache Memory Pressure',
    description: 'Eviction rate spiked above 15% on primary session cluster, causing unexpected user logouts.',
    service: 'auth-cache',
    severity: 'high',
    status: 'mitigated',
    assignee: 'Maya',
    rootCause: 'Unbounded refresh token TTL on mobile clients.',
    timeline: [
      { author: 'Maya', message: 'Scaled Redis node memory tier and capped idle session TTL to 24h.' },
    ],
  },
  {
    title: 'Webhook Delivery Queue Lag',
    description: 'Outbound webhook workers fell 10 minutes behind due to downstream rate limiting.',
    service: 'webhook-worker',
    severity: 'medium',
    status: 'resolved',
    assignee: 'Priya',
    rootCause: 'Missing exponential backoff jitter for 429 responses.',
    timeline: [
      { author: 'Priya', message: 'Deployed jittered retry policy; queue drained to 0.' },
    ],
  },
];

async function seed() {
  await connectDB();
  await Incident.deleteMany({});
  await Incident.insertMany(SAMPLE_INCIDENTS);
  console.log(`Seeded ${SAMPLE_INCIDENTS.length} sample incidents.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
