# KaithariConnect

**A microservices-based platform connecting handloom weavers directly with buyers.**

"Kaithari" (கைத்தறி) means *handloom* in Tamil/Malayalam — the name reflects the project's domain: giving weavers a direct digital storefront instead of relying on middlemen.

---

## Architecture

```
                              ┌─────────────────┐
                              │  Eureka Server   │
                              │   (Registry)     │
                              │   :8761          │
                              └────────▲─────────┘
                                       │ register
                    ┌──────────────────┼──────────────────┬──────────────────┐
                    │                  │                  │                  │
            ┌───────┴──────┐  ┌────────┴───────┐  ┌───────┴───────┐  ┌───────┴───────┐
            │ User Service │  │ Product Service│  │ Order Service │  │Payment Service│
            │    :8081     │  │     :8082      │  │     :8083     │  │    :8084      │
            └──────────────┘  └────────────────┘  └───────▲───────┘  └───────▲───────┘
                    ▲                  ▲                  │ Feign            │ Feign
                    │                  └──────────────────┘                  │
                    │                  Feign (stock check/reduce)            │
                    │                                      └──────────────────┘
                    │                                    Feign (order status callback)
                    │
            ┌───────┴────────────────────────────────────────────────────┐
            │                      API Gateway (:8080)                    │
            │        JWT validation → routes to lb://SERVICE-NAME         │
            └───────────────────────────▲────────────────────────────────┘
                                         │
                                    React Frontend
                                    (to be added)
```

Each service owns its own MySQL schema (`kaithari_users`, `kaithari_products`, `kaithari_orders`, `kaithari_payments`) — no shared database, no cross-service foreign keys. Services reference each other only by ID (e.g. `Order.buyerId` → `User.id`) and resolve details via REST/Feign calls.

## Services

| Service | Port | Responsibility |
|---|---|---|
| **Eureka Server** | 8761 | Service registry — all services register here and discover each other by name |
| **API Gateway** | 8080 | Single entry point. Validates JWTs, routes requests, propagates identity via `X-User-Id` / `X-User-Role` headers |
| **User Service** | 8081 | Registration, login, JWT issuance, role-based access (`WEAVER`, `BUYER`, `ADMIN`) |
| **Product Service** | 8082 | Weaver product listings, stock management, category browsing |
| **Order Service** | 8083 | Order creation, lifecycle tracking, orchestrates stock checks (Feign → Product) and payment kickoff (Feign → Payment). Circuit breaker (Resilience4j) protects against Product Service outages |
| **Payment Service** | 8084 | Mock payment gateway — initiates and confirms payments, calls back into Order Service to update status |

## Order Lifecycle

```
CREATED → PAYMENT_PENDING → PAID → SHIPPED → DELIVERED
                          ↘ PAYMENT_FAILED
              (any state) ↘ CANCELLED
```

1. Buyer places order → Order Service validates stock + reduces it via Product Service (Feign)
2. Order Service calls Payment Service to initiate a mock payment session
3. Buyer confirms payment (simulated) → Payment Service calls back to Order Service → status becomes `PAID`
4. If payment fails or order is cancelled, stock is restored via Product Service

## Running Locally

### Prerequisites
- Docker & Docker Compose
- (For frontend dev with hot-reload instead of Docker) Node.js 18+

### Start everything (backend + frontend) with one command
```bash
docker-compose up --build
```

This builds and starts MySQL, Eureka, all four microservices, the API Gateway, **and** the frontend (built and served via nginx). First boot takes a few minutes — Maven dependency resolution per backend service, plus the frontend's `npm install`/`npm run build` inside its own build stage.

Once everything is healthy:
- **App:** http://localhost:5173
- **Eureka dashboard** (confirm all services registered): http://localhost:8761
- **API Gateway** (what the frontend talks to): http://localhost:8080

### Frontend dev mode (hot-reload, for active frontend development)
If you're actively editing frontend code, running it via Docker means rebuilding the image on every change — slow. Run the backend via Docker, but the frontend directly with Vite's dev server instead:
```bash
docker-compose up --build eureka-server api-gateway user-service product-service order-service payment-service mysql
```
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
This serves the frontend at http://localhost:5173 same as before, but with instant hot-reload on save instead of a full Docker rebuild.

### Sample flow (via API Gateway on :8080)

**1. Register a weaver**
```bash
curl -X POST http://localhost:8080/api/users/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Meena Weaver",
    "email": "meena@kaithari.com",
    "password": "pass1234",
    "role": "WEAVER",
    "weavingRegion": "Erode, Tamil Nadu"
  }'
```

