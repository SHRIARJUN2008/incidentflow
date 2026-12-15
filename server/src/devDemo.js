require('dotenv').config();
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('./app');
const connectDB = require('./config/db');
const Incident = require('./models/Incident');

const PORT = process.env.PORT || 5001;

const SAMPLE_INCIDENTS = [
  {
    title: 'Checkout API 504 Gateway Timeouts in EU-West',
    description:
      'Customers experiencing intermittent 504 timeouts during payment authorization after v2.14 rollout.',
    service: 'payments-api',
    severity: 'critical',
    status: 'investigating',
    assignee: 'Arjun',
    timeline: [
      { author: 'Arjun', message: 'Incident opened from Datadog latency alert (> 8s p99).' },
      {
        author: 'Arjun',
        message: 'Rolled back payment-gateway-client timeout config; monitoring recovery.',
      },
    ],
  },
  {
    title: 'Redis Session Cache Memory Pressure',
    description:
      'Eviction rate spiked above 15% on primary session cluster, causing unexpected user logouts.',
    service: 'auth-cache',
    severity: 'high',
    status: 'mitigated',
    assignee: 'Maya',
    rootCause: 'Unbounded refresh token TTL on mobile clients.',
    timeline: [
      {
        author: 'Maya',
        message: 'Scaled Redis node memory tier and capped idle session TTL to 24h.',
      },
    ],
  },
  {
    title: 'Webhook Delivery Queue Lag',
    description:
      'Outbound webhook workers fell 10 minutes behind due to downstream rate limiting.',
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

async function startDemoServer() {
  const mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await connectDB(uri);

  await Incident.insertMany(SAMPLE_INCIDENTS);
  console.log(`Connected to local in-memory MongoDB (${uri}) and seeded ${SAMPLE_INCIDENTS.length} incidents.`);

  const server = app.listen(PORT, () => {
    console.log(`IncidentFlow Demo API running on http://localhost:${PORT}`);
  });

  const shutdown = async () => {
    server.close();
    await mongoServer.stop();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startDemoServer().catch((err) => {
  console.error('Failed to start demo server:', err.message);
  process.exit(1);
});
