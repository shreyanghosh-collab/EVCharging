PAYMENT FIX — READ BEFORE TESTING

What was wrong in the previously returned archive:
- The previous archive changed the UPI checkout UI and added the QR image.
- It did not change the booking-payment service code.
- Its SQL migration only made session_id nullable and relied on Hibernate to add booking_id. That is not a reliable migration for an already-created MySQL database.

Why booking checkout needs a database migration:
- A booking payment is recorded before a charging session exists.
- Therefore payments.session_id must be NULL for booking payments.
- The payments table must also contain booking_id referencing bookings.id.

Apply the migration:
1. Open MySQL Workbench and connect to the same MySQL server used by Spring Boot.
2. Open database/payment_booking_migration.sql from this project.
3. Execute the whole script against ev_charging.
4. Restart the Spring Boot backend (stop it fully, then run it again).
5. Restart the frontend and test a booking payment.

The migration is written to be re-runnable. It makes session_id nullable, adds booking_id if absent, ensures booking_id is unique, and adds its foreign key if absent.

If the payment still returns HTTP 500:
- The backend now logs the complete exception in the Spring Boot Run console under “Unhandled API exception”.
- The frontend shows the HTTP status and points to that console instead of silently presenting only the generic message.
- The remaining exception is the exact source of the failure; do not run random SQL changes without reading it.

UPI is demo-only: it displays a non-transactional QR and does not request a UPI ID or transfer money.
