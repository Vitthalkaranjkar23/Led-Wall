const client = require('prom-client')

// Create a Registry which registers the metrics
const register = new client.Registry()

// Add a default label which is added to all metrics
client.collectDefaultMetrics({ register })

// Custom HTTP Metrics
const httpRequestDurationMicroseconds = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'code'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5],
})

// Custom Financial Transaction Metrics
const transactionCounter = new client.Counter({
  name: 'wallet_transactions_total',
  help: 'Total count of completed wallet financial transactions',
  labelNames: ['type', 'status'],
})

const transactionAmountGauge = new client.Gauge({
  name: 'wallet_transaction_amount_last',
  help: 'Amount of the last financial transaction processed',
  labelNames: ['type'],
})

register.registerMetric(httpRequestDurationMicroseconds)
register.registerMetric(transactionCounter)
register.registerMetric(transactionAmountGauge)

module.exports = {
  register,
  httpRequestDurationMicroseconds,
  transactionCounter,
  transactionAmountGauge,
}
