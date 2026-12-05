# SentinelAI — AI Application Observability & Dependency Intelligence

**Detect errors. Investigate incidents. Alert developers. Automatically.**

SentinelAI is a proposed SDK-first application observability platform combining real-time error monitoring, database and external API dependency monitoring, LLM observability, AI-assisted incident investigation, event-driven processing and historical analytics.

> Project status: planned. Features, commands and interfaces below describe the intended implementation, not a released product.

## Overview

Developers register an application, obtain a project API key and integrate a lightweight SDK. The SDK captures exceptions, error logs and request metrics, dependency spans and LLM usage metadata and delivers sanitized telemetry asynchronously. SentinelAI groups repeated errors, sends actionable notifications and investigates incidents using an LLM with read-only tools. No external dataset or custom ML training is required.

## Features

- Python SDK for FastAPI, with future Django and Express support.
- Automatic exception capture, sanitized stack traces, HTTP 5xx monitoring and request latency.
- OpenTelemetry-based automatic instrumentation for supported HTTP clients, databases and frameworks.
- Dependency health dashboard for MongoDB, Qdrant, external APIs and LLM providers.
- LLM latency, model, token usage, rate-limit and estimated cost tracking where metadata is available.
- Trace-based correlation of application failures with upstream dependency failures.
- Project-specific API keys and tenant-isolated dashboards.
- Kafka event streaming, replay and independent consumers.
- Incident fingerprinting, severity rules, acknowledgement and resolution.
- Email alerts with cooldowns, retries and delivery history.
- AI investigation using related logs, metrics and previous incidents.
- Spark/Delta Lake Bronze, Silver and Gold pipelines.
- ClickHouse analytics: error rate, request volume, latency percentiles and incident trends.
- Future external uptime monitoring, deployment tracking and JavaScript SDK.

## Architecture

```mermaid
flowchart TD
    A[Developer application] --> B[SentinelAI SDK + OpenTelemetry]
    B -. observes .-> Q[MongoDB / Qdrant / LLMs / External APIs]
    B --> C[FastAPI ingestion API]
    C --> D[Apache Kafka]
    D --> E[Incident consumer]
    E --> F[(PostgreSQL incidents and outbox)]
    F --> G[RabbitMQ]
    G --> H[Celery notification worker]
    G --> I[Celery AI investigation worker]
    H --> J[Email provider]
    I --> K[Read-only investigation tools]
    I --> F
    D --> L[Spark Structured Streaming]
    L --> M[Delta Lake Bronze / Silver / Gold]
    M --> N[(ClickHouse)]
    F --> O[Dashboard API]
    N --> O
    O --> P[React dashboard]
```

The alert path is independent of the analytics pipeline and AI availability. Initial alerts are sent without waiting for an LLM response; investigation results can follow separately.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind, Recharts |
| Backend | FastAPI, Pydantic, SQLAlchemy, Alembic |
| SDK | Python, OpenTelemetry SDK and instrumentors, HTTPX, logging, traceback |
| Event streaming | Apache Kafka |
| Background tasks | RabbitMQ, Celery, Celery Beat |
| Data engineering | PySpark, Spark Structured Streaming, Delta Lake |
| Learning environment | Databricks Free Edition, subject to quotas and networking restrictions |
| Analytical warehouse | ClickHouse |
| Transactional database | PostgreSQL |
| Cache and cooldowns | Valkey |
| AI | OpenRouter, optional Groq fallback |
| Email | Mailpit locally, Resend for delivery |
| Infrastructure | Docker Compose, GitHub Actions |

## Proposed SDK usage

The package name and interface are illustrative; availability on PyPI has not been verified.

```python
from fastapi import FastAPI
from sentinelai import SentinelAI

app = FastAPI()
SentinelAI.init(
    app=app,
    api_key="YOUR_PROJECT_API_KEY",
    environment="production",
    auto_instrument=True,
)

@app.get("/demo-error")
def demo_error():
    return {"result": 10 / 0}
```

Manual capture: `SentinelAI.capture_exception(exc)` or `SentinelAI.capture_message("Payment failed", level="error")`.

The SDK should use a bounded queue, batching, timeouts, bounded retries and graceful shutdown. It must not crash the host application or capture credentials or sensitive request bodies by default. Abrupt termination can lose buffered events; full outages require external uptime checks.

## Dependency and LLM monitoring

