# SoftEng 2025 Erasmus – API Documentation (OpenAPI/Swagger)

## Swagger UI
- http://localhost:9876/api-docs

## Exported OpenAPI file
- `documentation/openapi.json`

## Output Formats
- Default API output: JSON
- CSV output supported via `?format=csv` on list endpoints

## Run backend
```bash
cd back-end
npm install
node server.js
```

## Environment (.env)
Create a `.env` file inside `back-end/`:

```env
PORT=9876
DB_HOST=localhost
DB_PORT=3306
DB_USER=softeng
DB_PASS=YOUR_PASSWORD
DB_NAME=softeng2025
```
## Baser URL 
- http://localhost:9876/api
