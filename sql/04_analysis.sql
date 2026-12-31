-- 1. Latest weeks: how did revenue and transactions move week on week?
SELECT * FROM weekly_summary ORDER BY week_start_date DESC LIMIT 5;

-- 2. Quarterly totals
SELECT qtr, SUM(revenue) AS revenue, SUM(transaction_count) AS transactions,
       ROUND(100.0 * AVG(is_delinquent::INT), 2) AS delinquency_pct
FROM card_customer GROUP BY qtr ORDER BY qtr;

-- 3. Segments side by side: revenue share, revenue per client and delinquency
SELECT s.segment, s.value, COUNT(*) AS clients,
       ROUND(SUM(revenue)) AS revenue,
       ROUND(100 * SUM(revenue) / SUM(SUM(revenue)) OVER (PARTITION BY s.segment), 1) AS revenue_share_pct,
       ROUND(AVG(revenue)) AS revenue_per_client,
       SUM(is_delinquent::INT) AS delinquent_clients,
       ROUND(100.0 * AVG(is_delinquent::INT), 2) AS delinquency_pct
FROM card_customer v
CROSS JOIN LATERAL (VALUES
    ('Card', v.card_category), ('State', v.state_cd), ('Gender', v.gender::TEXT),
    ('Age', v.age_group), ('Income', v.income_group), ('Job', v.customer_job),
    ('Expense type', v.expense_type), ('Payment method', v.use_chip)
) AS s (segment, value)
GROUP BY s.segment, s.value
ORDER BY s.segment, revenue DESC;

-- 4. How concentrated is revenue? Share earned from the top 10% of clients
WITH ranked AS (
    SELECT revenue, NTILE(10) OVER (ORDER BY revenue DESC) AS decile FROM card_customer
)
SELECT ROUND(100 * SUM(revenue) FILTER (WHERE decile = 1) / SUM(revenue), 1) AS top_10pct_share
FROM ranked;
