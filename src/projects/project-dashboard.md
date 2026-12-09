---
title: "A dashboard for your local apps and code"
description: "A practical way to keep track of what you build with AI, save how each app starts, and get back into the code when you want to change it."
date: 2026-12-09T16:22:18-05:00
status: "Local build"
technologies:
  - Python
  - JavaScript
  - JSON
featured: true
image: /images/projects/project-dashboard.webp
imageAlt: "An off-center cross-section of red and amber layers fraying into fine strands against a dark background."
sectionLabels:
  i-was-building-tools-faster-than-i-could-remember-them: "The problem"
  the-dashboard-is-where-i-pick-up-the-work: "The dashboard"
  save-the-startup-settings-once: "Launch settings"
  why-i-like-building-locally: "Local builds"
  a-workflow-you-can-start-with-one-tool: "Try it yourself"
  when-a-tool-is-worth-sharing: "Sharing on GitHub"
---

<h2 id="i-was-building-tools-faster-than-i-could-remember-them">You remember the app. What was the command?</h2>

You built an app three weeks ago. You know it worked. Now you’re looking through an old chat for the command that starts it. The project is in Downloads, it uses its own Python environment, and you have to be in the right folder for the command to work.

This is a problem I started running into once I had a few local builds going. Sometimes I forgot I’d built a particular tool at all. If you use AI to build small apps, you can run into this surprisingly early. A visual list of what you’ve made helps. Give each entry a way to launch the app and open its source folder, and it becomes a place to pick up the work again.

<h2 id="the-dashboard-is-where-i-pick-up-the-work">Put your local apps and code in one view</h2>

Project Dashboard is one way to set that up. It’s a local Windows app with a browser interface and a small Python service. Each icon points to a project folder or file. A short description tells you what’s there, and a saved launch setup opens the app. That makes it possible to put a Python web app, a desktop program, and a folder of code in the same view while keeping their files wherever they already live.

<figure class="articleDiagram" aria-labelledby="project-dashboard-screen">
  <div class="articleDiagramTitle" id="project-dashboard-screen">Project Dashboard on Windows</div>
  <a href="/images/projects/project-dashboard-screenshot.png" aria-label="Open the full-size Project Dashboard screenshot">
    <img src="/images/projects/project-dashboard-screenshot.png" width="1900" height="991" loading="lazy" decoding="async" alt="The Project Dashboard home screen with search, a Recently launched row, a grid of app icons, and a Favorites dock.">
  </a>
  <figcaption>The grid gives you a view of what you’ve built. Recently launched and Favorites make it easier to get back to the apps you’re using now.</figcaption>
</figure>

The project list and settings live in local JSON. You can add an entry yourself or review suggestions from folders you choose. The same entry gives you an **Open folder** action when you want to work on the code and an **Edit** action when you want to change where the app lives or how it starts. Older entries can move into the Library without moving their files.

## Save the startup settings once

Illustration Studio is a good example. It runs in a browser, but starting it takes a few pieces of information. In the editor, **Launch program** points to the project’s own Python executable. **Arguments** supplies <code>-m streamlit run app.py</code>, the command-line options Python uses to start Streamlit with that file. **Working directory** tells Python which folder it’s starting in. If the dashboard has a **Local URL**, it can check that the app is responding there during startup.

<figure class="articleDiagram" aria-labelledby="project-dashboard-editor">
  <div class="articleDiagramTitle" id="project-dashboard-editor">The saved launcher for Illustration Studio</div>
  <a href="/images/projects/project-dashboard-editor.png" aria-label="Open the full-size Project Dashboard launch settings">
    <img src="/images/projects/project-dashboard-editor.png" width="1330" height="1182" loading="lazy" decoding="async" alt="Project editor showing the Python launch program, Streamlit arguments, working directory, local URL, and readiness timeout.">
  </a>
  <figcaption>The saved entry records which Python executable to use, where to run it, and which address to check. The screenshot uses example folder paths.</figcaption>
</figure>

After testing the command, mark the setup as reviewed and save it. The icon now opens Illustration Studio using the project’s Python environment, so you can skip the manual PowerShell steps. The Python environment still belongs to the project. If you move it or change how it starts, update the saved entry. For a desktop app, the same idea can be as simple as an executable and its working folder.

<h2 id="why-i-like-building-locally">Keep the build close to how you’ll use it</h2>

The nice thing about building for yourself is how quickly you can tell whether the result fits. Give an AI coding assistant a sample file and a result you can check. Run the first version on your machine. If you always need a particular export format or you keep clicking through the same three screens, you know exactly what to change next.

There’s also room to leave a useful tool in a very simple state. The first version of an image tool might open a folder, convert the selected files, and put them where you want them. You can see what it wrote and change the behavior while the problem is fresh. The build can stay that small for as long as it works for you.

<h2 id="a-workflow-you-can-start-with-one-tool">Try it with two apps you already have</h2>

Start with two things you reach for today. Maybe one is a script you run in a terminal and the other is a web app that needs a local server. Give each a recognizable name, a one-line description, and a link to its files. Save the startup details while you have the commands in front of you. A folder of shortcuts and a couple of launch scripts can get you a long way. A dashboard adds a searchable view as the collection grows.

<figure class="articleDiagram" aria-labelledby="project-dashboard-workflow">
  <div class="articleDiagramTitle" id="project-dashboard-workflow">What to save for each local app</div>
  <ol class="articleDiagramFlow" role="list">
    <li class="articleDiagramStep">
      <span class="articleDiagramKey">Recognize it</span>
      <strong>Name and description</strong>
      <span>Use the words you’d search for when you need the app again.</span>
    </li>
    <li class="articleDiagramStep">
      <span class="articleDiagramKey">Run it</span>
      <strong>Launch setup</strong>
      <span>Record the program, arguments, and folder for a command you’ve already tried.</span>
    </li>
    <li class="articleDiagramStep">
      <span class="articleDiagramKey">Change it</span>
      <strong>Source folder</strong>
      <span>Keep the code one link away so you can open it when an idea comes up.</span>
    </li>
  </ol>
  <figcaption>A useful entry answers three questions. What is this? How do I open it? Where do I make a change?</figcaption>
</figure>

<h2 id="when-a-tool-is-worth-sharing">Share a build when it’ll help someone else</h2>

A tool you use on one machine can stay there. When you want to share it, give the project a short README with its requirements, the startup command, and a sample to try. Review what’s in the repo so credentials, private files, and machine-specific settings stay local. Then you can push to GitHub and choose who gets access. [Neon Git Lab](/projects/neon-git-lab/) walks through that part, from the first commit to someone else cloning the project.

<figure class="articleDiagram" aria-labelledby="project-dashboard-sharing">
  <div class="articleDiagramTitle" id="project-dashboard-sharing">Where you use the app and where you share it</div>
  <div class="articleDiagramLayers">
    <div class="articleDiagramStep">
      <span class="articleDiagramKey">Local dashboard</span>
      <strong>Use and edit your copy</strong>
      <span>Open the app with its saved startup settings or go straight to the code.</span>
    </div>
    <div class="articleDiagramStep">
      <span class="articleDiagramKey">GitHub repository</span>
      <strong>Share the code and setup</strong>
      <span>Anyone with access can get a copy and follow the README to run it.</span>
    </div>
  </div>
  <figcaption>The repository gives someone else a starting point. Hosting is a separate step if you want to give people an app they can open in a browser.</figcaption>
</figure>

The quickest way to try this is to pull up a project you haven’t touched in a while. Whatever you had to look up to run it is what’s worth saving now.
