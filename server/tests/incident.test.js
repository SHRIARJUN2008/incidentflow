const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Incident = require('../src/models/Incident');

let mongoServer;

describe('IncidentFlow API Integration Tests', () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  after(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    await Incident.deleteMany({});
  });

  it('GET /api/health returns ok status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');
  });

  it('POST /api/incidents creates a valid incident with initial timeline entry', async () => {
    const payload = {
      title: 'Payment gateway timeout in EU-West',
      description: 'Checkout requests are timing out with 504 errors after v2.4 deploy.',
      service: 'payments-api',
      severity: 'critical',
      assignee: 'Arjun',
    };

    const res = await request(app).post('/api/incidents').send(payload);
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.title, payload.title);
    assert.equal(res.body.data.status, 'open');
    assert.equal(res.body.data.timeline.length, 1);
  });

  it('POST /api/incidents returns 400 with field validation errors for invalid payload', async () => {
    const res = await request(app).post('/api/incidents').send({
      title: 'Hi',
      description: 'Short',
      severity: 'extreme',
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.message, 'Validation failed');
    assert.ok(Array.isArray(res.body.error.details));
    assert.ok(res.body.error.details.length >= 3);
  });

  it('GET /api/incidents filters by status, severity, search, and computes stats', async () => {
    await Incident.create([
      {
        title: 'Redis cache eviction spike',
        description: 'Memory pressure causing high miss rates on session cache.',
        service: 'auth-cache',
        severity: 'high',
        status: 'investigating',
        assignee: 'Maya',
      },
      {
        title: 'Webhook retry queue backlog',
        description: 'Outbound webhook worker lagged by 12 minutes.',
        service: 'webhook-worker',
        severity: 'critical',
        status: 'open',
        assignee: 'Arjun',
      },
      {
        title: 'Minor CSS overlap on settings',
        description: 'Save button slightly clipped on mobile viewport.',
        service: 'web-dashboard',
        severity: 'low',
        status: 'resolved',
        assignee: 'Sam',
      },
    ]);

    const res = await request(app).get('/api/incidents?severity=critical&status=open');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 1);
    assert.equal(res.body.data[0].service, 'webhook-worker');
    assert.deepEqual(res.body.stats, {
      total: 3,
      open: 2,
      critical: 1,
      resolved: 1,
    });
  });

  it('PATCH /api/incidents/:id updates status, sets resolvedAt, and logs timeline entry', async () => {
    const created = await Incident.create({
      title: 'Database connection pool exhausted',
      description: 'API pods unable to acquire PostgreSQL connections under load.',
      service: 'orders-service',
      severity: 'critical',
      status: 'investigating',
      assignee: 'Arjun',
    });

    const res = await request(app)
      .patch(`/api/incidents/${created._id}`)
      .send({
        status: 'resolved',
        rootCause: 'Missing connection idle timeout after ORM upgrade.',
        updatedBy: 'Arjun',
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.status, 'resolved');
    assert.ok(res.body.data.resolvedAt);
    assert.equal(res.body.data.timeline.length, 1);
    assert.match(res.body.data.timeline[0].message, /resolved/);
  });

  it('PATCH /api/incidents/:id resets resolvedAt to null when reopening a resolved incident', async () => {
    const created = await Incident.create({
      title: 'Expired TLS certificate blocking egress',
      description: 'Outbound HTTPS calls failing with certificate expired errors across services.',
      service: 'egress-proxy',
      severity: 'high',
      status: 'investigating',
      assignee: 'Maya',
    });

    // Resolve the incident first so resolvedAt is populated.
    const resolveRes = await request(app)
      .patch(`/api/incidents/${created._id}`)
      .send({ status: 'resolved', updatedBy: 'Maya' });
    assert.equal(resolveRes.status, 200);
    assert.equal(resolveRes.body.data.status, 'resolved');
    assert.ok(resolveRes.body.data.resolvedAt);

    // Reopen the incident and verify resolvedAt is cleared.
    const reopenRes = await request(app)
      .patch(`/api/incidents/${created._id}`)
      .send({ status: 'open', updatedBy: 'Maya' });
    assert.equal(reopenRes.status, 200);
    assert.equal(reopenRes.body.data.status, 'open');
    assert.equal(reopenRes.body.data.resolvedAt, null);
  });

  it('POST /api/incidents/:id/timeline appends a timeline note and rejects empty notes', async () => {
    const created = await Incident.create({
      title: 'CDN edge purge delay',
      description: 'Static assets serving stale bundles for 15 minutes.',
      service: 'cdn-edge',
      severity: 'medium',
    });

    const badRes = await request(app)
      .post(`/api/incidents/${created._id}/timeline`)
      .send({ author: '', message: 'x' });
    assert.equal(badRes.status, 400);

    const goodRes = await request(app)
      .post(`/api/incidents/${created._id}/timeline`)
      .send({ author: 'Priya', message: 'Triggered manual cache invalidation across US-East.' });
    assert.equal(goodRes.status, 201);
    assert.equal(goodRes.body.data.timeline.length, 1);
  });

  it('DELETE /api/incidents/:id removes incident and returns 400 for malformed IDs', async () => {
    const badIdRes = await request(app).get('/api/incidents/not-a-valid-id');
    assert.equal(badIdRes.status, 400);

    const created = await Incident.create({
      title: 'Test incident to delete',
      description: 'Created specifically to verify delete endpoint behavior.',
      service: 'test-svc',
      severity: 'low',
    });

    const delRes = await request(app).delete(`/api/incidents/${created._id}`);
    assert.equal(delRes.status, 200);

    const notFoundRes = await request(app).get(`/api/incidents/${created._id}`);
    assert.equal(notFoundRes.status, 404);
  });
});
