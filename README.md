# VoltWay — Electric Vehicle Charging Station System

A full-stack academic EV charging platform built from the supplied Spring Initializr project. The backend remains a Maven/Spring Boot application in `com.evcharging.EVCharging`; the React/Vite client lives in `frontend/`.

## Technology

- Java 17, Spring Boot 4.2.0, Spring Web MVC, Spring Data JPA, Spring Security
- MySQL 8+, Maven
- React 18, Vite, React Router, Axios, Lucide icons
- Stateless JWT authentication; BCrypt password hashing
- JPA schema generation (`ddl-auto=update`) for local development

## Implemented workflows

- Public active-station directory with name/location search and connector/price/power/availability filters, port-level connector and status inventory, average customer ratings, and distance sorting after customer location permission.
- Customer-only public registration and role-selected login (Customer / Station Owner / Administrator). Owner and administrator accounts are seeded from environment variables; neither role can register publicly.
- Admin dashboard metrics, user activation/suspension, station approval/rejection, session/payment/complaint/review views, complaint status and review moderation.
- Owner dashboard, owner-scoped station and port creation/update, port status, bookings/sessions/payments visibility, gross revenue, commission and estimated net income.
- Customer booking, overlap validation, cancellation policy, session start/end, energy/cost simulation, simulated payment and receipt/transaction history, reviews and complaints, profile and vehicle APIs.
- Responsive customer/owner/admin workspace and persistent light/dark theme with improved dark palette. Customer and public station discovery can request browser geolocation and recommend the closest station that has an available port.
- Global API error responses and role-protected REST routes.

## Financial rules

- Session energy is simulated as `port capacity in kW × elapsed hours`, rounded to 2 decimal places.
- Session amount is `energy in kWh × station price per kWh`.
- Payment records are simulated successful transactions; no card number, CVV, UPI PIN or wallet credential is collected.
- Platform commission is `paid session amount × PLATFORM_COMMISSION_RATE` (default example in `.env.example`: 10%).
- Owner estimated net income is `gross paid revenue − platform commission`. No expenses are subtracted because operating expenses are not modelled.
- Admin `revenue` is total successful payment volume, not platform commission income. `platformCommission` and `ownerEarnings` are reported separately.

## Important academic-demo limitations

Charging is a software simulation. There is no OCPP integration, physical charger telemetry, smart meter, real payment gateway, live map/geocoding, push notification provider, or actual vehicle charging control. The session energy calculation uses the port's configured kW capacity and elapsed time, not real battery telemetry. Payments are simulated and should not be used for real money.

## 1. MySQL setup

Start MySQL Server / MySQL Workbench and execute:

```sql
CREATE DATABASE ev_charging
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

The application uses Hibernate `update` for local development and creates/updates the tables on startup. MySQL credentials are supplied through environment variables.

## 2. Open backend in IntelliJ IDEA

1. Extract the project ZIP.
2. In IntelliJ IDEA choose **File → Open** and select the `EVCharging` folder containing `pom.xml`.
3. Set Project SDK and Maven importer JDK to Java 17 (or a compatible newer JDK).
4. Allow IntelliJ to import Maven dependencies.
5. Set the following environment variables in **Run → Edit Configurations → EvChargingApplication**:

```text
DB_URL=jdbc:mysql://localhost:3306/ev_charging?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
DB_USERNAME=root
DB_PASSWORD=your_mysql_password
JWT_SECRET=replace_with_a_random_secret_at_least_32_characters
ADMIN_EMAIL=admin@voltway.local
ADMIN_PASSWORD=VoltWayAdmin@2026
PLATFORM_COMMISSION_RATE=0.10
OWNER_EMAIL=owner@voltway.local
OWNER_PASSWORD=VoltWayOwner@2026
```

`JWT_SECRET` must be a long, random secret. Do not commit real credentials or secrets. `.env.example` is a template only; Spring Boot does not automatically load it. Add the values to IntelliJ's environment-variable field or your shell environment.

6. Run `EvChargingApplication`. The backend listens at `http://localhost:8080`.
7. On first startup, configured administrator and owner accounts are created if they do not already exist. Change the demo passwords before sharing or deploying the application.

Maven command-line alternative:

```bash
./mvnw spring-boot:run
```

