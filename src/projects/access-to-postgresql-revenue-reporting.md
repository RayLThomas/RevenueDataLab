---
title: "Modernizing legacy revenue reporting with PostgreSQL and Python"
description: "Building an automated revenue reporting system to replace a legacy Microsoft Access and Excel process. The project brings together historical data migration, database design, transaction processing, customer enrichment, data validation, and automated reporting through Google Sheets."
date: 2026-12-09
status: "In progress"
technologies:
  - "Microsoft Access"
  - "PostgreSQL"
  - "SQL"
  - "Python"
  - "pandas"
  - "Psycopg"
  - "Google Sheets API"
  - "Google Cloud"
  - "Git"
featured: true
image: /images/projects/access-to-postgresql-revenue-reporting.webp
imageAlt: "Small teal and amber crystals between faceted blue and violet slabs."
sectionLabels:
  the-reporting-problem: "Reporting problem"
  migrating-and-restructuring-the-historical-data: "Historical migration"
  establishing-customer-identity-across-brands: "Customer identity"
  building-the-transaction-import-process: "Transaction imports"
  accounting-for-revised-financial-exports: "Revised exports"
  adding-validation-and-import-history: "Import validation"
  combining-historical-and-transactional-revenue-with-sql: "Monthly revenue"
  enriching-the-financial-data-with-customer-information: "Customer enrichment"
  building-the-rolling-revenue-report: "Rolling report"
  a-reporting-discrepancy-that-exposed-a-problem-with-the-date-range: "Date range error"
  connecting-postgresql-to-google-sheets: "Google Sheets"
  connecting-the-individual-processes: "System components"
  making-the-system-maintainable: "Maintainability"
  current-results: "Current results"
  what-i-would-apply-to-similar-projects: "Lessons learned"
---

## The reporting problem

The existing revenue reporting process relied on a Microsoft Access database containing several years of historical revenue across multiple brands. Separate spreadsheets were used to distribute month-to-date and trailing twelve-month revenue reports to go-to-market teams.

I wanted to consolidate these into a single reporting system that could provide historical revenue, incorporate new financial data, and give teams the ability to analyze revenue by customer, brand, sales representative, and other business segments.

The reporting requirements themselves were fairly straightforward. Getting the data into a condition where those requirements could be met consistently was a different matter.

The historical and incoming data had different structures. Customer identifiers were not globally unique, brand names differed between source systems, and much of the information needed to segment customers wasn't part of the financial data. There also needed to be a way to process revised financial exports without duplicating revenue that had already been imported.

Moving the data out of Access was only the first part of the project.

## Migrating and restructuring the historical data

I started by establishing a local PostgreSQL database and migrating the historical revenue out of Microsoft Access.

One of the first architectural decisions concerned data granularity. Much of the historical revenue was already summarized by customer and month. The incoming financial data, however, could contain individual transactions.

Rather than forcing both sources into the same storage structure, I designed the database to accommodate both.

The historical data is stored at the customer-month level. The following is a fictional example of what those records look like:

<div class="articleTableScroll" tabindex="0" role="group" aria-labelledby="reporting-table-historical-revenue">
<table class="articleTable">
  <caption id="reporting-table-historical-revenue">Historical revenue by customer and month</caption>
  <thead>
    <tr>
      <th scope="col">Brand</th>
      <th scope="col">Customer ID</th>
      <th scope="col">Customer name</th>
      <th scope="col">Revenue month</th>
      <th scope="col" class="articleTableNumber">Revenue</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Atlas</td>
      <td>1001</td>
      <td>Summit Financial</td>
      <td>Sep 2026</td>
      <td class="articleTableNumber">$8,400</td>
    </tr>
    <tr>
      <td>Atlas</td>
      <td>1001</td>
      <td>Summit Financial</td>
      <td>Oct 2026</td>
      <td class="articleTableNumber">$9,200</td>
    </tr>
    <tr>
      <td>Meridian</td>
      <td>1001</td>
      <td>Oakwood Media</td>
      <td>Oct 2026</td>
      <td class="articleTableNumber">$4,800</td>
    </tr>
  </tbody>
</table>
</div>

There are several years of these records, covering thousands of customers across multiple brands.

The migration also established a financial baseline against which subsequent changes could be evaluated. Before introducing new revenue or reporting calculations, I needed to know that the revenue stored in PostgreSQL agreed with the historical source.

