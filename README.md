# REST API Demo for EV Charging Points

A Node.js + Express backend for managing EV charging points, reservations, charging sessions, and status history.

This project was originally developed in an academic context and later refined as a public portfolio project. It exposes a REST API, includes Swagger documentation, a command-line interface, and a terminal UI for easier interaction.

## What the project does

The backend manages a small EV charging ecosystem:

- lists charging points
- shows details for a single point
- reserves a charging point for a limited time
- updates point status and kWh price
- creates charging sessions
- shows charging session history for a point
- shows status change history for a point
- resets or imports test data for admin/testing workflows

## Tech stack

- Node.js
- Express
- Sequelize
- MySQL
- Swagger UI / OpenAPI
- CLI and TUI tools built in Node.js

## Project structure

```text
rest-api-demo/
├── back-end/
│   ├── app.js
│   ├── server.js
│   ├── routes/
│   ├── controllers/
│   ├── models/
│   ├── utils/
│   ├── data/
│   ├── cli.js
│   ├── se25123
│   └── tui.js
├── Documentation/
│   └── API/
└── README.md
```

### Architecture in simple words

This is not a classic server-rendered MVC website. It is an API backend organized roughly as:

- `models/`: database entities and Sequelize associations
- `routes/`: endpoint definitions
- `controllers/`: request handling and business logic
- `utils/`: response formatting and error helpers
- `app.js`: Express app configuration
- `server.js`: startup logic and database initialization

The typical flow is:

`client -> route -> controller -> model/database -> JSON or CSV response`

## Main features

- REST API with JSON responses
- CSV output support on list/history endpoints
- Swagger UI for manual API exploration
- CLI for direct terminal commands
- TUI for a more guided and user-friendly terminal experience

## Requirements

Before running the project, make sure you have:

- Node.js 18+ recommended
- npm
- MySQL running locally
- a MySQL database named `softeng2025`

## Installation

From the project root:

```bash
cd /Users/giorgio/Desktop/rest-api-demo/back-end
npm install
```

## Environment configuration

Create a file called `.env` inside `back-end/`:

```env
PORT=9876
DB_HOST=localhost
DB_PORT=3306
DB_USER=softeng
DB_PASS=YOUR_PASSWORD
DB_NAME=softeng2025
```

Notes:

- `PORT` defaults to `9876` if omitted
- the backend expects MySQL to be reachable with these credentials
- on startup, the server checks the database connection and ensures some default records exist

## Run the backend

```bash
cd /Users/giorgio/Desktop/rest-api-demo/back-end
npm start
```

Equivalent command:

```bash
node server.js
```

If everything works, the backend will be available at:

- API base URL: [http://localhost:9876/api](http://localhost:9876/api)
- Swagger UI: [http://localhost:9876/api-docs](http://localhost:9876/api-docs)

## Basic commands

These are the most useful commands to start using the project quickly.

### Start the backend

```bash
cd /Users/giorgio/Desktop/rest-api-demo/back-end
npm start
```

### Open the terminal UI

```bash
cd /Users/giorgio/Desktop/rest-api-demo/back-end
npm run tui
```

### Show CLI help

```bash
cd /Users/giorgio/Desktop/rest-api-demo/back-end
npm run cli -- --help
```

### Reset the test dataset

```bash
cd /Users/giorgio/Desktop/rest-api-demo/back-end
node se25123 resetpoints
```

### List available charging points

```bash
cd /Users/giorgio/Desktop/rest-api-demo/back-end
node se25123 points --status available --format json
```

### Inspect a single charging point

```bash
node se25123 point --id 4423864
```

### Reserve a charging point

```bash
node se25123 reserve --id 4423864 --minutes 30
```

## TUI usage

The project includes a guided Terminal UI:

```bash
cd /Users/giorgio/Desktop/rest-api-demo/back-end
npm run tui
```

The TUI lets you:

- run a healthcheck
- list points with filters
- inspect point details
- reserve a point
- update point status or price
- create a new session
- inspect session history
- inspect point status history
- reset test data

It is the easiest way to explore the project if you do not want to type raw API requests manually.

## CLI usage

The backend also includes a CLI entry point:

```bash
cd /Users/giorgio/Desktop/rest-api-demo/back-end
npm run cli -- --help
```

Main CLI commands:

```bash
node se25123 healthcheck
node se25123 resetpoints
node se25123 addpoints --source data/test_for_addpoints.csv
node se25123 points --format json
node se25123 points --status available --format csv
node se25123 point --id 4423864
node se25123 reserve --id 4423864 --minutes 30
node se25123 updpoint --id 4423864 --status charging --price 0.59
node se25123 newsession --id 4423864 --starttime "2026-05-02 18:00" --endtime "2026-05-02 18:30" --startsoc 20 --endsoc 80 --totalkwh 12.5 --kwhprice 0.25 --amount 3.12
node se25123 sessions --id 4423864 --from 20260101 --to 20261231 --format json
node se25123 pointstatus --id 4423864 --from 20260101 --to 20261231 --format csv
```

Important:

- use a real `pointid` that exists in the database
- a common workflow is:
  1. list available points
  2. copy one `pointid`
  3. use that id for details, reservation, sessions, or status history

## API quickstart with curl

### Health checks

```bash
curl http://localhost:9876/ping
curl http://localhost:9876/dbping
curl http://localhost:9876/api/admin/healthcheck
```

### Points

```bash
curl http://localhost:9876/api/points
curl "http://localhost:9876/api/points?status=available&format=json"
curl "http://localhost:9876/api/points?status=available&format=csv"
curl http://localhost:9876/api/point/4423864
```

### Reservation

```bash
curl -X POST http://localhost:9876/api/reserve/4423864/30
curl -X POST http://localhost:9876/api/reserve/4423864
```

### Update point

```bash
curl -X POST http://localhost:9876/api/updpoint/4423864 \
  -H "Content-Type: application/json" \
  -d '{"status":"charging","kwhprice":0.59}'
```

### Create a charging session

```bash
curl -X POST http://localhost:9876/api/newsession \
  -H "Content-Type: application/json" \
  -d '{
    "pointid": 4423864,
    "starttime": "2026-05-02 18:00",
    "endtime": "2026-05-02 18:30",
    "startsoc": 20,
    "endsoc": 80,
    "totalkwh": 12.5,
    "kwhprice": 0.25,
    "amount": 3.12
  }'
```

### History endpoints

```bash
curl "http://localhost:9876/api/sessions/4423864/20260101/20261231?format=json"
curl "http://localhost:9876/api/pointstatus/4423864/20260101/20261231?format=csv"
```

## Main API endpoints

### System

- `GET /ping`
- `GET /dbping`

### Admin

- `GET /api/admin/healthcheck`
- `POST /api/admin/resetpoints`
- `POST /api/admin/addpoints`

### Charging points

- `GET /api/points`
- `GET /api/point/:id`
- `POST /api/reserve/:id/:minutes`
- `POST /api/reserve/:id`
- `POST /api/updpoint/:id`

### Charging sessions

- `POST /api/newsession`
- `GET /api/sessions/:id/:from/:to`

### Point status history

- `GET /api/pointstatus/:pointid/:from/:to`

## Data formats

The API primarily returns JSON.

Some endpoints also support CSV through `?format=csv`, especially:

- `GET /api/points`
- `GET /api/sessions/:id/:from/:to`
- `GET /api/pointstatus/:pointid/:from/:to`

Date formats used by the API:

- session history / status history filters: `YYYYMMDD`
- session creation timestamps: `YYYY-MM-DD HH:mm`

## Example workflow

Here is a simple end-to-end flow:

```bash
cd /Users/giorgio/Desktop/rest-api-demo/back-end
npm start
```

In a second terminal:

```bash
cd /Users/giorgio/Desktop/rest-api-demo/back-end
node se25123 points --status available --format json
node se25123 point --id 4423864
node se25123 reserve --id 4423864 --minutes 30
node se25123 pointstatus --id 4423864 --from 20260101 --to 20261231 --format json
```

## Swagger documentation

Once the backend is running, open:

[http://localhost:9876/api-docs](http://localhost:9876/api-docs)

Swagger is the easiest way to inspect the endpoints and try requests manually.

## Notes and current limitations

- the project currently does not include a real automated test suite
- `npm test` is still a placeholder script
- the backend assumes a local MySQL instance
- some workflows depend on having valid `pointid` values already present in the database

## Why this project is useful

This project is a good example of:

- REST API design with Express
- Sequelize model relationships
- database-backed endpoint design
- JSON/CSV response formatting
- developer tooling around an API, including Swagger, CLI, and TUI

## Author

Giorgio Ortona
