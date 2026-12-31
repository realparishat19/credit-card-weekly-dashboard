-- Raw tables mirror the CSV files; types and rules are applied in 02_load.sql.
DROP TABLE IF EXISTS card_activity, customer CASCADE;

CREATE TABLE customer (
    client_num         BIGINT PRIMARY KEY,
    customer_age       INT  CHECK (customer_age BETWEEN 18 AND 110),
    gender             CHAR(1),
    dependent_count    INT,
    education_level    TEXT,
    marital_status     TEXT,
    state_cd           CHAR(2),
    zipcode            TEXT,
    car_owner          BOOLEAN,
    house_owner        BOOLEAN,
    personal_loan      BOOLEAN,
    contact            TEXT,
    customer_job       TEXT,
    income             INT,
    satisfaction_score INT  CHECK (satisfaction_score BETWEEN 1 AND 5)
);

-- One row per client: their card and its activity for the week they appear in.
CREATE TABLE card_activity (
    client_num         BIGINT PRIMARY KEY REFERENCES customer (client_num),
    card_category      TEXT,
    annual_fees        INT,
    activated_30_days  BOOLEAN,
    acquisition_cost   INT,
    week_start_date    DATE NOT NULL,
    week_num           TEXT,
    qtr                TEXT,
    current_year       INT,
    credit_limit       NUMERIC(10,2),
    revolving_balance  INT,
    transaction_amount INT,
    transaction_count  INT,
    utilization_ratio  NUMERIC(5,3),
    use_chip           TEXT,
    expense_type       TEXT,
    interest_earned    NUMERIC(10,2),
    is_delinquent      BOOLEAN
);
CREATE INDEX ON card_activity (week_start_date);
