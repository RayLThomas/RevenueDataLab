---
title: "How I built Kinfolk, a local browser app for linked data"
description: "How a plain JavaScript build turns one dataset into an SVG tree, animated atlas, and timeline, and how I extended it without rebuilding the app."
date: 2026-12-09
status: "Built"
technologies:
  - JavaScript
  - SVG
  - JSON
featured: true
image: /images/projects/kinfolk.webp
imageAlt: "Blue and tan crystal spines radiating from a compact core against a dark background."
sectionLabels:
  why-i-built-kinfolk: "The technical goal"
  kinfolk-local-development: "Local setup"
  how-the-records-fit-together: "Data model"
  exploring-the-tree-and-timelines: "Derived views"
  replaying-the-map-one-record-year-at-a-time: "Map and playback"
  what-a-record-can-establish: "Build iterations"
  how-the-views-support-research: "Source and search options"
  keeping-a-document-catalog-linked-to-its-source: "Companion app"
  what-the-app-saves-locally: "Storage and export"
  what-carries-over-to-other-data-projects: "Where to extend it"
---

<h2 id="why-i-built-kinfolk">One dataset, several ways to render it</h2>

I wanted to see how far I could take a set of linked records in a browser. The idea was to use the same people, dates, and places to draw an interactive tree, an animated map, and a timeline. Family history gave me a good dataset to work with. It has relationships, events with uneven date precision, and details that can change as new information comes in.

The main decision was to give each kind of record its own structure and let the browser assemble each view from those records. That made the first version useful and gave me a way to add features later. I could change how the timeline handles approximate dates without touching the map, or add a household view that points to people and sources the rest of the app already knows about.

<h2 id="kinfolk-local-development">How I run and develop it locally</h2>

The project is a folder of HTML, CSS, JavaScript, and assets. On Windows, I can double-click <code>OPEN-WEBSITE.cmd</code> or open <code>index.html</code> directly. The launcher opens the HTML file relative to its own location, so the folder can move as a unit. The included app runs in the browser with no package install or local server. Linked external sources still open separately.

<figure class="articleDiagram" aria-labelledby="kinfolk-local-layout-diagram">
  <div class="articleDiagramTitle" id="kinfolk-local-layout-diagram">What the browser loads</div>
  <ol class="articleDiagramFlow" role="list">
    <li class="articleDiagramStep">
      <span class="articleDiagramKey">Entry point</span>
      <strong><code>index.html</code></strong>
      <span>Loads the styles, map assets, data scripts, and application code in order.</span>
    </li>
    <li class="articleDiagramStep">
      <span class="articleDiagramKey">Inputs</span>
      <strong><code>data.js</code> and assets</strong>
      <span>Load world and state geometry, the linked record collections, and source-guide details.</span>
    </li>
    <li class="articleDiagramStep">
      <span class="articleDiagramKey">Rendering</span>
      <strong><code>app.js</code></strong>
      <span>Handles view state, lookups, filters, navigation, and the HTML and SVG that appear on screen.</span>
    </li>
  </ol>
  <figcaption>The records and map geometry are available to the browser as soon as the scripts load.</figcaption>
</figure>

The local development loop is to edit a record or a rendering function and reload the page. I can make a data change in one file and open the map and timeline to see how both views handle it. For a new type of record, the work has two parts. Give it a shape and connect it to the existing IDs, then add the UI that makes it useful.

## How the records fit together

The data file exposes a versioned JavaScript object with collections for people, events, sources, places, and relationships. An event references those other records by ID. A tree link joins two person IDs, with evidence stored separately so the app can show citations, confidence, and limitations for the connection itself. The rendered views resolve the IDs when they need a display name, date, or source.