I organized the database within a dedicated revenue schema, separating the underlying data tables from the SQL views that would eventually be used for reporting.

This distinction became increasingly useful as the reporting requirements expanded. I could change how the data was aggregated or presented without having to restructure the historical records.

## Establishing customer identity across brands

During the project, we had to account for the fact that customer IDs could be repeated across brands.

Consider the following records:

<div class="articleTableScroll" tabindex="0" role="group" aria-labelledby="reporting-table-shared-customer-id">
<table class="articleTable">
  <caption id="reporting-table-shared-customer-id">Customer ID shared across brands</caption>
  <thead>
    <tr>
      <th scope="col">Brand</th>
      <th scope="col">Customer ID</th>
      <th scope="col">Customer name</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Atlas</td>
      <td>1001</td>
      <td>Summit Financial</td>
    </tr>
    <tr>
      <td>Meridian</td>
      <td>1001</td>
      <td>Oakwood Media</td>
    </tr>
  </tbody>
</table>
</div>

These are two different customers. If I were to aggregate revenue or join customer information using the customer ID alone, I could inadvertently combine their records.

The solution was to use a composite key consisting of the brand and customer ID.

<div class="articleTableScroll" tabindex="0" role="group" aria-labelledby="reporting-table-composite-ids">
<table class="articleTable">
  <caption id="reporting-table-composite-ids">Composite customer identifiers</caption>
  <thead>
    <tr>
      <th scope="col">Brand</th>
      <th scope="col">Customer ID</th>
      <th scope="col">Composite identifier</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Atlas</td>
      <td>1001</td>
      <td>ATLAS-1001</td>
    </tr>
    <tr>
      <td>Meridian</td>
      <td>1001</td>
      <td>MERIDIAN-1001</td>
    </tr>
  </tbody>
</table>
</div>

This combination is used throughout the reporting process, including revenue aggregation and the association of supplemental customer information.

There was another complication, though. The brand values themselves were not consistent across the source systems.

A financial export might identify a brand using an abbreviated internal code, whereas the historical database used its full name.

For example:

<div class="articleTableScroll" tabindex="0" role="group" aria-labelledby="reporting-table-brand-normalization">
<table class="articleTable">
  <caption id="reporting-table-brand-normalization">Brand normalization examples</caption>
  <thead>
    <tr>
      <th scope="col">Incoming brand</th>
      <th scope="col">Standardized brand</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">ATL</th>
      <td>ATLAS</td>
    </tr>
    <tr>
      <th scope="row">MDN</th>
      <td>MERIDIAN</td>
    </tr>
    <tr>
      <th scope="row">NTH</th>
      <td>NORTHSTAR</td>
    </tr>
  </tbody>
</table>
</div>

A normalization mechanism maps incoming brand values to their corresponding reporting values. Without this step, even the composite key would be unreliable because the same customer could appear under two different brand identifiers.

<figure class="articleDiagram" aria-labelledby="reporting-identity-diagram">
  <div class="articleDiagramTitle" id="reporting-identity-diagram">Two customers can share ID 1001</div>
  <div class="articleDiagramStep articleDiagramParent">
    <span class="articleDiagramKey">Customer ID from the source</span>
    <strong>1001</strong>
    <span>The brand tells these records apart.</span>
  </div>
  <ul class="articleDiagramBranches" role="list" aria-label="Two composite customer IDs">
    <li class="articleDiagramStep">
      <span class="articleDiagramKey">ATL maps to ATLAS</span>
      <strong>Summit Financial</strong>
      <span>Composite ID <code>ATLAS-1001</code></span>
    </li>
    <li class="articleDiagramStep">
      <span class="articleDiagramKey">MDN maps to MERIDIAN</span>
      <strong>Oakwood Media</strong>
      <span>Composite ID <code>MERIDIAN-1001</code></span>
    </li>
  </ul>
  <figcaption>Fictional example. Standardize the brand first, then join on the brand and customer ID together.</figcaption>
</figure>

Establishing customer identity early in the project gave me a consistent basis for combining data from different sources.

## Building the transaction import process

With the historical data in place, the next step was to establish a process for importing new financial data.

I wanted to retain individual transactions going forward. Even though the immediate reporting requirement was monthly revenue, transaction-level data would allow us to investigate discrepancies and support more detailed reporting in the future.

