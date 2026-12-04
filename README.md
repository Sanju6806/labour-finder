# LabourFinder

Find carpenters, plumbers, electricians and other skilled workers near you, or register as a freelance labour.

## Architecture

```
React UI (Vite :5173 / nginx :3000)
   │  /api/users/**   ──►  user-service   :8081  ──► userdb
   │  /api/labours/** ──►  labour-service :8082  ──► labourdb
                              │      ▲
                              └──────┘  REST between services
```

| Service | Responsibility | Calls |
|---|---|---|
| **user-service** | User accounts (CUSTOMER / LABOUR) | labour-service: fetch profile for `/users/{id}/profile`, remove profile on user delete |
| **labour-service** | Labour profiles, work types, nearby search, demo data | user-service: find-or-create the LABOUR account on registration |

Each service owns its own database. The default profile uses file-based H2 (`./data/`), so no install is needed. The `postgres` profile uses PostgreSQL.

Nearby search uses an indexed latitude/longitude bounding box, then the exact haversine distance, sorted nearest first.

## Run locally (Java 17+, Maven, Node 18+)

```bash
cd user-service   && mvn spring-boot:run      # terminal 1
cd labour-service && mvn spring-boot:run      # terminal 2 (seeds 240 demo labours in 6 cities)
cd frontend && npm install && npm run dev     # terminal 3 -> http://localhost:5173
```

## Run with Docker (PostgreSQL)

```bash
docker compose up --build    # UI at http://localhost:3000
```

## API

Swagger UI: http://localhost:8081/swagger-ui.html and http://localhost:8082/swagger-ui.html

### labour-service `/api/labours`

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/labours?city&workType&available&minPrice&maxPrice&q&page&size&sort` | Paged search |
| GET | `/api/labours/{id}` | One labour |
| GET | `/api/labours/nearby?lat&lng&radiusKm&workType` | Labours near a point, nearest first (default 10 km, max 100) |
| GET | `/api/labours/work-types` | All work types |
| GET | `/api/labours/work-types/summary?lat&lng&radiusKm` or `?city` | Count per work type (e.g. Plumber 5, Carpenter 8) |
| GET | `/api/labours/work-types/{workType}?lat&lng&radiusKm` or `?city` | Labours of one work type |
| GET | `/api/labours/cities` | Cities with labours |
| GET | `/api/labours/by-user/{userId}` | Profile linked to a user account |
| POST | `/api/labours` | Register as labour (creates the user account in user-service) |
| PUT | `/api/labours/{id}` | Update profile |
| PATCH | `/api/labours/{id}/availability` | `{"available": false}` |
| DELETE | `/api/labours/{id}` and `/api/labours/by-user/{userId}` | Remove profile |

### user-service `/api/users`

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/users` | Register a user (CUSTOMER by default) |
| POST | `/api/users/labour-accounts` | Find or create a LABOUR account by email (used by labour-service) |
| GET | `/api/users?role=LABOUR` | List users |
| GET | `/api/users/{id}` | One user |
| GET | `/api/users/search?email=` | Find by email |
| GET | `/api/users/{id}/profile` | Account plus labour profile from labour-service |
| PUT | `/api/users/{id}` | Update |
| DELETE | `/api/users/{id}` | Delete (also removes the labour profile) |

Errors use one JSON shape everywhere: `{timestamp, status, error, message, path, fieldErrors}`. Status codes are 400 for validation, 404 for missing records, 409 for duplicates, and 503 when the other service is down.

## Tests

```bash
mvn test   # from the repo root, runs both services
```

## Known limitations

- There is no login or authentication yet. Any client can edit or delete a profile. Add Spring Security with JWT before going public.
- Registration is not a distributed transaction. If labour-service fails after user-service creates the account, the account remains with the LABOUR role, and retrying the registration reuses it.
- Seeded demo labours have no user account (`userId` is null).
- The UI uses OpenStreetMap Nominatim to turn coordinates into a place name and to geocode a typed city. This is best effort and meant for low volume only.
