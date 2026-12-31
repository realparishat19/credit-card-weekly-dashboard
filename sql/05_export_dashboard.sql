-- Writes the data file the web dashboard reads. One array per customer, no client numbers.
-- Run from the project root: psql -d credit_card -At -f sql/05_export_dashboard.sql -o docs/data.js
SELECT 'window.CARD_DATA = {"fields":["week","card","state","gender","age","income","job","expense","revenue","amount","interest","transactions","delinquent"],"rows":['
       || string_agg(json_build_array(week_start_date, card_category, state_cd, gender, age_group,
                                      income_group, customer_job, expense_type, revenue, transaction_amount,
                                      interest_earned, transaction_count, is_delinquent::INT)::TEXT,
                     E',\n' ORDER BY week_start_date, client_num)
       || ']};'
FROM card_customer;