SentinelAI observes calls already made by the host application. It does not need database credentials or separate paid monitoring APIs, and passive monitoring does not issue extra LLM requests. The SDK enables compatible OpenTelemetry instrumentors and adds custom adapters where necessary.

| Dependency | Instrumentation | Signals |
|---|---|---|
| FastAPI | FastAPI instrumentor, middleware and logging | Exceptions, request latency, HTTP 5xx |
| MongoDB | PyMongo command and connection monitoring | Command failures, connection timeouts, query duration |
| Qdrant | HTTPX or gRPC instrumentation, custom client adapter | Search failures, transport errors, latency |
| OpenRouter, Groq, OpenAI | HTTPX/Requests plus provider adapters | HTTP errors, rate limits, model and token usage where available |
| Gemini | Supported HTTP/gRPC transport and provider adapter | API failures, latency, usage metadata |
| PostgreSQL | SQLAlchemy or supported driver instrumentor | Query failures and latency |
| Redis / Valkey | Redis client instrumentor | Command failures and latency |
| Other REST APIs | HTTPX and Requests instrumentors | Status codes, timeouts and duration |

### Instrumentation design

1. Detect supported installed libraries and enable configured integrations before client creation where required.
2. Create or reuse a compatible OpenTelemetry tracer provider; avoid duplicate instrumentation.
3. Capture inbound request spans and outbound dependency spans with shared trace IDs.
4. Normalize service names using hostnames, configured aliases and client metadata. Use custom adapters for ambiguous endpoints, streaming LLM responses and failures not captured by standard hooks.
5. Redact sensitive attributes before export; exclude the SDK's own ingestion traffic to avoid recursive telemetry.
6. Export sanitized events asynchronously using a bounded queue and batching.
7. Correlate failed dependency spans with application errors and update incidents and health metrics.

Example normalized dependency event:

```json
{
  "event_id": "evt_123",
  "event_type": "dependency_call",
  "trace_id": "trace_123",
  "span_id": "span_456",
  "service": "openrouter",
  "operation": "chat.completions",
  "status_code": 429,
  "outcome": "failure",
  "error_type": "RateLimitError",
  "duration_ms": 350,
  "environment": "production"
}
```

### Example incident

A StudyMinutes chatbot request fails after a Qdrant timeout. The trace contains a failed Qdrant span and successful MongoDB operations. SentinelAI groups repeated failures, sends an initial email and investigates related telemetry. The AI report identifies Qdrant connectivity as a probable cause and recommends checking service availability, networking and timeout configuration. This is evidence of an application-observed failure, not proof of a global Qdrant outage.

### Monitoring limitations

- Passive instrumentation only observes actual calls; idle dependencies should be shown as unknown or stale rather than healthy.
- Unsupported libraries and some pre-command connection failures require custom hooks. HTTP instrumentation alone cannot reliably capture token usage, model names or provider-specific errors.
- LLM cost estimates depend on available usage metadata and configured pricing; missing usage must remain unknown, not zero.
- Active health checks and full server outage detection are later features and may consume resources or API quotas.
- Monitoring libraries are free, but telemetry storage, network traffic, hosting and the application's original provider calls can incur costs.

## Event processing

Events include a unique event ID, event type, UTC timestamp, environment, release, severity, exception type, sanitized message and stack trace, route template, HTTP method, status code, request ID, trace/span IDs, dependency identity, operation, outcome, optional LLM usage and duration. Project identity is derived from the authenticated API key.

Initial Kafka topics: `application.errors`, `application.metrics`, `application.dependencies`; later add `application.logs`, `application.traces`, `application.incidents` and dead-letter topics. Partition by project, use independent consumer groups and implement at-least-once delivery with idempotent consumers.

Group errors using a fingerprint of project, environment, exception type and normalized source frames. For dependency incidents, include normalized dependency identity and failure category; correlate parent and child spans to avoid duplicate alerts. Track first/last occurrence, count, affected endpoints, severity and incident status (open, acknowledged, resolved). Use deterministic severity rules, cooldowns and escalation thresholds. Dispatch jobs through a transactional outbox or equivalent reliable mechanism.

## AI investigation

The agent uses project-scoped read-only tools to retrieve recent logs, related errors, endpoint metrics, previous incidents, dependency health, correlated traces, LLM failure metrics and deployment history when available. It returns a structured summary, probable causes, evidence, recommended debugging steps and uncertainty. Trigger analysis on new or materially changed incidents, not every event. Treat logs as untrusted data; never execute commands suggested by logs or automatically modify customer applications.

