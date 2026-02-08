# Backend API Optimization Guide

## Current Problem

The frontend makes 8 parallel API calls on load. If any endpoint is slow (>3s), the entire dashboard feels sluggish. For a stakeholder demo, **every endpoint must respond in under 500ms**.

---

## 1. Add Response Time Monitoring Middleware

Add this as the **first middleware** in your pipeline to track every request:

```csharp
// Middleware/ResponseTimeMiddleware.cs
public class ResponseTimeMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ResponseTimeMiddleware> _logger;

    public ResponseTimeMiddleware(RequestDelegate next, ILogger<ResponseTimeMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var sw = Stopwatch.StartNew();
        context.Response.OnStarting(() =>
        {
            sw.Stop();
            context.Response.Headers["X-Response-Time-Ms"] = sw.ElapsedMilliseconds.ToString();

            var level = sw.ElapsedMilliseconds > 3000 ? LogLevel.Error
                      : sw.ElapsedMilliseconds > 1000 ? LogLevel.Warning
                      : LogLevel.Information;

            _logger.Log(level,
                "API {Method} {Path} responded in {ElapsedMs}ms",
                context.Request.Method,
                context.Request.Path,
                sw.ElapsedMilliseconds);

            return Task.CompletedTask;
        });
        await _next(context);
    }
}

// In Program.cs – register FIRST
app.UseMiddleware<ResponseTimeMiddleware>();
```

The frontend will display these times in browser DevTools console (already enabled in dev mode).

---

## 2. Add Response Caching Headers

For read-only metrics endpoints, add cache headers so the Vite proxy and browsers can cache:

```csharp
// On controller actions or via middleware
[ResponseCache(Duration = 30, VaryByQueryKeys = new[] { "period" })]
[HttpGet("dashboard")]
public async Task<IActionResult> GetDashboard(string period = "today") { ... }
```

Or globally for all GET `/metrics/*` endpoints:

```csharp
app.Use(async (context, next) =>
{
    if (context.Request.Method == "GET" && context.Request.Path.StartsWithSegments("/api/metrics"))
    {
        context.Response.Headers.CacheControl = "public, max-age=30, stale-while-revalidate=60";
    }
    await next();
});
```

---

## 3. Add In-Memory Caching for Expensive Queries

Most dashboard metrics don't change second-by-second. Cache computed results for 30-60 seconds:

```csharp
public class MetricsService
{
    private readonly IMemoryCache _cache;

    public async Task<DashboardData> GetDashboard(string period)
    {
        var cacheKey = $"dashboard:{period}";

        if (_cache.TryGetValue(cacheKey, out DashboardData cached))
            return cached;

        var data = await ComputeDashboardData(period); // expensive DB query

        _cache.Set(cacheKey, data, TimeSpan.FromSeconds(30));
        return data;
    }
}
```

**Recommended cache durations:**
| Endpoint | Cache TTL | Reason |
|----------|-----------|--------|
| `/metrics/dashboard` | 30s | Aggregate stats, rarely changes second-to-second |
| `/metrics/timeseries` | 60s | Historical data, changes slowly |
| `/metrics/performance` | 30s | Computed metrics |
| `/metrics/sla` | 30s | Computed metrics |
| `/metrics/agents` | 30s | Agent stats |
| `/metrics/channels` | 30s | Channel breakdown |
| `/metrics/recent` | 10s | Most volatile – recent transactions |
| `/metrics/health` | 10s | Health check should be fast anyway |

---

## 4. Optimize Database Queries

### a. Add Indexes
```sql
-- Most common query patterns
CREATE INDEX IX_Transactions_ProcessedAt ON Transactions(ProcessedAt DESC);
CREATE INDEX IX_Transactions_Status ON Transactions(Status, ProcessedAt DESC);
CREATE INDEX IX_Transactions_Channel ON Transactions(Channel, Status);
CREATE INDEX IX_Transactions_Period ON Transactions(ProcessedAt, Status, Channel);
```

### b. Use Materialized/Pre-computed Views
If computing "total approved/rejected/failed" scans millions of rows, pre-compute it:

```sql
-- Pre-compute daily stats (run on a schedule or trigger)
CREATE TABLE DailyMetrics (
    Date DATE PRIMARY KEY,
    TotalProcessed INT,
    TotalApproved INT,
    TotalRejected INT,
    TotalFailed INT,
    TotalAmountReversed DECIMAL,
    ComputedAt DATETIME
);
```

