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
