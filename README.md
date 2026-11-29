# SOA-PROJECT-PS024-S09
# Fleet Management – React frontend

React + Vite frontend for the Fleet Management microservices. Every request goes
through the **API gateway (port 8080)**, which checks the JWT and load-balances
to the services registered in Eureka.

## Features

- **Login / Register** (roles: ADMIN, DISPATCHER, DRIVER). The JWT is kept in
  sessionStorage and sent as `Authorization: Bearer <token>`.
- **Dashboard**: counts by status, plus a **load-balancing test** that sends 20
  requests and shows how many each vehicle-service instance answered.
- **Vehicles**: create, list, edit (PUT), change status (PATCH), delete.
- **Trips**: schedule, start, complete, cancel.
- **Maintenance**: report an issue, start repair, resolve with notes, cancel.
- **"served by" badge** in the header: the vehicle-service port that answered
  the last request (from the `X-Instance-Port` response header).

## Run it

Prerequisites: Node.js 18+ and the backend running (MySQL, eureka-server,
auth/vehicle/trip/maintenance services, api-gateway).

```bash
npm install      # first time only
npm run dev      # opens on http://localhost:3000
```

Vite forwards every `/api/...` call to `http://localhost:8080` (see
`vite.config.js`), so there is no CORS setup to do.

To see load balancing, also start **vehicle-service-2 (port 8092)** in Spring
Tool Suite, then press **Run test** on the dashboard.

## Structure

```
src/
  api.js               fetch wrapper + endpoint helpers (token, errors, X-Instance-Port)
  App.jsx              session handling, header, navigation
  useFleetData.js      loads vehicles/trips/tickets; ignores stale responses
  components/          Modal, Toast, StatusTag
  pages/               Login, Dashboard, Vehicles, Trips, Maintenance
  styles.css
```
