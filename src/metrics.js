// src/metrics.js - Coleta simples de métricas para fins acadêmicos

let totalRequests = 0;
let totalErrors = 0;
let totalDurationMs = 0;

function recordRequest(durationMs, isError = false) {
  totalRequests += 1;
  totalDurationMs += durationMs;
  if (isError) totalErrors += 1;
}

function getMetrics() {
  const cpu = process.cpuUsage();
  const mem = process.memoryUsage();
  const errorRate = totalRequests > 0 ? ((totalErrors / totalRequests) * 100).toFixed(2) : '0.00';
  const avgResponseMs = totalRequests > 0 ? (totalDurationMs / totalRequests).toFixed(2) : '0.00';

  return {
    cpu_user_microseconds: cpu.user,
    cpu_system_microseconds: cpu.system,
    memory_rss_bytes: mem.rss,
    memory_heap_used_bytes: mem.heapUsed,
    requests_total: totalRequests,
    errors_total: totalErrors,
    error_rate_percent: Number(errorRate),
    avg_response_time_ms: Number(avgResponseMs)
  };
}

module.exports = { recordRequest, getMetrics };