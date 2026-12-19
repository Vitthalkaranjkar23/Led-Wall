import http from 'k6/http'
import { check, sleep } from 'k6'

export const options = {
  stages: [
    { duration: '10s', target: 10 },  // Ramp-up to 10 users
    { duration: '20s', target: 50 },  // Ramp-up to 50 users
    { duration: '10s', target: 0 },   // Ramp-down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests must complete within 500ms
    http_req_failed: ['rate<0.01'],    // Error rate must be under 1%
  },
}

const BASE_URL = __ENV.BASE_URL || 'http://localhost:5000/api/v1'

export default function () {
  // 1. Health check
  const healthRes = http.get(`${BASE_URL.replace('/api/v1', '')}/health`)
  check(healthRes, {
    'health check status is 200': (r) => r.status === 200,
  })

  // 2. Metrics check
  const metricsRes = http.get(`${BASE_URL.replace('/api/v1', '')}/metrics`)
  check(metricsRes, {
    'metrics status is 200': (r) => r.status === 200,
  })

  sleep(1)
}
