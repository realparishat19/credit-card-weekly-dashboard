# Credit Card Weekly Dashboard (PostgreSQL + Power BI)

Weekly view of card revenue, transactions and delinquency for 10,293 customers across 2023
(53 weeks, 667K transactions).

## Load the data

```bash
createdb credit_card
psql -d credit_card -f sql/01_schema.sql
psql -d credit_card -f sql/02_load.sql
psql -d credit_card -f sql/03_views.sql
psql -d credit_card -f sql/04_analysis.sql
```

## Credits

Dataset and project idea: Rishabh Mishra's public
[Credit Card Financial Dashboard](https://github.com/rishabhnmishra/Credit_Card_Financial_Dashboard) tutorial.
