-- ============================================
-- SPLITIT SAAS - CORE DATABASE SCHEMA
-- ============================================

-- Enable UUID extension (once per DB)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABLE: users
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email             VARCHAR(255) NOT NULL UNIQUE,
    password_hash     VARCHAR(255) NOT NULL,
    first_name        VARCHAR(100),
    last_name         VARCHAR(100),
    subscription_tier VARCHAR(50) DEFAULT 'free',
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);

-- ============================================
-- TABLE: income_sources
-- (master list of user income sources)
-- ============================================
CREATE TABLE IF NOT EXISTS income_sources (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID NOT NULL,
    source_name VARCHAR(100) NOT NULL,
    source_type VARCHAR(50),
    is_active   BOOLEAN DEFAULT true,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT income_sources_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- TABLE: income_events
-- (X triggers – each income transaction)
-- ============================================
CREATE TABLE IF NOT EXISTS income_events (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id           UUID NOT NULL,
    source_id         UUID,
    amount            NUMERIC(15,2) NOT NULL,
    category          VARCHAR(100),
    description       TEXT,
    status            VARCHAR(50) DEFAULT 'received',
    matched_rule_id   UUID,
    source_name       VARCHAR(255),
    transaction_count INTEGER DEFAULT 0,
    total_distributed NUMERIC(15,2) DEFAULT 0.00,
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT income_events_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT income_events_source_id_fkey
      FOREIGN KEY (source_id) REFERENCES income_sources(id) ON DELETE NO ACTION
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_income_events_user_id    ON income_events(user_id);
CREATE INDEX IF NOT EXISTS idx_income_events_created_at ON income_events(created_at);
CREATE INDEX IF NOT EXISTS idx_income_events_status     ON income_events(status);

-- ============================================
-- TABLE: payment_destinations
-- (Y destinations – bank, tax, savings, etc.)
-- ============================================
CREATE TABLE IF NOT EXISTS payment_destinations (
    id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id          UUID NOT NULL,
    destination_name VARCHAR(100) NOT NULL,
    destination_type VARCHAR(50),
    is_active        BOOLEAN DEFAULT true,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT payment_destinations_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_payment_destinations_user_id
  ON payment_destinations(user_id);

-- ============================================
-- TABLE: expense_events
-- (Y actions – expense events created manually or by rules)
-- ============================================
CREATE TABLE IF NOT EXISTS expense_events (
    id                     UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id                UUID NOT NULL,
    source_id              UUID,
    amount_spent           NUMERIC(15,2) NOT NULL,
    expense_category       VARCHAR(100),
    description            TEXT,
    payment_destination_id UUID,
    created_at             TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT expense_events_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT expense_events_source_id_fkey
      FOREIGN KEY (source_id) REFERENCES income_events(id) ON DELETE SET NULL,
    CONSTRAINT expense_events_payment_destination_id_fkey
      FOREIGN KEY (payment_destination_id) REFERENCES payment_destinations(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_expense_events_user_id
  ON expense_events(user_id);
CREATE INDEX IF NOT EXISTS idx_expense_events_created_at
  ON expense_events(created_at);

-- ============================================
-- TABLE: trigger_rules
-- (IF conditions / scenarios)
-- ============================================
CREATE TABLE IF NOT EXISTS trigger_rules (
    id                 UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id            UUID NOT NULL,
    rule_name          VARCHAR(150) NOT NULL,
    scenario_type      INTEGER NOT NULL,        -- 1..7
    threshold_value    NUMERIC(15,2),
    threshold_value_max NUMERIC(15,2),
    execution_mode     VARCHAR(50) DEFAULT 'immediate',  -- immediate|scheduled
    scheduled_date     DATE,
    is_active          BOOLEAN DEFAULT true,
    created_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT trigger_rules_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT trigger_rules_valid_scenario
      CHECK (scenario_type BETWEEN 1 AND 7),
    CONSTRAINT trigger_rules_valid_exec_mode
      CHECK (execution_mode IN ('immediate', 'scheduled')),
    CONSTRAINT trigger_rules_threshold_range
      CHECK (threshold_value_max IS NULL OR threshold_value_max > threshold_value)
);

CREATE INDEX IF NOT EXISTS idx_trigger_rules_user_id
  ON trigger_rules(user_id);
CREATE INDEX IF NOT EXISTS idx_trigger_rules_active
  ON trigger_rules(is_active);

-- Link back from income_events.matched_rule_id → trigger_rules.id
ALTER TABLE income_events
  ADD CONSTRAINT income_events_matched_rule_id_fkey
  FOREIGN KEY (matched_rule_id) REFERENCES trigger_rules(id) ON DELETE NO ACTION;

-- ============================================
-- TABLE: rule_actions
-- (THEN actions – what to do when rule fires)
-- ============================================
CREATE TABLE IF NOT EXISTS rule_actions (
    id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rule_id        UUID NOT NULL,
    destination_id UUID,
    action_type    VARCHAR(50) NOT NULL,       -- transfer|payment|allocation
    amount_type    VARCHAR(50) NOT NULL,       -- fixed|percentage
    amount_value   NUMERIC(15,2) NOT NULL,     -- amount or percentage
    execution_order INTEGER DEFAULT 0,
    is_active      BOOLEAN DEFAULT true,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT rule_actions_rule_id_fkey
      FOREIGN KEY (rule_id) REFERENCES trigger_rules(id) ON DELETE CASCADE,
    CONSTRAINT rule_actions_destination_id_fkey
      FOREIGN KEY (destination_id) REFERENCES payment_destinations(id) ON DELETE SET NULL,
    CONSTRAINT rule_actions_valid_action_type
      CHECK (action_type IN ('transfer', 'payment', 'allocation')),
    CONSTRAINT rule_actions_valid_amount_type
      CHECK (amount_type IN ('fixed', 'percentage')),
    CONSTRAINT rule_actions_positive_amount
      CHECK (amount_value > 0),
    CONSTRAINT rule_actions_percent_range
      CHECK (amount_type <> 'percentage' OR (amount_value > 0 AND amount_value <= 100))
);

CREATE INDEX IF NOT EXISTS idx_rule_actions_rule_id
  ON rule_actions(rule_id);
CREATE INDEX IF NOT EXISTS idx_rule_actions_destination_id
  ON rule_actions(destination_id);

-- ============================================
-- TABLE: transactions
-- (audit log of executed actions)
-- ============================================
CREATE TABLE IF NOT EXISTS transactions (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL,
    income_event_id UUID,
    destination_id  UUID,
    action_id       UUID,
    amount_original NUMERIC(15,2),
    amount_final    NUMERIC(15,2),
    status          VARCHAR(50) DEFAULT 'pending',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT transactions_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT transactions_income_event_id_fkey
      FOREIGN KEY (income_event_id) REFERENCES income_events(id) ON DELETE NO ACTION,
    CONSTRAINT transactions_destination_id_fkey
      FOREIGN KEY (destination_id) REFERENCES payment_destinations(id) ON DELETE NO ACTION,
    CONSTRAINT transactions_action_id_fkey
      FOREIGN KEY (action_id) REFERENCES rule_actions(id) ON DELETE NO ACTION
);

CREATE INDEX IF NOT EXISTS idx_transactions_user_id
  ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at
  ON transactions(created_at);


CREATE TABLE IF NOT EXISTS income_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  source_id UUID,
  amount DECIMAL NOT NULL,
  category VARCHAR,
  status VARCHAR DEFAULT 'received',
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS income_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  source_name VARCHAR NOT NULL,
  source_type VARCHAR,
  is_active BOOL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_income_events_user_id ON income_events(user_id);
