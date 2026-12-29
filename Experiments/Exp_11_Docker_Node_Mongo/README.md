# Experiment 11: Dockerize Node.js + MongoDB App

## Build & Run Docker Image Locally

1. Build the Docker image:
   ```bash
   docker build -t exp11-node-mongo .
   ```

2. Run the container (connecting to local MongoDB on host):
   ```bash
   docker run --rm -p 3011:3011 -e MONGO_URI="mongodb://host.docker.internal:27017/studentDB" exp11-node-mongo
   ```

3. Or run both Node.js and MongoDB together with Docker Compose:
   ```bash
   cp .env.example .env
   docker compose up --build
   ```

## Container Hardening & API Endpoints

- `Dockerfile` uses `npm ci --omit=dev`, runs as the non-root `node` user, and defines a `HEALTHCHECK` against `/health`.
- `docker-compose.yml` configures a MongoDB `healthcheck`, `depends_on: mongo (service_healthy)`, an isolated `exp11_net` bridge network, memory limits (`512m` Mongo, `256m` app), and `restart: unless-stopped`.
- Endpoints:
  - `GET /health` (`200` connected, `503` degraded/disconnected)
  - `GET /students`
  - `GET /students/stats` (total and counts grouped by branch)
  - `POST /students`
  - `DELETE /students/:id`

## Verification Notes

- `server.js` syntax was verified with `node --check`.
- Docker builds and container runtime were **not** executed in this environment because `docker` is not installed locally.
