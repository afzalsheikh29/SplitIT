-- src/database/seeds/001_demo_data.sql
-- Demo data for testing

-- Seed demo user
INSERT INTO users (email, password_hash, first_name, last_name)
VALUES ('demo@splitit.com', 'hash123', 'Demo', 'User')
ON CONFLICT (email) DO NOTHING;

-- Insert demo income source
WITH u AS (SELECT id FROM users WHERE email='demo@splitit.com')
INSERT INTO income_sources (user_id, source_name, source_type)
SELECT id, 'PayPal', 'paypal' FROM u
ON CONFLICT DO NOTHING;


-- Insert demo payment destination
WITH u AS (SELECT id FROM users WHERE email='demo@splitit.com')
INSERT INTO payment_destinations (user_id, destination_name, destination_type)
SELECT id, 'Savings Account', 'bank' FROM u
ON CONFLICT DO NOTHING;

-- Insert demo automation rule (Always send 25% to savings)
WITH u AS (SELECT id FROM users WHERE email='demo@splitit.com')
INSERT INTO trigger_rules (user_id, rule_name, scenario_type, is_enabled)
SELECT id, 'Always Send 25% to Savings', 1, true FROM u
ON CONFLICT DO NOTHING;

-- Link rule action
WITH
u AS (SELECT id AS uid FROM users WHERE email='demo@splitit.com'),
r AS (SELECT id AS rid FROM trigger_rules WHERE user_id=(SELECT uid FROM u) ORDER BY created_at DESC LIMIT 1),
d AS (SELECT id AS did FROM payment_destinations WHERE user_id=(SELECT uid FROM u) LIMIT 1)
INSERT INTO rule_actions (rule_id, destination_id, percentage_value, execution_order)
SELECT rid, did, 25.0, 0 FROM r,d
ON CONFLICT DO NOTHING;

-- Verification queries
SELECT 'Users' as table_name, COUNT(*) as count FROM users
UNION ALL
SELECT 'Income Sources', COUNT(*) FROM income_sources
UNION ALL
SELECT 'Payment Destinations', COUNT(*) FROM payment_destinations
UNION ALL
SELECT 'Automation Rules', COUNT(*) FROM trigger_rules
UNION ALL
SELECT 'Rule Actions', COUNT(*) FROM rule_actions;