### c. Limit Query Scope
For "today" period, only scan today's rows:
```csharp
var startDate = period switch
{
    "today" => DateTime.UtcNow.Date,
    "week"  => DateTime.UtcNow.AddDays(-7),
    "month" => DateTime.UtcNow.AddDays(-30),
    _       => DateTime.MinValue
};
query = query.Where(t => t.ProcessedAt >= startDate);
```

---

## 5. Return a Single Combined Endpoint (Optional but Fastest)

Instead of the frontend making 8 separate calls, provide a combined endpoint:

```csharp
[HttpGet("combined")]
[ResponseCache(Duration = 30, VaryByQueryKeys = new[] { "period" })]
public async Task<IActionResult> GetCombined(string period = "today")
{
    // Execute all queries in parallel
    var dashboardTask = _metricsService.GetDashboard(period);
    var timeSeriesTask = _metricsService.GetTimeSeries("hour", 24);
    var performanceTask = _metricsService.GetPerformance(period);
    var slaTask = _metricsService.GetSLA(period);
    var agentsTask = _metricsService.GetAgents(period);
    var channelsTask = _metricsService.GetChannels(period);
    var recentTask = _metricsService.GetRecent(20);
    var healthTask = _metricsService.GetHealth();

    await Task.WhenAll(dashboardTask, timeSeriesTask, performanceTask,
                       slaTask, agentsTask, channelsTask, recentTask, healthTask);

    return Ok(new
    {
        dashboard = await dashboardTask,
        timeSeries = await timeSeriesTask,
        performance = await performanceTask,
        sla = await slaTask,
        agents = await agentsTask,
        channels = await channelsTask,
        recent = await recentTask,
        health = await healthTask,
    });
}
```

This reduces 8 HTTP round-trips to 1, eliminating connection overhead and HTTP header bytes.

---

## 6. Enable Response Compression

```csharp
// Program.cs
builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
    options.Providers.Add<BrotliCompressionProvider>();
    options.Providers.Add<GzipCompressionProvider>();
});

builder.Services.Configure<BrotliCompressionProviderOptions>(options =>
{
    options.Level = CompressionLevel.Fastest;
});

app.UseResponseCompression();
```

This typically reduces JSON payload size by 70-80%.

---

## 7. Connection Pooling & Async

Ensure all database calls use:
- **Connection pooling** (default in EF Core / Dapper with proper `IServiceProvider`)
- **Async/await** throughout (no `.Result` or `.Wait()` blocking calls)
- **Appropriate connection pool size**: `"Max Pool Size=100"` in connection string

---

## 8. Health Check Endpoint Optimization

`/metrics/health` should be ultra-fast (<50ms). Don't query the database for basic health:

```csharp
[HttpGet("health")]
public IActionResult GetHealth()
{
    // Return cached today stats, don't compute live
    return Ok(new
    {
        status = "healthy",
        service = "Ecobank Agentic AI Reversal",
        timestamp = DateTime.UtcNow,
        todayStats = _cache.Get("todayStats") // pre-computed
    });
}
```

---

## 9. Target Response Times for Demo

| Endpoint | Target | If Currently Slow |
|----------|--------|-------------------|
| `/metrics/health` | <50ms | Cache aggressively |
| `/metrics/dashboard` | <300ms | Add indexes + in-memory cache |
| `/metrics/timeseries` | <200ms | Pre-compute, cache 60s |
| `/metrics/performance` | <200ms | In-memory cache 30s |
| `/metrics/sla` | <200ms | In-memory cache 30s |
| `/metrics/agents` | <200ms | In-memory cache 30s |
| `/metrics/channels` | <200ms | In-memory cache 30s |
| `/metrics/recent` | <300ms | Index on ProcessedAt DESC, LIMIT 20 |
| `/reversal/webhook` (POST) | <5s | This is processing, acceptable |

---

## 10. Quick Wins Checklist

- [ ] Add `ResponseTimeMiddleware` to measure baseline
- [ ] Add `IMemoryCache` with 30s TTL on all `/metrics/*` endpoints
- [ ] Add `ResponseCompression` middleware
- [ ] Add database indexes on `ProcessedAt`, `Status`, `Channel`
- [ ] Ensure all DB calls are async
- [ ] Consider combined `/metrics/combined` endpoint to reduce HTTP round-trips
- [ ] Set `Cache-Control` response headers for GET endpoints
- [ ] Profile slow queries with SQL Server Profiler or EF Core logging
