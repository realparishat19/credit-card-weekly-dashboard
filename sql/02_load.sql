-- Run from the project root: psql -d credit_card -f sql/02_load.sql
SET datestyle TO 'ISO, DMY';   -- the CSV dates are DD-MM-YYYY
BEGIN;
TRUNCATE card_activity, customer;
\copy customer FROM 'data/customer.csv' WITH (FORMAT csv, HEADER, ENCODING 'UTF8')
\copy customer FROM 'data/cust_add.csv' WITH (FORMAT csv, HEADER, ENCODING 'UTF8')
\copy card_activity FROM 'data/credit_card.csv' WITH (FORMAT csv, HEADER, ENCODING 'UTF8')
\copy card_activity FROM 'data/cc_add.csv' WITH (FORMAT csv, HEADER, ENCODING 'UTF8')

-- Some text values carry trailing spaces (e.g. 'Chip ').
UPDATE card_activity SET use_chip = TRIM(use_chip), expense_type = TRIM(expense_type), card_category = TRIM(card_category);
COMMIT;
