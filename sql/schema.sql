-- ============================================================
-- CAMBIO DE MODELO EN ESTAMPADO — Schema Supabase
-- Ejecutar en: Supabase → SQL Editor → New Query
-- ============================================================

-- Extensión UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Usuarios de la aplicación ────────────────────────────────
CREATE TABLE app_users (
  id           UUID    DEFAULT uuid_generate_v4() PRIMARY KEY,
  username     VARCHAR(50)  UNIQUE NOT NULL,
  password_hash TEXT         NOT NULL,
  name         VARCHAR(100),
  role         VARCHAR(20)  NOT NULL,
  active       BOOLEAN      DEFAULT true,
  created_at   TIMESTAMPTZ  DEFAULT NOW(),
  CONSTRAINT valid_role CHECK (role IN ('admin','produccion','tooling','tecnicos','qm','keyposition'))
);

-- ── Líneas de prensa ─────────────────────────────────────────
CREATE TABLE press_lines (
  id           VARCHAR(10)  PRIMARY KEY,
  name         VARCHAR(100) NOT NULL,
  tonnage      VARCHAR(20),
  current_part VARCHAR(50),
  status       VARCHAR(20)  DEFAULT 'running'
);

-- ── Plantillas de tareas (Admin las configura) ───────────────
CREATE TABLE task_templates (
  id             UUID    DEFAULT uuid_generate_v4() PRIMARY KEY,
  department     VARCHAR(20) NOT NULL,
  task           TEXT        NOT NULL,
  estimated_time INTEGER     NOT NULL DEFAULT 15,
  responsible    VARCHAR(100) DEFAULT '',
  order_index    INTEGER     DEFAULT 0,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT valid_dept CHECK (department IN ('tooling','tecnicos','qm','keyposition'))
);

-- ── Cambios de modelo ────────────────────────────────────────
CREATE TABLE changeovers (
  id          VARCHAR(20)  PRIMARY KEY,
  status      VARCHAR(20)  DEFAULT 'active',
  press_line  VARCHAR(10),
  start_time  BIGINT,
  end_time    BIGINT,
  total_time  BIGINT,
  model_out   JSONB,
  model_in    JSONB,
  departments JSONB        DEFAULT '{}',
  created_at  TIMESTAMPTZ  DEFAULT NOW(),
  CONSTRAINT valid_status CHECK (status IN ('active','completed','cancelled'))
);

-- ── Índices ──────────────────────────────────────────────────
CREATE INDEX idx_changeovers_status     ON changeovers(status);
CREATE INDEX idx_changeovers_created    ON changeovers(created_at DESC);
CREATE INDEX idx_task_templates_dept    ON task_templates(department);

-- ── Deshabilitar Row Level Security (app usa service_role) ───
ALTER TABLE app_users       DISABLE ROW LEVEL SECURITY;
ALTER TABLE press_lines     DISABLE ROW LEVEL SECURITY;
ALTER TABLE task_templates  DISABLE ROW LEVEL SECURITY;
ALTER TABLE changeovers     DISABLE ROW LEVEL SECURITY;

-- ── Datos iniciales: Líneas de prensa ───────────────────────
INSERT INTO press_lines (id, name, tonnage, current_part, status) VALUES
  ('L1', 'Línea de Prensa 1', '400T', '4A-2301-AA', 'running'),
  ('L2', 'Línea de Prensa 2', '250T', '7B-1105-BB', 'running');

-- ============================================================
-- NOTA: Los usuarios y plantillas se crean llamando a:
--   POST /api/setup    (solo la primera vez, desde el navegador)
-- ============================================================
