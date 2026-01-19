# API Behavior & Test Scenarios

This document describes **positive and negative API behaviors**
based on real execution results.
All examples were tested using **Swagger UI**.

---

## 1. Positive Scenarios (Expected Success)

### ✅Get existing charging point
**Request**
```http
GET /point/1
```
**Response – 200 OK**
```json
{
  "providerName": "bestPowerGR",
  "pointid": 1,
  "lon": "23.848944",
  "lat": "37.99311",
  "status": "available",
  "cap": 22,
  "reservationendtime": "2026-01-18 23:31",
  "kwhprice": 0.59
}
```
### ✅ Filter charging points by status
**Request**
```http
GET /points?status=available&format=json
```
**Response – 200 OK**
```json
[
  {
    "providerName": "bestPowerGR",
    "pointid": 1,
    "status": "available",
    "cap": 22
  }
]
```
### ✅ API → Database healthcheck
**Request**
```http
GET /admin/healthcheck
```
**Response – 200 OK**
```json
{
  "status": "OK",
  "n_charge_points": 1,
  "n_charge_points_online": 1,
  "n_charge_points_offline": 0
}
```
## 2. Negative Scenarios (Expected Errors)
❌ Requesting non-existing resource
**Request**
```http
GET /point/15
```
**Response – 404 Not Found**
```json
{
  "call": "http://localhost:9876/point/15",
  "timeref": "2026-01-18 23:31",
  "originator": "::1",
  "return_code": 404,
  "error": "Point not found",
  "debuginfo": "pointid=15"
}
```
### ❌ Invalid parameter
**Request**
```http
GET /point/abc
```
**Response – 400 Bad Request**
```json
{
  "error": "Invalid point id"
}
```
### 3. Design Notes
Returning 404 for missing resources is an intentional design choice.

Empty but valid queries return 204 No Content.

All error responses follow the ErrorLog schema.

This ensures predictable API behavior and easier client integration.

### 4. Testing Method
All scenarios were tested using:

Swagger UI (/api-docs/)

A real MySQL database connection
