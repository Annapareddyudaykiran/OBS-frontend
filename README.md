# BookHaven frontend

Responsive React, TypeScript, and Vite bookstore client with the “The Reading List” editorial direction. The original static prototype was preserved under `prototype/`; the live Vite app starts at `index.html`.

## Run locally

1. Install Node.js (npm is included).
2. From this folder, run `npm install`.
3. Copy `.env.example` to `.env` if you need a different API endpoint. By default, the app calls `http://localhost:8080` (the API Gateway).
4. Start the frontend with `npm run dev`.
5. Start the backend using the repository's Docker Compose setup. The Gateway is published at port `8080`; checkout requires the Order Service and its payment/shipper routes through the Gateway.

Run `npm run build` for the TypeScript and production build check.

## Included screens

- Home / Reading List, searchable catalog, genre filters, client-side sorting, book details, and stock-aware bag.
- Checkout sends aligned book ID and quantity arrays, payment/shipper objects returned by the API, and displays the total returned by Order Service. Checkout remains disabled unless payment and shipper routes are reachable.
- Order list, ID lookup, client-side customer ID filter, order detail/status update.
- Registration, email verification/resend, account lookup, password change, and password reset request/completion. No passwords, reset tokens, or verification tokens are persisted in browser storage.
- Book CRUD and member CRUD tools, clearly labeled as unprotected operator features.
- Infrastructure notes and disabled service-info query until Gateway routes are verified.

## Backend map

See [`docs/backend-api-map.md`](../docs/backend-api-map.md) for source-verified methods, payloads, response shapes, Gateway routing, and gaps. No backend code is changed by this frontend.