A fictional financial export might contain the following records:

<div class="articleTableScroll" tabindex="0" role="group" aria-labelledby="reporting-table-incoming-transactions">
<table class="articleTable">
  <caption id="reporting-table-incoming-transactions">Incoming transaction records</caption>
  <thead>
    <tr>
      <th scope="col">Transaction ID</th>
      <th scope="col">Brand</th>
      <th scope="col">Customer ID</th>
      <th scope="col">Date</th>
      <th scope="col" class="articleTableNumber">Amount</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">TX-501</th>
      <td>ATL</td>
      <td>1001</td>
      <td>Nov 4</td>
      <td class="articleTableNumber">$3,000</td>
    </tr>
    <tr>
      <th scope="row">TX-502</th>
      <td>ATL</td>
      <td>1001</td>
      <td>Nov 12</td>
      <td class="articleTableNumber">$4,500</td>
    </tr>
    <tr>
      <th scope="row">TX-503</th>
      <td>ATL</td>
      <td>1001</td>
      <td>Nov 23</td>
      <td class="articleTableNumber">$2,000</td>
    </tr>
    <tr>
      <th scope="row">TX-504</th>
      <td>MDN</td>
      <td>1001</td>
      <td>Nov 24</td>
      <td class="articleTableNumber">$1,200</td>
    </tr>
  </tbody>
</table>
</div>

A dedicated Python import script handles the movement of transaction data into PostgreSQL. The import process needs to interpret the source fields, convert values to the appropriate data types, standardize brand names, and associate transactions with the correct customer.

Keeping the transaction records also means that we can trace a monthly revenue figure back to the individual amounts that contributed to it, something that isn't always possible with the older historical data.

I didn't see a reason to manufacture transaction records for historical periods where only monthly totals were available. The database could accommodate that difference, and SQL could resolve it at the reporting level.

## Accounting for revised financial exports

Importing a financial file once is relatively easy. The complication comes when that file is updated and needs to be imported again.

A month-to-date export may contain transactions that were included in an earlier export, along with new transactions or adjustments.

Consider two fictional exports for the same month:

<div class="articleTableScroll" tabindex="0" role="group" aria-labelledby="reporting-table-monthly-snapshots">
<table class="articleTable">
  <caption id="reporting-table-monthly-snapshots">Two exports for the same month</caption>
  <thead>
    <tr>
      <th scope="col">Export</th>
      <th scope="col" class="articleTableNumber">Transaction count</th>
      <th scope="col" class="articleTableNumber">Total revenue</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">November 15</th>
      <td class="articleTableNumber">1,200</td>
      <td class="articleTableNumber">$480,000</td>
    </tr>
    <tr>
      <th scope="row">November 22</th>
      <td class="articleTableNumber">1,450</td>
      <td class="articleTableNumber">$610,000</td>
    </tr>
  </tbody>
</table>
</div>

If both files were simply appended to the database, the resulting revenue would be $1,090,000. The correct amount, assuming the second file is a complete replacement snapshot, would be $610,000.

This led to a monthly snapshot replacement approach for the transaction import process. An updated snapshot replaces the applicable transaction data for that reporting period rather than accumulating multiple copies of the same month's revenue.

The import design also accounts for transaction fingerprints, which provide a means of identifying repeated source records where appropriate.

An important requirement here is idempotency. Processing the same complete source file multiple times should produce the same financial result.

<figure class="articleDiagram" aria-labelledby="reporting-snapshot-diagram">
  <div class="articleDiagramTitle" id="reporting-snapshot-diagram">How a full snapshot replaces the month</div>
  <ol class="articleDiagramFlow" role="list">
    <li class="articleDiagramStep">
      <span class="articleDiagramKey">November 15 file</span>
      <strong>$480,000</strong>
      <span>Load the first complete snapshot.</span>
    </li>
    <li class="articleDiagramStep">
      <span class="articleDiagramKey">November 22 file</span>
      <strong>$610,000</strong>
      <span>Replace the transaction data for November with the newer complete snapshot.</span>
    </li>
    <li class="articleDiagramStep">
      <span class="articleDiagramKey">Same file imported again</span>
      <strong>$610,000</strong>
      <span>The stored monthly total stays the same.</span>
    </li>
  </ol>
  <figcaption>Fictional example. Appending both complete snapshots would report $1,090,000 for November.</figcaption>