<div class="articleTableScroll" role="region" aria-labelledby="kinfolk-data-model" tabindex="0">
  <table class="articleTable">
    <caption id="kinfolk-data-model">The records Kinfolk builds its views from</caption>
    <thead>
      <tr><th scope="col">Collection</th><th scope="col">What it stores</th><th scope="col">Why it is separate</th></tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">People and branches</th>
        <td>Person ID, branch, name variants, vital facts or estimates, and source references.</td>
        <td>Profiles, tree labels, search, and lifelines refer to the same person.</td>
      </tr>
      <tr>
        <th scope="row">Places</th>
        <td>Place ID, label, coordinates, and precision.</td>
        <td>The atlas can put a record in a town, county, or region at the level the evidence supports.</td>
      </tr>
      <tr>
        <th scope="row">Events</th>
        <td>Event ID, year or date, person references, place reference when available, source, and evidence status.</td>
        <td>The event timeline and atlas can read the same dated observation.</td>
      </tr>
      <tr>
        <th scope="row">Sources and households</th>
        <td>Source IDs, citations, links or scans, research notes, household members, and date scope.</td>
        <td>A researcher can go from a claim back to the document and see who appears with whom.</td>
      </tr>
      <tr>
        <th scope="row">Relationships and unions</th>
        <td>Person IDs joined by a parent–child link or a separately recorded union, with supporting evidence where available.</td>
        <td>A graph connection can be reviewed without changing the underlying person or source.</td>
      </tr>
      <tr>
        <th scope="row">Claims and research leads</th>
        <td>What the evidence supports, where it falls short, linked sources, and next records to look for.</td>
        <td>Candidate identities, contradictions, and ruled-out merges have a place to live during research.</td>
      </tr>
      <tr>
        <th scope="row">Journeys and observations</th>
        <td>Ordered stops, IDs of related events, route status, and rules about what can be inferred from a record.</td>
        <td>The atlas can distinguish an observed location from a suggested connection between locations.</td>
      </tr>
    </tbody>
  </table>
</div>

The distinction between an event and a relationship matters in code. A census event can appear on the timeline as a dated observation while the family link remains provisional. The data has room for both states, so the tree and timeline can make different choices about what to show.

<h2 id="exploring-the-tree-and-timelines">How the browser builds the tree and timeline</h2>

The tree renderer lays out person cards and draws the relationships in SVG. It uses the same IDs to open profiles when someone clicks a card and to look up the underlying evidence when someone selects a link. Focusing on a person changes what the tree lays out. Zooming or panning changes the part of that layout you see.

The timeline uses two different views over the same data. **Events** filters and sorts dated observations. **Lifelines** uses birth and death information or estimates to place people on a shared year scale. The year range, person, branch, and evidence filters let readers narrow the display. Switching views changes the rendering while the records stay in the same collections.

<h2 id="replaying-the-map-one-record-year-at-a-time">How the atlas turns records into playback</h2>

The atlas maps longitude and latitude into an SVG coordinate system, then applies the current zoom and camera bounds. The region presets are predefined coordinate bounds. **Fit** works from the locations in the filtered records. That lets the same map zoom in on a set of stops, switch to a U.S. view, or show the Atlantic without a new dataset.

For playback, the app filters for events with locations, sorts them by year, and takes the distinct years. The player and step controls move among those years, while the slider can scrub directly to a cutoff. The map draws the records up through the selected year. Branch, evidence, and journey filters affect both the plotted events and the years that playback visits.

<figure class="articleDiagram" aria-labelledby="kinfolk-atlas-screen">
  <div class="articleDiagramTitle" id="kinfolk-atlas-screen">The atlas and its record-year timeline</div>
  <a href="/images/projects/kinfolk-atlas-redacted.png" aria-label="Open the full-size redacted Kinfolk atlas screenshot">
    <img src="/images/projects/kinfolk-atlas-redacted.png" width="1426" height="1103" loading="lazy" decoding="async" alt="Kinfolk atlas showing locations in the eastern United States, a dashed proposed route from Surrey, and controls for replaying record years.">
  </a>
  <figcaption>The atlas shows locations across generations and labels the Surrey connection as proposed. Identifying text in the research card was replaced for this case study.</figcaption>
</figure>

The Surrey lead in the screenshot shows why the route is its own record. A journey can point to several stops and the IDs of related events. Its status controls how it’s presented. The dashed line communicates an unverified connection, and the leads toggle can keep it out of the map altogether. North Carolina, New Orleans, and southern Illinois are examples of places the atlas can plot from the same event structure.

