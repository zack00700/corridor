/**
 * CorridorWiki Load Test
 *
 * Simulates 200 concurrent users sending WhatsApp reports and querying the API.
 * Uses only Node.js built-in modules — no external dependencies.
 *
 * Run with:  npx ts-node tests/load-test.ts
 */

import * as http from 'http';

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const CONFIG = {
  baseUrl: 'http://localhost:3000',
  concurrentUsers: 200,
  testDurationMs: 60_000, // 1 minute
  rampUpMs: 10_000, // ramp up over 10 seconds
};

// ---------------------------------------------------------------------------
// Constants for randomised payloads
// ---------------------------------------------------------------------------

const CORRIDORS = Array.from({ length: 8 }, (_, i) =>
  `COR-0${i + 1}`,
);

const LOCATIONS = [
  'Abidjan',
  'Tema',
  'Lomé',
  'Cotonou',
  'Lagos',
  'Douala',
  'Pointe-Noire',
  'Dakar',
  'Conakry',
  'Libreville',
  'Matadi',
  'Mombasa',
  'Dar es Salaam',
  'Maputo',
  'Durban',
  'Djibouti',
  'Beira',
  'Walvis Bay',
];

const WHATSAPP_COMMANDS = ['CK', 'FR', 'RD', 'STATUS', 'START'] as const;

const API_READ_ENDPOINTS = [
  '/api/health',
  '/api/corridors',
  () => `/api/corridors/${pick(CORRIDORS)}/summary`,
  () => `/api/corridors/${pick(CORRIDORS)}/route`,
  () => `/api/corridors/${pick(CORRIDORS)}/reports`,
  '/api/ais/vessels?limit=50',
  '/api/shipping-services',
  () => `/api/wiki/corridor/${pick(CORRIDORS)}`,
];

const AIS_ENDPOINTS = [
  '/api/ais/vessels?zone=west_africa',
  '/api/ais/vessels?search=MSC',
  '/api/ais/stats',
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function resolveEndpoint(ep: string | (() => string)): string {
  return typeof ep === 'function' ? ep() : ep;
}

// ---------------------------------------------------------------------------
// Metrics collection
// ---------------------------------------------------------------------------

interface Metrics {
  totalRequests: number;
  successful: number;
  failed: number;
  responseTimes: number[];
  errors: Record<string, number>;
}

const metrics: Metrics = {
  totalRequests: 0,
  successful: 0,
  failed: 0,
  responseTimes: [],
  errors: {},
};

function recordError(type: string): void {
  metrics.errors[type] = (metrics.errors[type] || 0) + 1;
}

// ---------------------------------------------------------------------------
// Async semaphore for concurrency control
// ---------------------------------------------------------------------------

class Semaphore {
  private queue: Array<() => void> = [];
  private running = 0;

  constructor(private max: number) {}

  async acquire(): Promise<void> {
    if (this.running < this.max) {
      this.running++;
      return;
    }
    return new Promise<void>((resolve) => {
      this.queue.push(() => {
        this.running++;
        resolve();
      });
    });
  }

  release(): void {
    this.running--;
    const next = this.queue.shift();
    if (next) next();
  }
}

// ---------------------------------------------------------------------------
// HTTP helpers
// ---------------------------------------------------------------------------

const parsedBase = new URL(CONFIG.baseUrl);

function doRequest(
  method: 'GET' | 'POST',
  path: string,
  body?: string,
): Promise<{ status: number; durationMs: number }> {
  return new Promise((resolve) => {
    const start = Date.now();

    const options: http.RequestOptions = {
      hostname: parsedBase.hostname,
      port: Number(parsedBase.port) || 80,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(body ? { 'Content-Length': Buffer.byteLength(body).toString() } : {}),
      },
      timeout: 15_000,
    };

    const req = http.request(options, (res) => {
      // consume body so the socket is freed
      res.resume();
      res.on('end', () => {
        resolve({ status: res.statusCode ?? 0, durationMs: Date.now() - start });
      });
    });

    req.on('timeout', () => {
      req.destroy();
      recordError('Timeout');
      resolve({ status: 0, durationMs: Date.now() - start });
    });

    req.on('error', (err: NodeJS.ErrnoException) => {
      const label = err.code === 'ECONNREFUSED'
        ? 'Connection refused'
        : err.code === 'ECONNRESET'
          ? 'Connection reset'
          : err.message;
      recordError(label);
      resolve({ status: 0, durationMs: Date.now() - start });
    });

    if (body) req.write(body);
    req.end();
  });
}

// ---------------------------------------------------------------------------
// Scenario builders
// ---------------------------------------------------------------------------

function buildWhatsAppPayload(): { path: string; body: string } {
  const command = pick(WHATSAPP_COMMANDS);
  const corridor = pick(CORRIDORS);
  const location = pick(LOCATIONS);
  const waitTime = randInt(10, 120);

  const messageTemplates: Record<string, string> = {
    CK: `CK ${corridor} ${location} ${waitTime}min`,
    FR: `FR ${corridor} ${location} cargo ok`,
    RD: `RD ${corridor} ${location} route dégradée`,
    STATUS: `STATUS ${corridor}`,
    START: `START ${corridor} ${location}`,
  };

  const body = JSON.stringify({
    from: `+225070${randInt(1000000, 9999999)}`,
    message: messageTemplates[command],
    corridor,
    location,
    waitTimeMinutes: waitTime,
    command,
  });

  return { path: '/api/simulate/whatsapp', body };
}