## Data engineering

| Layer | Purpose |
|---|---|
| Bronze | Raw validated and sanitized telemetry from Kafka |
| Silver | Schema validation, normalization, deduplication and classification |
| Gold | Hourly/daily metrics, error rates, latency percentiles and incident aggregates, dependency error rates, latency and LLM usage |

Use local Spark and Delta Lake as the core pipeline. Databricks Free Edition is optional for compatible notebook demonstrations. Load Gold aggregates into ClickHouse using idempotent writes. PostgreSQL stores users, projects, API key hashes, incidents, alert rules, investigations, notifications and outbox records. ClickHouse stores analytical events and aggregates, including `fact_dependency_calls`, `fact_llm_usage` and `agg_dependency_hourly`.

## Dashboard

Project overview, live event explorer, incident details, AI investigation reports, performance analytics, API key management, alert rules and notification settings. Add dependency health, trace explorer, provider/model breakdown, token usage and estimated LLM costs. Track request counts, error rates, P50/P95/P99 latency, open incidents, affected endpoints and time to acknowledge/resolve.

## Proposed repository layout

```text
sentinelai/
├── frontend/
├── backend/
├── sdk/python/
│   ├── integrations/
│   ├── exporters/
│   └── redaction/
├── services/
│   ├── incident-consumer/
│   ├── ai-worker/
│   └── notification-worker/
├── data-engineering/
│   ├── bronze/
│   ├── silver/
│   ├── gold/
│   └── notebooks/
├── infrastructure/
├── examples/fastapi-demo/
├── tests/
├── docs/
├── docker-compose.yml
├── .env.example
└── README.md
```

## Configuration and local development plan

Prerequisites: Python, Node.js, Docker with Compose, Git and sufficient local memory. Once the implementation and Compose configuration exist, start the required services, apply database migrations, run the backend and frontend, and integrate the demo SDK. Exact setup commands will be documented as each component is implemented.

Planned environment variables: `DATABASE_URL`, `KAFKA_BOOTSTRAP_SERVERS`, `CELERY_BROKER_URL`, `VALKEY_URL`, `CLICKHOUSE_URL`, `JWT_SECRET`, `OPENROUTER_API_KEY`, `GROQ_API_KEY` (optional), `RESEND_API_KEY` (optional for local testing). Keep secrets outside version control.

## Roadmap

- [ ] Authentication, projects and API keys
- [ ] FastAPI SDK and demo application
- [ ] OpenTelemetry HTTPX/Requests instrumentation
- [ ] MongoDB and Qdrant adapters
- [ ] LLM provider adapters and usage tracking
- [ ] Event ingestion and Kafka consumers
- [ ] Incident grouping and lifecycle
- [ ] RabbitMQ/Celery and email notifications
- [ ] AI investigation agent
- [ ] Spark/Delta Lake ETL and ClickHouse warehouse
- [ ] React dashboard and live updates
- [ ] Security, integration and load tests
- [ ] Deployment and PyPI publication
- [ ] JavaScript SDK and advanced integrations

## Testing and evaluation

Generate telemetry with a controlled demo application and Locust or k6. Use mocked HTTP 429/503 responses, local database failures and controlled timeouts to test dependency monitoring without paid API calls. Test trace correlation, streaming responses, missing usage metadata, duplicate instrumentation and exporter recursion. Test duplicate delivery, worker failure, API outages, alert cooldowns, redaction and cross-tenant access. Measure actual ingestion throughput, alert latency, SDK overhead and grouping effectiveness. Integrate a real application once stable. No performance claims are made before measurement.

## Cost and deployment

OpenTelemetry and passive dependency instrumentation require no paid monitoring API or additional provider requests. The core stack is open source and can run locally without software subscription fees. LLM and email free tiers have quotas; verify current limits before deployment. Sending email to arbitrary recipients may require a verified domain. Full always-on cloud hosting of Kafka, Spark, RabbitMQ and ClickHouse is not guaranteed to be free. Start locally, then deploy a resource-appropriate subset.

## Security

Use TLS, hashed and rotatable API keys, project-scoped authorization, rate limits, payload validation, redaction, configurable retention and audit logs. Never export authorization headers, connection strings, query parameters, prompts, completions or raw database statements by default. Keep AI tools read-only and tenant-scoped. AI diagnoses are hypotheses requiring developer verification.

## License

Not selected yet. Choose a license before public distribution.