</figure>

The distinction between a complete snapshot and an incremental export matters. An incremental file containing only new transactions would require different import behavior.

## Adding validation and import history

Once the database could receive new revenue, I needed a way to determine whether an import had actually produced the expected result.

A script completing without an error doesn't necessarily mean that the financial data is correct. Records could have been omitted, duplicated, incorrectly converted, or associated with the wrong reporting period.

The import process was designed to compare source record counts and revenue totals against the corresponding values in PostgreSQL.

An illustrative validation result might look like this:

<div class="articleTableScroll" tabindex="0" role="group" aria-labelledby="reporting-table-import-validation">
<table class="articleTable">
  <caption id="reporting-table-import-validation">Source-to-database validation</caption>
  <thead>
    <tr>
      <th scope="col">Validation</th>
      <th scope="col" class="articleTableNumber">Source file</th>
      <th scope="col" class="articleTableNumber">PostgreSQL</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Transaction count</th>
      <td class="articleTableNumber">1,450</td>
      <td class="articleTableNumber">1,450</td>
    </tr>
    <tr>
      <th scope="row">Total revenue</th>
      <td class="articleTableNumber">$610,000</td>
      <td class="articleTableNumber">$610,000</td>
    </tr>
    <tr>
      <th scope="row">Reporting month</th>
      <td class="articleTableNumber">Nov 2026</td>
      <td class="articleTableNumber">Nov 2026</td>
    </tr>
  </tbody>
</table>
</div>

I also incorporated an import log into the database design. This provides a place to record import activity separately from the financial records themselves.

Over time, that history can help determine which source files contributed to a report, when data was refreshed, and where to investigate when a discrepancy occurs.

These mechanisms are particularly useful when the person consuming the report isn't the person responsible for maintaining the underlying database.

## Combining historical and transactional revenue with SQL

At this point, the database had two sources of revenue with different levels of granularity. The reporting process needed a consistent way to work with both.

I used SQL views to create a common customer-month dataset.

Transaction revenue is aggregated by brand, customer ID, and month. Those results can then be combined with the historical monthly records, with the reporting logic accounting for the boundary between historical and newly imported data.

For Summit Financial, the November transactions from the earlier example produce the following result:

<div class="articleTableScroll" tabindex="0" role="group" aria-labelledby="reporting-table-november-transactions">
<table class="articleTable">
  <caption id="reporting-table-november-transactions">Summit Financial’s November transactions</caption>
  <thead>
    <tr>
      <th scope="col">Transaction date</th>
      <th scope="col" class="articleTableNumber">Amount</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">November 4</th>
      <td class="articleTableNumber">$3,000</td>
    </tr>
    <tr>
      <th scope="row">November 12</th>
      <td class="articleTableNumber">$4,500</td>
    </tr>
    <tr>
      <th scope="row">November 23</th>
      <td class="articleTableNumber">$2,000</td>
    </tr>
    <tr>
      <th scope="row"><strong>November total</strong></th>
      <td class="articleTableNumber"><strong>$9,500</strong></td>
    </tr>
  </tbody>
</table>
</div>

Once combined with the historical data, the reporting view returns:

<div class="articleTableScroll" tabindex="0" role="group" aria-labelledby="reporting-table-combined-months">
<table class="articleTable">
  <caption id="reporting-table-combined-months">Combined monthly revenue</caption>
  <thead>
    <tr>
      <th scope="col">Brand</th>
      <th scope="col">Customer ID</th>
      <th scope="col">Revenue month</th>
      <th scope="col" class="articleTableNumber">Revenue</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Atlas</td>
      <td>1001</td>
      <td>Sep 2026</td>
      <td class="articleTableNumber">$8,400</td>
    </tr>
    <tr>
      <td>Atlas</td>
      <td>1001</td>
      <td>Oct 2026</td>
      <td class="articleTableNumber">$9,200</td>
    </tr>
    <tr>
      <td>Atlas</td>
      <td>1001</td>
      <td>Nov 2026</td>
      <td class="articleTableNumber">$9,500</td>
    </tr>
  </tbody>
</table>
</div>

From the perspective of the downstream reporting process, it no longer matters which records originated in Access and which were calculated from individual transactions.