**2. Login → get JWT**
```bash
curl -X POST http://localhost:8080/api/users/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"meena@kaithari.com","password":"pass1234"}'
```

**3. Create a product** (use the token from step 2)
```bash
curl -X POST http://localhost:8080/api/products \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Kanchipuram Silk Saree",
    "category": "SILK_SAREE",
    "weaveType": "Kanchipuram",
    "region": "Kanchipuram, Tamil Nadu",
    "price": 4500.00,
    "stockQuantity": 10
  }'
```

**4. Register + login as a buyer, then place an order**
```bash
curl -X POST http://localhost:8080/api/orders \
  -H "Authorization: Bearer <BUYER_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "items": [{"productId": 1, "quantity": 1}],
    "shippingAddress": "12 Anna Nagar, Tiruppur, Tamil Nadu"
  }'
```

**5. Confirm the mock payment**
```bash
curl -X POST http://localhost:8080/api/payments/1/confirm \
  -H "Authorization: Bearer <BUYER_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"method": "UPI", "success": true}'
```

## Tech Stack

- **Backend:** Java 17, Spring Boot 3.2, Spring Cloud 2023.0.1 (Gateway, Eureka, OpenFeign, Resilience4j)
- **Security:** JWT (jjwt), BCrypt password hashing, role-based access control
- **Data:** MySQL 8, Spring Data JPA/Hibernate
- **Containerization:** Docker, Docker Compose. Backend services build via a Maven multi-stage Dockerfile; the frontend builds via Node then serves the static bundle through nginx (multi-stage as well).

## Project Structure
```
kaithari-connect/
├── eureka-server/
├── api-gateway/
├── user-service/
├── product-service/
├── order-service/
├── payment-service/
├── docker-compose.yml
└── README.md
```

## Frontend

A React 18 + Vite single-page app in `frontend/`, split into two experiences behind one login:

- **Storefront** (`BUYER` role) — browse by category, product detail, cart (persisted to `localStorage`), checkout with a simulated payment gateway, order history with retry-payment support.
- **Weaver Dashboard** (`WEAVER` role) — stats overview (active/low-stock/out-of-stock), product listing table, add/edit listing form.

Design language: unbleached-cotton ivory background, indigo/maroon/mustard accents drawn from natural dye colors, a literal warp-weft crosshatch used as the section divider and loading indicator. Fraunces for display type, Work Sans for body, IBM Plex Mono for prices/order IDs/stock counts.

### Running the frontend
As of this version, `docker-compose up --build` from the project root builds and serves the frontend too (see "Running Locally" above) — this section is for the hot-reload dev workflow specifically:
```bash
cd frontend
cp .env.example .env   # points VITE_API_BASE_URL at the API Gateway (localhost:8080)
npm install
npm run dev             # http://localhost:5173
```

Requires the backend running first, since every page calls through the API Gateway at `:8080`.

### How it talks to the backend
- `src/api/axiosClient.js` — single axios instance, attaches the JWT (from `localStorage`) to every request, redirects to `/login` on a 401
- `AuthContext` — wraps register/login, stores `{ userId, fullName, role }` + the token
- `CartContext` — buyer's cart, held in `localStorage` (order-service takes cart items directly on checkout — there's no persistent cart endpoint in the backend)
- Checkout calls `POST /api/orders`, then fetches the payment record `payment-service` already created, and lets you simulate a gateway success/failure via `POST /api/payments/{id}/confirm` — mirroring the mock-gateway design in `payment-service`

### Project Structure
```
frontend/
├── src/
│   ├── api/            # axios client + per-service API calls
│   ├── context/         # AuthContext, CartContext
│   ├── components/      # Navbar, ProductCard, StatusBadge, WeaveDivider, LoadingWeave
│   └── pages/
│       ├── weaver/       # Weaver dashboard (layout, overview, product CRUD)
│       └── ...           # Storefront, cart, checkout, order pages
```


## Testing & Health Checks

Each business service has unit tests for its service layer (JUnit 5 + Mockito, no database required):
```bash
cd user-service && mvn test      # or product-service / order-service / payment-service
```

Every service also exposes `GET /actuator/health` (Spring Boot Actuator). `docker-compose.yml` uses this directly — each service's healthcheck hits its own `/actuator/health`, and dependent services wait on `condition: service_healthy` rather than just "container started."

## Roadmap
- [x] React frontend (weaver dashboard + buyer storefront)
- [ ] Kafka for async order/payment events (replace synchronous Feign callback)
- [ ] Spring Cloud Config Server for centralized configuration
- [ ] Kubernetes manifests + HPA
- [ ] Distributed tracing (Sleuth + Zipkin)
