# Notification System

A small full-stack notification application with:

- a React frontend for browsing notifications
- an Express backend that proxies the notification and logging APIs
- a shared logging middleware
- a priority inbox that ranks `Placement > Result > Event`

## Screenshots

### All Notifications

![All notifications view](assts/All.png)

### Priority Inbox

![Priority inbox view](assts/priority.png)

## Project structure

```text
logging_middleware/     shared logging helper
notification_app_be/    backend API
notification_app_fe/    frontend UI
assts/                  screenshots used in this README
```

## Run locally

### Backend

```bash
cd notification_app_be
npm install
npm start
```

### Frontend

```bash
cd notification_app_fe
npm install
npm run dev
```

The frontend expects the backend at `http://localhost:5000`.

## Design notes

See [`notification_system_design.md`](notification_system_design.md) for the staged architecture, API contract, scaling notes, and priority strategy.