<figure class="articleDiagram" aria-labelledby="kinfolk-playback-diagram">
  <div class="articleDiagramTitle" id="kinfolk-playback-diagram">What happens when you step through the map</div>
  <ol class="articleDiagramFlow" role="list">
    <li class="articleDiagramStep">
      <span class="articleDiagramKey">Filter</span>
      <strong>Choose which records to see</strong>
      <span>Start with the dated events that match the current filters and have a mapped place.</span>
    </li>
    <li class="articleDiagramStep">
      <span class="articleDiagramKey">Playback</span>
      <strong>Jump to the next record year</strong>
      <span>Use the distinct years in the filtered records, skipping years with no matches.</span>
    </li>
    <li class="articleDiagramStep">
      <span class="articleDiagramKey">Map</span>
      <strong>Show the record history so far</strong>
      <span>Plot events through the selected year and preserve the labels for leads.</span>
    </li>
  </ol>
  <figcaption>Changing the filters changes which years playback visits and which locations appear.</figcaption>
</figure>

<h2 id="what-a-record-can-establish">What changed as the app grew</h2>

The earliest saved build already had a tree, atlas, and timeline. Later builds reused that base and added records and views in stages.

- **Candidate groups and observations.** The next pass added a place for possible matches to be grouped and displayed. The app could reference the same person and source IDs and show candidate observations without committing a new link to the established tree.
- **Household records and citation corrections.** The following pass added household-level data, possible lineages, relationship history, and possible migration endpoints. Those collections let readers compare a group of people or inspect a revision while the original person and event views still worked.
- **An audit view.** A later pass added structured proof reviews, searches that came back empty, and excluded matches. The app could show what was checked and why a connection was ruled out, using links back to the same sources.

Each pass required changes to the JavaScript and data together. The useful part of the original layout was that those changes were mostly additive. Adding a review screen meant defining the review records and wiring their references into a view. The basic way a person, place, or source was looked up could stay the same.

<h2 id="how-the-views-support-research">Where the search and display options come from</h2>

The app uses the URL hash to choose a view and keeps the current filters and display options in JavaScript state. Search looks through people, events, and sources in the browser. The source library filters the same source collection by branch, source type, person, or bookmarks.

The source guides are a separate script. They add details to source records by ID after the core dataset loads. If a document needs a clearer link or a note on what to look for, that detail can go into the guide without building a separate search or source screen. On the map, a new region preset can be a new set of geographic bounds. Those are two examples of where the app can gain a useful option with a small, targeted change.

<h2 id="keeping-a-document-catalog-linked-to-its-source">When an extension needs its own page</h2>

Kinfolk also opens a companion catalog for a historical inventory. I kept that in <code>inventory.html</code> with its own data and JavaScript. A catalog row has a quantity, category, printed page, and original wording. Those fields support a different interface from the date, place, and source of a family event.

The catalog has its own search and filters, can open scans or transcriptions, and links rows to their printed pages. It’s still accessible from Kinfolk. The separate entry point lets it grow as a document tool with its own record structure and controls.

<h2 id="what-the-app-saves-locally">What lives in the browser and what gets exported</h2>

The underlying records are bundled files. Personal notes and source bookmarks are browser state saved in <code>localStorage</code>. Updating a note leaves the data files alone. The export action combines the bundled records, notes, and reading list into a JSON download that can be kept outside the browser.

That’s a practical setup for a tool I run locally. I can change the bundled data as part of the project and keep personal annotations in the browser. The export includes the family data, so the public case study uses a redacted screenshot and describes the record structure without publishing the dataset.

<h2 id="what-carries-over-to-other-data-projects">How I decide where to add the next feature</h2>

The first question is whether the feature can be built from something the app already knows. A new way to view dates can use the event collection. A new type of evidence might need its own records pointing to the existing people and sources. Something with a different shape, like the inventory catalog, can justify its own page. Having all three options is what made the original browser build worth extending.