The reporting view establishes a consistent structure for both.

I wanted this logic in PostgreSQL because it can then be shared across different reports and, eventually, different reporting applications.

## Enriching the financial data with customer information

Revenue by customer was useful, but the go-to-market teams also needed to understand which customers belonged to their respective segments.

The financial data alone didn't provide all of that information.

I needed to incorporate additional customer attributes, including customer tiers, sales representatives, pods, sub-brands, product groups, and internal team assignments.

For example, a supplemental customer dataset might contain:

<div class="articleTableScroll" tabindex="0" role="group" aria-labelledby="reporting-table-customer-attributes">
<table class="articleTable">
  <caption id="reporting-table-customer-attributes">Customer attributes supplied for enrichment</caption>
  <thead>
    <tr>
      <th scope="col">Brand</th>
      <th scope="col">Customer ID</th>
      <th scope="col">Tier</th>
      <th scope="col">Sales rep</th>
      <th scope="col">Pod</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Atlas</td>
      <td>1001</td>
      <td>Enterprise</td>
      <td>Jane Smith</td>
      <td>East</td>
    </tr>
    <tr>
      <td>Meridian</td>
      <td>1001</td>
      <td>Mid-Market</td>
      <td>John Brown</td>
      <td>West</td>
    </tr>
  </tbody>
</table>
</div>

Python uses pandas to merge the supplemental customer information with the revenue dataset using the same composite key established earlier in the project.

The result contains both financial and operational information:

<div class="articleTableScroll" tabindex="0" role="group" aria-labelledby="reporting-table-enriched-revenue">
<table class="articleTable">
  <caption id="reporting-table-enriched-revenue">Revenue after customer enrichment</caption>
  <thead>
    <tr>
      <th scope="col">Customer</th>
      <th scope="col">Sales rep</th>
      <th scope="col">Tier</th>
      <th scope="col" class="articleTableNumber">Monthly revenue</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Summit Financial</th>
      <td>Jane Smith</td>
      <td>Enterprise</td>
      <td class="articleTableNumber">$9,500</td>
    </tr>
    <tr>
      <th scope="row">Oakwood Media</th>
      <td>John Brown</td>
      <td>Mid-Market</td>
      <td class="articleTableNumber">$1,200</td>
    </tr>
  </tbody>
</table>
</div>

This also introduced another consideration. If the supplemental dataset contained multiple records for the same composite key, a join could multiply revenue rows and inflate the resulting totals. The uniqueness of the customer lookup data is therefore an important validation requirement.

With the customer information attached, the same dataset can support reporting at the customer, representative, team, brand, and broader organizational levels.

There is no need to maintain a separate financial import process for each of those audiences.

## Building the rolling revenue report

The underlying database stores revenue in a long-form structure, with each customer-month represented by a row.

The reporting audience, however, needed customers represented as rows and months represented as columns.

I created a dedicated SQL reporting view for the rolling 24-month reporting period. Python retrieves the results and uses pandas to restructure the dataset into the format needed by the spreadsheet.

An abbreviated example of the resulting report:

<div class="articleTableScroll" tabindex="0" role="group" aria-labelledby="reporting-table-rolling-report">
<table class="articleTable">
  <caption id="reporting-table-rolling-report">Excerpt from the rolling revenue report</caption>
  <thead>
    <tr>
      <th scope="col">Customer</th>
      <th scope="col">Tier</th>
      <th scope="col" class="articleTableNumber">Sep 2026</th>
      <th scope="col" class="articleTableNumber">Oct 2026</th>
      <th scope="col" class="articleTableNumber">Nov 2026</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Summit Financial</th>
      <td>Enterprise</td>
      <td class="articleTableNumber">$8,400</td>
      <td class="articleTableNumber">$9,200</td>
      <td class="articleTableNumber">$9,500</td>
    </tr>
    <tr>
      <th scope="row">Oakwood Media</th>
      <td>Mid-Market</td>
      <td class="articleTableNumber">$3,700</td>
      <td class="articleTableNumber">$4,800</td>
      <td class="articleTableNumber">$1,200</td>
    </tr>
  </tbody>
</table>
</div>

The complete report incorporates the applicable historical months and supplemental customer attributes.

This structure also supports month-to-date revenue, trailing twelve-month revenue (TTM), prior-period comparisons, and revenue change calculations.

