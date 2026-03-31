-- Shipping Container Tracker — PostgreSQL Schema

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Status enum
DO $$ BEGIN
  CREATE TYPE container_status AS ENUM (
    'Booked',
    'In Transit',
    'At Port',
    'Delivered',
    'Delayed'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Main table
CREATE TABLE IF NOT EXISTS containers (
  id                 UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  container_number   VARCHAR(20)   UNIQUE NOT NULL,
  carrier            VARCHAR(100),
  origin_port        VARCHAR(100),
  destination_port   VARCHAR(100),
  etd                DATE,                          -- estimated time of departure
  eta                DATE,                          -- estimated time of arrival
  atd                DATE,                          -- actual departure (nullable)
  ata                DATE,                          -- actual arrival (nullable)
  status             container_status NOT NULL DEFAULT 'Booked',
  cargo_description  TEXT,
  notes              TEXT,
  created_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_containers_updated_at ON containers;
CREATE TRIGGER trg_containers_updated_at
  BEFORE UPDATE ON containers
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ─────────────────────────────────────────────
-- Seed data (5 realistic containers)
-- ─────────────────────────────────────────────
INSERT INTO containers
  (container_number, carrier, origin_port, destination_port, etd, eta, atd, ata, status, cargo_description, notes)
VALUES
  (
    'MSCU1234567', 'MSC', 'Shanghai (CNSHA)', 'Los Angeles (USLAX)',
    '2026-03-10', '2026-04-02', '2026-03-11', NULL,
    'In Transit',
    'Consumer electronics — 1,200 cartons',
    'Refrigerated section not required.'
  ),
  (
    'EVGU8876543', 'Evergreen', 'Busan (KRPUS)', 'Rotterdam (NLRTM)',
    '2026-03-05', '2026-03-28', '2026-03-05', '2026-03-27',
    'Delivered',
    'Automotive parts — 340 pallets',
    'Delivered ahead of schedule.'
  ),
  (
    'CMAU4459821', 'CMA CGM', 'Singapore (SGSIN)', 'Hamburg (DEHAM)',
    '2026-03-18', '2026-04-12', NULL, NULL,
    'Booked',
    'Textiles and apparel — 800 units',
    'Cargo inspection required at origin.'
  ),
  (
    'HLCU7730012', 'Hapag-Lloyd', 'Felixstowe (GBFXT)', 'New York (USNYC)',
    '2026-02-20', '2026-03-15', '2026-02-21', NULL,
    'Delayed',
    'Machinery components — 60 crates',
    'Port congestion at destination. ETA revised to 2026-04-05.'
  ),
  (
    'COSU9901234', 'COSCO', 'Guangzhou (CNGZH)', 'Durban (ZADUR)',
    '2026-03-22', '2026-04-25', NULL, NULL,
    'At Port',
    'Chemical raw materials — ISO tanks',
    'Hazmat declaration filed. Awaiting customs clearance at origin.'
  )
ON CONFLICT (container_number) DO NOTHING;
