# Bookstore backend API map

Source review date: 2026-11-26. This map reflects the Java controllers, DTOs, service implementations, Config Server Gateway configuration, and `docker-compose.yaml` in this repository. No backend changes are made by the frontend.

## Browser entry point and route limits

The frontend uses `VITE_API_BASE_URL` (default `http://localhost:8080`). Config Server's `configurations/API-gateway.yaml` routes `/v1/books/**` to `localhost:8081`, `/v1/orders/**`, `/v1/paymentmethods/**`, and `/v1/shippers/**` to `localhost:8083`, and `/v1/users/**` to `localhost:8082`, for a locally run backend. Gateway CORS allows the Vite origin `http://localhost:5173`. These Gateway configuration changes require restarting Config Server and API Gateway before they take effect.

Shared `/v1/info` and `/v1/java-version` paths have no explicit route; they collide across Book, Order, and User services. The UI leaves them disabled. A Gateway route change or unambiguous service-specific paths are required. The current Docker Compose deployment needs a running Docker Desktop engine and service-network-specific configuration; the local host routes above are for IDE/manual service runs.

The `year2` argument in `GET /v1/books/publicationyear/{year1}/{year2}` has no explicit `@PathVariable`; that endpoint needs a live route check before depending on it. The frontend does not rely on this search. No live backend was available during this implementation to verify routing at runtime.

## Book Service

Base controller path: `/v1/books`. `BookDto` response fields: `id`, `description`, `title`, `authors: string[]`, `isbn`, `genres: string[]`, `price`, `quantity`, `publicationYear`, `publisher`, `language`, `pages`.

| Method and path | Request | Response / behavior |
|---|---|---|
| `GET /v1/books` | none | `BookDto[]` |
| `GET /v1/books/{id}` | integer path ID | One `BookDto` |
| `POST /v1/books` | JSON `Book` entity (same catalog fields; no required ID) | `201`, `BookDto`; service checks nonblank title |
| `PUT /v1/books/{id}` | `BookDto` JSON | `BookDto`; service loads by DTO `id`, not path ID. Frontend sends matching IDs. Service does not update price (the price setter is commented out). |
| `DELETE /v1/books/{id}` | integer path ID | `204`; no body |
| `GET /v1/books/isbn/{isbn}` | ISBN substring | `BookDto[]` or service may return null on no matches |
| `GET /v1/books/lang/{language}` | language string | `BookDto[]` or null |
| `GET /v1/books/publisher/{publisher}` | publisher string | `BookDto[]` or null |
| `GET /v1/books/publicationyear/{year1}/{year2}` | integer years | `BookDto[]` or null; second path parameter lacks explicit annotation |

No server-side genre, price, sorting, or pagination endpoints were found. Catalog genre and sort operations use returned catalog data in the browser.

## Order Service

Base controller path: `/v1/orders`. `OrderDto`: `id`, `bookId: number[]`, `customerId`, `quantity: number[]`, `createdAt`, `updatedAt`, `totalAmount`, `shippingAt`, `status: {id,name}`, `shipper: {id,name}`, `paymentMethod: {id,name}`, `paid`, `discount`.

| Method and path | Request | Response / behavior |
|---|---|---|
| `GET /v1/orders` | none | `OrderDto[]`; no customer-owned list |
| `GET /v1/orders/{id}` | integer path ID | One `OrderDto` |
| `POST /v1/orders` | `OrderDto` JSON; book ID and quantity arrays must correspond; customer, payment method, and shipper required | `201`, created `OrderDto`; service obtains the total from catalog prices and returns it. It also decrements book quantities. |
| `PUT /v1/orders/{id}` | `OrderDto` JSON with nested status | `OrderDto` after transition rules; no delete/cancel-only endpoint |
| `GET /v1/paymentmethods` | none | `PaymentMethods[]` with `id`, `name`; explicitly routed through Gateway to Order Service |
| `GET /v1/shippers` | none | `Shipper[]` with `id`, `name`; explicitly routed through Gateway to Order Service |

Statuses initialized by the service: `PENDING`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELED`, `RETURNED`, `REFUNDED`, `ON_HOLD`, `COMPLETED`. `PUT` applies service transition rules. Refund/payment processing and inventory restocking are not implemented for these transitions; the order creation path does decrement catalog quantity. Do not interpret `paid` or a status as evidence of a payment transaction.

## User Service

Base path `/v1/users`; user response DTO has `id`, `name`, `email`, `phone`, `address`, `role`. Address has `streetAddress`, `city`, `state`, `postalCode`, `country`. Registration DTO adds `password` and `matchingPassword` and accepts the nested address and role.

| Method and path | Request | Response / behavior |
|---|---|---|
| `POST /v1/users/register` | `{name,email,password,matchingPassword,phone,address,role}` | `201`, `UserDto`; sends activation message through RabbitMQ |
| `GET /v1/users/verifyRegistration?token=...` | token query | `CustomResponse` |
| `GET /v1/users/resendVerificationToken?email=...` | email query | `CustomResponse`; sends new verification message |
| `GET /v1/users/newToken?token=...` | token query | `CustomResponse` verification result |
| `POST /v1/users/changePassword` | `{email,oldPassword,newPassword,matchingPassword}` | `CustomResponse` |
| `POST /v1/users/requestResetPassword` | `{email}` | `CustomResponse`; sends reset message |
| `POST /v1/users/resetPassword` | `{email,password,matchingPassword,token}` | `CustomResponse` |
| `GET /v1/users` | none | `UserDto[]` |
| `GET /v1/users/{id}` | numeric ID | One `UserDto` |
| `PUT /v1/users/{id}` | `UserDto` JSON | `UserDto`; implementation changes email and role only. Controller calls service update twice. |
| `DELETE /v1/users/{id}` | numeric ID | `204` |

`WebSecurityConfig` is entirely commented out. No login endpoint, active authentication, or endpoint authorization was found. Role/privilege models do not mean these endpoints enforce access controls. The frontend does not implement fake login, JWT, protected routes, or credential/token storage. Management UI is labeled as an unprotected operator feature. Password reset/change forms are not silently persisted; never log or store secret values.

## Service information, mail, and infrastructure

Book, Order, and User each expose `GET /v1/info` and `GET /v1/java-version` returning strings through their respective `InfoController`. These collide at identical Gateway paths and are not explicitly routed. Query only after Gateway routes are verified.

Mail Service exposes `POST /mail` with a `Mail` body, but its controller returns the literal `Success` and does not send the supplied message. Lifecycle mail is instead published by User Service through RabbitMQ. The frontend does not present `/mail` as a functioning email sender.

Docker Compose publishes Gateway 8080, Book 8081, User 8082, Order 8083, Config Server 8888, Eureka host port 8090, Mail 8885, RabbitMQ 5672/15672, Zipkin 9411, and database ports 3307/3308/3309. Infrastructure is displayed as configuration information, not probed health state.

## Known integration gaps

- Configure unambiguous service information routes if those screens should query `/v1/info` and `/v1/java-version`.
- Start Config Server and API Gateway after configuration edits; route changes are loaded by Gateway on startup.
- Annotate `year2` with `@PathVariable` and verify the publication-year route.
- Add login/session support and server-side authorization before exposing account or operator management publicly.
- Add payment processing, refund, and inventory-restock behavior if the product requires those actions.
- Fix User update to update once and define which profile fields can be changed; Book update path/DTO ID consistency and price support also need backend decisions.

