-- Views the dashboard export and analysis read from, so revenue and the groupings are defined once.
DROP VIEW IF EXISTS weekly_summary, card_customer;

CREATE VIEW card_customer AS
SELECT a.*,
       a.annual_fees + a.transaction_amount + a.interest_earned AS revenue,
       c.customer_age, c.gender, c.education_level, c.marital_status, c.dependent_count,
       c.state_cd, c.customer_job, c.income, c.satisfaction_score,
       CASE WHEN c.customer_age < 30 THEN 'Under 30'
            WHEN c.customer_age < 40 THEN '30-39'
            WHEN c.customer_age < 50 THEN '40-49'
            WHEN c.customer_age < 60 THEN '50-59'
            ELSE '60+' END AS age_group,
       CASE WHEN c.income < 35000 THEN 'Low'
            WHEN c.income < 70000 THEN 'Mid'
            ELSE 'High' END AS income_group
FROM card_activity a
JOIN customer c USING (client_num);

CREATE VIEW weekly_summary AS
WITH w AS (
    SELECT week_start_date,
           COUNT(*)                AS clients,
           SUM(revenue)            AS revenue,
           SUM(transaction_amount) AS transaction_amount,
           SUM(transaction_count)  AS transactions,
           ROUND(100.0 * AVG(is_delinquent::INT), 2) AS delinquency_pct
    FROM card_customer
    GROUP BY week_start_date
)
SELECT *,
       ROUND(100.0 * (revenue / LAG(revenue) OVER o - 1), 1) AS revenue_wow_pct,
       ROUND(100.0 * (transaction_amount::NUMERIC / LAG(transaction_amount) OVER o - 1), 1) AS amount_wow_pct,
       ROUND(100.0 * (transactions::NUMERIC / LAG(transactions) OVER o - 1), 1) AS transactions_wow_pct
FROM w
WINDOW o AS (ORDER BY week_start_date);
