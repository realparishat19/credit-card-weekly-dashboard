# Credit Card Weekly Dashboard (PostgreSQL + JavaScript)

Weekly view of card revenue, transactions and delinquency for 10,293 customers across 2023
(53 weeks, 667K transactions).

**Live dashboard:** https://realparishat19.github.io/credit-card-weekly-dashboard/

Filter by quarter, card, state, gender or income, and switch the charts between revenue,
transactions and delinquency rate. The page is plain HTML, CSS and JavaScript in `docs/`.

## Load the data

```bash
createdb credit_card
psql -d credit_card -f sql/01_schema.sql
psql -d credit_card -f sql/02_load.sql
psql -d credit_card -f sql/03_views.sql
psql -d credit_card -f sql/04_analysis.sql
psql -d credit_card -At -f sql/05_export_dashboard.sql -o docs/data.js
```

## Credits

Dataset and project idea: Rishabh Mishra's public
[Credit Card Financial Dashboard](https://github.com/rishabhnmishra/Credit_Card_Financial_Dashboard) tutorial.
