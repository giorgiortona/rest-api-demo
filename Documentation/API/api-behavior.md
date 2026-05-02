# API Behavior & Test Scenarios

This document describes **positive and negative API behaviors**
based on real execution results.
All examples were tested using **Swagger UI**.

---

## 1. Positive Scenarios (Expected Success)

### ✅ Get an existing charging point
First retrieve a valid point id from the list endpoint, for example with:

```http
GET /points?status=available&format=json
```

Then query one of the returned ids.

**Request**
```http
GET /point/{existing-pointid}
```
**Response – 200 OK**
```json
{
  "pointid": "4423864",
  "lon": "23.52601035449219",
  "lat": "38.056599500755546",
  "status": "available",
  "cap": 22,
  "reservationendtime": "1970-01-01 00:00",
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
    "pointid": 4423864,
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
  "dbconnection": "mysql://root@localhost:3306/softeng2025",
  "n_charge_points": 1457,
  "n_charge_points_online": 145,
  "n_charge_points_offline": 1312
}
```
## 2. Negative Scenarios (Expected Errors)
### ❌ Requesting a non-existing resource
**Request**
```http
GET /point/999999999
```
**Response – 404 Not Found**
```json
{
  "call": "/api/point/999999999",
  "timeref": "2026-05-02 14:29",
  "originator": "::1",
  "return_code": 404,
  "error": "Point not found",
  "debuginfo": "pointid=999999999"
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
