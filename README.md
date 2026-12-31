# Credit Card Weekly Dashboard (PostgreSQL + JavaScript)

Weekly view of card revenue, transactions and delinquency for 10,293 customers across 2023
(53 weeks, 667K transactions).

**Live dashboard:** https://realparishat19.github.io/credit-card-weekly-dashboard/

Filter by quarter, card, state, gender or income, and switch the charts between revenue,
transactions and delinquency rate. The page is plain HTML, CSS and JavaScript in `docs/`.

[![Dashboard showing totals, weekly revenue and revenue by segment](docs/dashboard.png)](https://realparishat19.github.io/credit-card-weekly-dashboard/)

## Key insights

- **High-income customers drive revenue.** They are 29% of customers and 53% of revenue.
- **Blue cards bring volume, Platinum brings value.** Blue earns 83.5% of revenue, but a Platinum customer brings in about 16.9K against 5.0K for Blue.
- **Three states dominate.** Texas, New York and California make up 69% of revenue.
- **Revenue is concentrated.** The top 10% of customers account for 29% of it.
- **Delinquency is 6.06% overall** and close to 6% on every card type. By job it ranges from 5.3% (businessmen) to 7.3% (government).
- **The last week of 2023 rose 28.8%** on the week before, while transactions rose 3.4%.

Revenue is transaction amount plus interest earned plus annual fees. Each customer appears in one week
only, so weekly changes compare different customers rather than the same customers over time.

## How it works

1. `sql/01_schema.sql` and `sql/02_load.sql` create the PostgreSQL tables and load the CSV files.
2. `sql/03_views.sql` joins customers to card activity and defines revenue, age groups and income groups.
3. `sql/04_analysis.sql` answers the business questions: weekly change, segments and concentration.
4. `sql/05_export_dashboard.sql` writes the data file that the dashboard filters and charts in the browser.

## Run it yourself

From the project folder, with PostgreSQL installed:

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