function pickApiReadEndpoint(): string {
  return resolveEndpoint(pick(API_READ_ENDPOINTS));
}

function pickAisEndpoint(): string {
  return pick(AIS_ENDPOINTS);
}

// ---------------------------------------------------------------------------
// Single request dispatcher (weighted scenario selection)
// ---------------------------------------------------------------------------

async function sendRequest(): Promise<void> {
  const roll = Math.random();
  let result: { status: number; durationMs: number };

  if (roll < 0.5) {
    // Scenario 1 — WhatsApp (50%)
    const { path, body } = buildWhatsAppPayload();
    result = await doRequest('POST', path, body);
  } else if (roll < 0.9) {
    // Scenario 2 — API reads (40%)
    const path = pickApiReadEndpoint();
    result = await doRequest('GET', path);
  } else {
    // Scenario 3 — AIS queries (10%)
    const path = pickAisEndpoint();
    result = await doRequest('GET', path);
  }

  metrics.totalRequests++;
  metrics.responseTimes.push(result.durationMs);

  if (result.status >= 200 && result.status < 300) {
    metrics.successful++;
  } else {
    metrics.failed++;
    if (result.status >= 500) {
      recordError('5xx');
    }
  }
}

// ---------------------------------------------------------------------------
// User simulation loop
// ---------------------------------------------------------------------------

async function userLoop(
  sem: Semaphore,
  stopSignal: { stopped: boolean },
): Promise<void> {
  while (!stopSignal.stopped) {
    await sem.acquire();
    try {
      await sendRequest();
    } finally {
      sem.release();
    }
    // Small random think-time between requests (20-200ms)
    await new Promise((r) => setTimeout(r, randInt(20, 200)));
  }
}

// ---------------------------------------------------------------------------
// Percentile helper
// ---------------------------------------------------------------------------

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, idx)];
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

function printReport(actualDurationMs: number): void {
  const sorted = metrics.responseTimes.slice().sort((a, b) => a - b);
  const avg =
    sorted.length > 0
      ? Math.round(sorted.reduce((a, b) => a + b, 0) / sorted.length)
      : 0;

  const durationSec = (actualDurationMs / 1000).toFixed(1);
  const rps = (metrics.totalRequests / (actualDurationMs / 1000)).toFixed(1);

  console.log('\n=== Load Test Results ===');
  console.log(`Duration: ${durationSec}s`);
  console.log(`Concurrent users: ${CONFIG.concurrentUsers}`);
  console.log(`Total requests: ${metrics.totalRequests}`);
  console.log(`Successful (2xx): ${metrics.successful}`);
  console.log(`Failed: ${metrics.failed}`);
  console.log(`Avg response time: ${avg}ms`);
  console.log(`P50: ${percentile(sorted, 50)}ms`);
  console.log(`P95: ${percentile(sorted, 95)}ms`);
  console.log(`P99: ${percentile(sorted, 99)}ms`);
  console.log(`Max: ${sorted.length > 0 ? sorted[sorted.length - 1] : 0}ms`);
  console.log(`Requests/sec: ${rps}`);

  if (Object.keys(metrics.errors).length > 0) {
    console.log('Errors by type:');
    for (const [type, count] of Object.entries(metrics.errors)) {
      console.log(`  ${type}: ${count}`);
    }
  } else {
    console.log('Errors by type: (none)');
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  console.log('=== CorridorWiki Load Test ===');
  console.log(`Target:      ${CONFIG.baseUrl}`);
  console.log(`Users:       ${CONFIG.concurrentUsers}`);
  console.log(`Duration:    ${CONFIG.testDurationMs / 1000}s`);
  console.log(`Ramp-up:     ${CONFIG.rampUpMs / 1000}s`);
  console.log('');

  const sem = new Semaphore(CONFIG.concurrentUsers);
  const stopSignal = { stopped: false };

  const rampInterval = CONFIG.rampUpMs / CONFIG.concurrentUsers;
  const userPromises: Promise<void>[] = [];

  const testStart = Date.now();

  // Ramp up users gradually
  for (let i = 0; i < CONFIG.concurrentUsers; i++) {
    userPromises.push(userLoop(sem, stopSignal));

    if (i < CONFIG.concurrentUsers - 1) {
      await new Promise((r) => setTimeout(r, rampInterval));
    }

    // Progress indicator every 20 users
    if ((i + 1) % 20 === 0) {
      console.log(`  Ramped up ${i + 1}/${CONFIG.concurrentUsers} users...`);
    }
  }

  console.log(`All ${CONFIG.concurrentUsers} users active. Running for ${CONFIG.testDurationMs / 1000}s...\n`);

  // Wait for the remaining test duration
  const elapsed = Date.now() - testStart;
  const remaining = CONFIG.testDurationMs - elapsed;
  if (remaining > 0) {
    await new Promise((r) => setTimeout(r, remaining));
  }

  // Signal all users to stop
  stopSignal.stopped = true;

  // Wait for in-flight requests to finish (with a safety timeout)
  await Promise.race([
    Promise.all(userPromises),
    new Promise((r) => setTimeout(r, 20_000)),
  ]);

  const actualDuration = Date.now() - testStart;
  printReport(actualDuration);
}

main().catch((err) => {
  console.error('Load test failed:', err);
  process.exit(1);
});