## 3. Run the React frontend

Open a terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to `http://localhost:8080`. If your backend uses a different URL, set `VITE_API_URL` for the Vite process (for example `VITE_API_URL=http://localhost:8080/api`).

Production frontend build:

```bash
npm run build
```

## 4. First-time user setup

- Customer: select **Register** and create an account. Customer accounts can log in immediately.
- Station owner and Administrator: choose the corresponding account category on the login screen and use the configured/seeded credentials below. Public registration is not available for these roles.

### Local demo credentials

These defaults are intended only for a local academic demo. Change both passwords and the JWT secret before sharing or deploying the application.

| Login category | Email | Password |
|---|---|---|
| Administrator | `admin@voltway.local` | `VoltWayAdmin@2026` |
| Station owner | `owner@voltway.local` | `VoltWayOwner@2026` |

### Demo station records

On an empty database, startup creates four clearly described sample VoltWay station listings around Kolkata, each with multiple connector ports and a mix of available, occupied, and out-of-service states. These are fictional demo records, not a verified real-world charging network. Existing station records are never overwritten. Real locations, ratings and live availability must be entered/verified by the operator.

Browser location is optional. Customers must explicitly grant location permission; if they decline, stations remain sorted by rating. The distance estimate uses the station latitude/longitude stored in the database. This browser feature works on localhost and HTTPS origins.

## API outline

| Area | Base path | Access |
|---|---|---|
| Authentication | `/api/auth` | Public |
| Station browse/details | `/api/public/stations` | Public |
| Admin management | `/api/admin` | ADMIN |
| Owner stations/ports/bookings/sessions/payments | `/api/owner` | OWNER |
| Customer profile/vehicles/bookings/sessions/payments/reviews/complaints | `/api/customer` | CUSTOMER |

All protected requests use `Authorization: Bearer <JWT>`. The frontend stores the JWT in `localStorage` for this local academic application. For production, prefer secure, HttpOnly cookies and a stricter deployment-specific CORS/CSRF strategy.

## Tests and build verification

Run backend tests with `./mvnw test` and frontend production build with `cd frontend && npm run build`. The test profile uses an in-memory H2 database; the normal application profile uses MySQL.

The source package has not been runtime-verified in this execution environment because Maven wrapper distribution/dependency downloads were unavailable. Run the commands above in an environment with Maven Central access before submission. Do not treat a successful file generation as proof of a successful build.


## Demo payments and PDF invoices

Customer booking checkout now opens a VoltWay test-mode payment screen with UPI, debit/credit card, and cash-at-station options. UPI/card are simulated only (no Razorpay account, bank, or real payment API is connected). Cash bookings are recorded as `PENDING` and their PDF invoice is marked `PAYMENT DUE (CASH)`; UPI/card demo payments are recorded as `SUCCESS`.

A PDF invoice is downloaded after checkout and can be downloaded again from **My bookings**. The backend invoice endpoint is `GET /api/customer/payments/{paymentId}/invoice`.

### Existing database upgrade

If you already have a `payments` table from an earlier version, run `database/payment_booking_migration.sql` once against `ev_charging` before testing booking payments. Hibernate creates the new `booking_id` relationship on startup; the migration makes the old `session_id` column nullable so booking payments can be stored. Do not drop your existing tables.


## Payment checkout (academic demo)

The checkout is deliberately simulated: it does not connect to UPI, a bank, a card network, or a payment gateway. The UPI option displays `frontend/public/demo-upi-qr.png`; scanning it shows a demo-only message and cannot initiate a money transfer. Click **Simulate payment** in the application to record the demo result.

### One-time database migration for existing installations

If you already created the `ev_charging` database before using booking payments, run the following in MySQL Workbench (select the `ev_charging` connection and execute the script):

```sql
USE ev_charging;
ALTER TABLE payments MODIFY COLUMN session_id BIGINT NULL;
```

This is required because a booking can be paid before a charging session exists, so its payment row must allow `session_id = NULL`. The application maps `booking_id` as an optional one-to-one relationship; Hibernate's `ddl-auto=update` creates that column/constraint when the application starts. Back up your database before applying schema changes.

After running the migration, restart the Spring Boot backend and retry the payment.
