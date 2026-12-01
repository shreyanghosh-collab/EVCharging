-- Run in MySQL Workbench against the project's ev_charging database.
-- Required because booking payments are created before a ChargingSession exists.
USE ev_charging;

-- Make session_id nullable (safe to re-run).
SET @sql = (
  SELECT IF(IS_NULLABLE = 'NO',
    'ALTER TABLE payments MODIFY COLUMN session_id BIGINT NULL',
    'SELECT 1')
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'payments' AND COLUMN_NAME = 'session_id'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Add booking_id if the Hibernate schema update has not already created it.
SET @sql = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'payments' AND COLUMN_NAME = 'booking_id') = 0,
  'ALTER TABLE payments ADD COLUMN booking_id BIGINT NULL',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Ensure booking_id is unique (multiple NULL values are allowed by MySQL).
SET @sql = IF(
  (SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'payments' AND COLUMN_NAME = 'booking_id' AND NON_UNIQUE = 0) = 0,
  'CREATE UNIQUE INDEX uk_payments_booking_id ON payments (booking_id)',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Ensure booking_id references bookings.id.
SET @sql = IF(
  (SELECT COUNT(*) FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'payments' AND COLUMN_NAME = 'booking_id' AND REFERENCED_TABLE_NAME = 'bookings' AND REFERENCED_COLUMN_NAME = 'id') = 0,
  'ALTER TABLE payments ADD CONSTRAINT fk_payments_booking_id FOREIGN KEY (booking_id) REFERENCES bookings(id)',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