One of the advantages of keeping months as row values in PostgreSQL is that the database doesn't need a new physical column every time a new month begins. The reporting period can move forward while the underlying database structure remains the same.

## A reporting discrepancy that exposed a problem with the date range

During reconciliation, we found that the current trailing twelve-month revenue agreed with the comparison report, but the prior trailing twelve-month revenue did not.

The issue was in the date range returned by the SQL reporting view.

The view was excluding the first month required to calculate the prior twelve-month period. Consequently, the current TTM calculation was correct while the prior TTM calculation was missing a month of revenue.

Consider this fictional example:

<div class="articleTableScroll" tabindex="0" role="group" aria-labelledby="reporting-table-prior-ttm">
<table class="articleTable">
  <caption id="reporting-table-prior-ttm">Effect of a missing month on trailing revenue</caption>
  <thead>
    <tr>
      <th scope="col">Reporting period</th>
      <th scope="col" class="articleTableNumber">Expected revenue</th>
      <th scope="col" class="articleTableNumber">Calculated revenue</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Current TTM</th>
      <td class="articleTableNumber">$1,200,000</td>
      <td class="articleTableNumber">$1,200,000</td>
    </tr>
    <tr>
      <th scope="row">Prior TTM</th>
      <td class="articleTableNumber">$1,000,000</td>
      <td class="articleTableNumber">$920,000</td>
    </tr>
    <tr>
      <th scope="row">Year-over-year growth</th>
      <td class="articleTableNumber">20.00%</td>
      <td class="articleTableNumber">30.43%</td>
    </tr>
  </tbody>
</table>
</div>

The missing revenue affects more than one column. Any metric that depends on the prior TTM value is also affected.

This was a useful example of why reconciling the most recent month or even the current annual total isn't sufficient. The underlying date boundaries need to support every calculation that uses them.

It also reinforced the value of having the SQL views, reporting script, and source data separated. The discrepancy could be investigated at the reporting logic level rather than by manually examining thousands of spreadsheet cells.

## Connecting PostgreSQL to Google Sheets

Once the reporting dataset was available, I needed a way to distribute it without requiring the reporting audience to connect directly to PostgreSQL.

I used Python as the intermediary between the local database and Google Sheets.

The reporting and publishing code uses several Python libraries:

- **Psycopg** connects to PostgreSQL and executes SQL queries.
- **pandas** handles dataframes, customer enrichment, date conversions, and restructuring of the reporting output.
- **gspread** provides access to Google Sheets through its API.
- **python-dotenv** loads configuration values from environment variables.

I configured Google Cloud service-account authentication so that the publishing process could access the designated spreadsheet programmatically.

The PostgreSQL database remains local. It doesn't need to be accessible from the internet or accept incoming connections from Google.

Python establishes the database connection, retrieves the reporting data, prepares the output, and sends it to Google Sheets.

<figure class="articleDiagram" aria-labelledby="reporting-publish-diagram">
  <div class="articleDiagramTitle" id="reporting-publish-diagram">How revenue gets from PostgreSQL to the report</div>
  <ol class="articleDiagramFlow" role="list">
    <li class="articleDiagramStep">
      <span class="articleDiagramKey">PostgreSQL</span>
      <strong>Return the reporting rows</strong>
      <span>Read customer-month revenue and the applicable reporting period from SQL views.</span>
    </li>
    <li class="articleDiagramStep">
      <span class="articleDiagramKey">Local Python script</span>
      <strong>Prepare the spreadsheet data</strong>
      <span>Attach customer attributes and pivot months into columns.</span>
    </li>
    <li class="articleDiagramStep">
      <span class="articleDiagramKey">Google Sheets API</span>
      <strong>Refresh the designated range</strong>
      <span>Update the data that existing dashboards and charts read.</span>
    </li>
  </ol>
  <figcaption>The local Python script initiates both connections. PostgreSQL stays local, and Google Sheets receives the prepared output.</figcaption>
</figure>

I also wanted to separate generated reporting data from manually maintained spreadsheet content. The publishing process should update its designated data range without removing dashboards, charts, or other reporting components that depend on it.

This allows the go-to-market teams to continue working in a familiar environment while moving the more complicated data processing upstream.

## Connecting the individual processes

By this stage, the project had become a collection of related database objects, scripts, configuration files, and external services.

