# Basic NestJS Template

This is the most basic, minimalist [NestJS](https://nestjs.com/) project possible built with TypeScript. It demonstrates a lightweight configuration setup without unnecessary boilerplate files.

## Features
- **Minimal Dependencies**: Core NestJS modules and Express platform.
- **TypeScript Ready**: Configured with decorators and metadata support.
- **Simple Endpoint**: Exposes a single `GET` endpoint at `/hello_world`.

---

## Installation

Install the dependencies using `pnpm`:

```bash
pnpm install
```

---

## Running the Application

Start the application directly from the source using `ts-node`:

```bash
pnpm start
```

The server will start listening on port `3000`.

### Testing the Endpoint

Open your browser or make a `curl` request to test the exposed endpoint:

```bash
curl http://localhost:3000/hello_world
```

**Expected Response:**
```text
Hello, World!
```

---

## Building for Production

To compile the TypeScript code into JavaScript in the `dist` directory:

```bash
pnpm build
```

---

## Logging & Telemetry

The template integrates **`nestjs-pino`** and **`nestjs-cls`** to deliver high-performance structured JSON logging with custom request tracing.

### Core Logging Features
- **Dynamic Formatting**: Outputs highly readable, colorized single-line logs locally, and automatically emits raw JSON structures in production (`NODE_ENV=production`).
- **Context Preservation**: Employs `AsyncLocalStorage` via `nestjs-cls` to generate and track a random `sessionId` per request, automatically appending it to every framework, request, and controller log.
- **Top-Level Field Serialization**: Controller endpoint parameters (such as the optional `?name=` query argument) are serialized natively as searchable top-level fields within the JSON output.

### Simulating Production Sidecar Log Forwarding Locally
In cloud-native production architectures (AWS ECS, EKS), applications output raw JSON to `stdout` or a log file while a separate agent process securely ships those streams to CloudWatch Logs.

To flawlessly simulate this separate-process log forwarding pattern on your local machine:

1. **Start the application redirecting logs to a local file:**
   ```bash
   NODE_ENV=production pnpm start > /tmp/nestjs-app.log 2>&1
   ```

2. **Run a shipper sidecar process to tail and forward:**
   Open a separate terminal window and execute `pino-cloudwatch` via `npx` (ensures the binary executes correctly without global configuration):
   ```bash
   tail -f /tmp/nestjs-app.log | npx pino-cloudwatch \
     --group "/local/development/app-logs" \
     --stream "tail-agent-stream" \
     --aws_region "us-east-1"
   ```
   *(Ensure your active local AWS credentials have write permissions to CloudWatch Logs).*

---

## Custom Metrics & CloudWatch Scraping

The application integrates **`@willsoto/nestjs-prometheus`** and **`prom-client`** to natively expose a standard Prometheus `/metrics` HTTP endpoint. Additionally, a global middleware tracks incoming HTTP requests and their final response status codes under the `http_requests_total` metric.

### Simulating CloudWatch Agent Metrics Scraping Locally (Method 1)

In production, the AWS CloudWatch Agent scrapes application Prometheus endpoints and pushes multi-dimensional custom metrics directly to AWS CloudWatch. You can fully simulate this scraping process locally using Docker.

We have pre-configured the necessary sidecar scraper files in the project root:
- **`prometheus.yaml`**: Targets your local NestJS server running on port `3000` via Docker's local host gateway (`host.docker.internal`).
- **`cwagent-config.json`**: Configures the CloudWatch Agent's embedded Prometheus scraping engine to map scraped metrics under the **`Company/ApplicationName`** namespace.

#### Local Execution Steps:

1. **Ensure your server is running locally:**
   ```bash
   pnpm start
   ```

2. **Create a local credentials file for the agent:**
   The CloudWatch Agent expects a specific profile name (`AmazonCloudWatchAgent`) when running on-prem. Create a file named `agent-credentials` in the project root:
   ```ini
   [AmazonCloudWatchAgent]
   aws_access_key_id = YOUR_ACCESS_KEY_ID
   aws_secret_access_key = YOUR_SECRET_ACCESS_KEY
   ```

3. **Run the local CloudWatch Agent via Docker:**
   Execute the sidecar scraper container, mounting your custom credentials and the updated configuration:
   ```bash
   docker run -d \
     --name cw-agent-local \
     -v $(pwd)/agent-credentials:/root/.aws/credentials:ro \
     -v $(pwd)/cwagent-config.json:/etc/cwagentconfig/cwagent-config.json:ro \
     -v $(pwd)/prometheus.yaml:/etc/prometheus/prometheus.yaml:ro \
     -e AWS_REGION=us-east-1 \
     -e HOME=/root \
     amazon/cloudwatch-agent:latest \
     -config /etc/cwagentconfig/cwagent-config.json
   ```
   *(Ensure your active local AWS IAM credentials have the `cloudwatch:PutMetricData` permission).*