Each has a specific responsibility, and the output from one process becomes the input for another.

<div class="articleTableScroll" tabindex="0" role="group" aria-labelledby="reporting-table-components">
<table class="articleTable">
  <caption id="reporting-table-components">System components and responsibilities</caption>
  <thead>
    <tr>
      <th scope="col">Component</th>
      <th scope="col">Responsibility</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Historical data migration</th>
      <td>Transfer existing revenue from Access into PostgreSQL</td>
    </tr>
    <tr>
      <th scope="row">Historical revenue table</th>
      <td>Preserve customer-month revenue</td>
    </tr>
    <tr>
      <th scope="row">Transaction import script</th>
      <td>Process incoming financial exports</td>
    </tr>
    <tr>
      <th scope="row">Transaction table</th>
      <td>Retain individual financial records</td>
    </tr>
    <tr>
      <th scope="row">Normalization logic</th>
      <td>Standardize brand identifiers</td>
    </tr>
    <tr>
      <th scope="row">Customer identification logic</th>
      <td>Associate records using composite keys</td>
    </tr>
    <tr>
      <th scope="row">Import validation</th>
      <td>Compare source data with imported data</td>
    </tr>
    <tr>
      <th scope="row">Import log</th>
      <td>Maintain a record of import activity</td>
    </tr>
    <tr>
      <th scope="row">Monthly revenue view</th>
      <td>Combine historical and aggregated transaction revenue</td>
    </tr>
    <tr>
      <th scope="row">Reporting view</th>
      <td>Determine the applicable reporting period</td>
    </tr>
    <tr>
      <th scope="row">Customer enrichment process</th>
      <td>Attach operational customer attributes</td>
    </tr>
    <tr>
      <th scope="row">Python reporting script</th>
      <td>Retrieve and restructure reporting data</td>
    </tr>
    <tr>
      <th scope="row">Google Sheets integration</th>
      <td>Publish reporting output</td>
    </tr>
    <tr>
      <th scope="row">Environment configuration</th>
      <td>Manage connection and authentication settings</td>
    </tr>
  </tbody>
</table>
</div>

The important part was determining which layer should own each responsibility.

PostgreSQL handles the storage and aggregation of financial data. Python connects the different processes, handles the necessary dataframe operations, and communicates with external services. Google Sheets provides the interface through which teams consume the information.

Keeping those responsibilities separate also makes troubleshooting more manageable. If the numbers in Google Sheets are incorrect, I can examine the Python output, query the reporting view directly, and continue tracing the data back to its source.

## Making the system maintainable

The remaining operational work concerns how these components are executed and maintained over time.

The intended operating model is a single entry point that coordinates the import, validation, reporting, and publishing processes in the correct sequence.

If a financial import fails validation, the reporting process should stop rather than distribute potentially incorrect figures. Database backups and recovery procedures also need to be accounted for, particularly as PostgreSQL becomes the primary store for new transaction history.

Because the system runs locally on Windows, the workflow can eventually be scheduled through Windows Task Scheduler without introducing a separate automation platform or cloud server.

The goal is for the recurring reporting process to require considerably less manual intervention than the individual steps involved in building it.

## Current results

The historical revenue has been migrated into PostgreSQL, the monthly reporting structure has been established, and the Python reporting process has generated and published customer-level revenue data to Google Sheets.

The project has also brought previously separate month-to-date and trailing twelve-month reporting requirements into a common reporting model.

Reconciliation has confirmed agreement for specific reporting periods and identified areas where the reporting logic required further investigation.

The remaining work includes final reconciliation, operational automation, backup and recovery procedures, and documentation for ongoing maintenance.

## What I would apply to similar projects

If I were starting another financial reporting modernization project, I would begin by establishing customer identity, data granularity, and the financial reconciliation requirements.

Those three things influence almost everything that follows. They determine how data should be stored, how imports should behave, which records can be joined, and whether the resulting reports can be trusted.

I would also keep the underlying data model independent of the reporting application.

Google Sheets was an appropriate choice for this project because it met the immediate business requirements without introducing significant additional software costs. But if the organization eventually needs Power BI or another reporting platform, much of the underlying work can be retained.

The most valuable part of this project is the reporting infrastructure behind the spreadsheet. The spreadsheet itself is one way of consuming it.