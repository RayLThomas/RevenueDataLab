---
title: "Neon Git Lab for practicing Git and GitHub"
description: "How I built a local practice app for publishing, sharing, and maintaining AI projects with Git and GitHub."
date: 2026-12-09
status: "Local build"
technologies:
  - Git
  - GitHub
  - JavaScript
featured: true
image: /images/projects/neon-git-lab.webp
imageAlt: "Three emerald and gold mineral cross-sections surrounded by darker green shapes."
sectionLabels:
  why-i-built-it: "Why I built it"
  how-the-lab-is-organized: "Inside the lab"
  one-repository-through-the-whole-track: "The example repository"
  where-the-workflow-gets-tricky: "Accounts and syncing"
  how-the-practice-works: "Drills and review"
  what-i-verified: "What I verified"
---

## Why I built it

I wanted to get comfortable taking an AI project I'd built locally, putting it on GitHub, and handing it off to someone else. A first commit is a manageable exercise. The questions I was more interested in came up after that. Which account would publish the repository? How would someone else get a working copy? What would I do if they pushed changes while I was still working?

I built Neon Git Lab as a local browser app for practicing those situations. The Git and GitHub track now has 19 lessons and 57 drills, starting with setting up Git and building toward feature branches, pull requests, and conflict recovery.

## How the lab is organized

The Dashboard suggests a next activity, and the Curriculum view lets you pick a track directly. The current build has 23 tracks arranged in phases, with topics ranging from command-line tools to AI fundamentals and applied AI development. Progress is saved in the browser, so you can close the lab and pick up where you left off without an account.

<figure class="articleDiagram" aria-labelledby="neon-curriculum-screen">
  <div class="articleDiagramTitle" id="neon-curriculum-screen">The curriculum view</div>
  <a href="/images/projects/neon-git-lab-curriculum.png" aria-label="Open the full-size curriculum screenshot">
    <img src="/images/projects/neon-git-lab-curriculum.png" width="1902" height="948" loading="lazy" decoding="async" alt="Neon Git Lab's curriculum grouped by phase, with the Git and GitHub track highlighted.">
  </a>
  <figcaption>The Git and GitHub track sits alongside Command Prompt, PowerShell, and Bash in the Core tools phase.</figcaption>
</figure>

## One repository through the whole track

The lessons follow a fictional Agent Build Handbook. It starts as a folder with a README and some workflow notes. Over the course of the track, the learner sees it become a local Git repository, a private GitHub repository, and a project another person can clone and contribute to. That gives later lessons a known starting point. When a branch begins to diverge, it's clear which commits were already present and where the new work came from.

<figure class="articleDiagram" aria-labelledby="neon-handbook-states">
  <div class="articleDiagramTitle" id="neon-handbook-states">How the handbook becomes a shared repository</div>
  <ol class="articleDiagramFlow" role="list">
    <li class="articleDiagramStep">
      <span class="articleDiagramKey">Project folder</span>
      <strong>Review the files</strong>
      <span>Start with the README and workflow notes on one computer.</span>
    </li>
    <li class="articleDiagramStep">
      <span class="articleDiagramKey">Local Git repository</span>
      <strong>Make the first commit</strong>
      <span>Review what goes into the first version of the handbook.</span>
    </li>
    <li class="articleDiagramStep">
      <span class="articleDiagramKey">GitHub repository</span>
      <strong>Publish the branch</strong>
      <span>Push <code>main</code> and set its upstream so another person can clone the repository.</span>
    </li>
  </ol>
  <figcaption>The same fictional handbook carries forward into the lessons on branches, collaboration, and recovery.</figcaption>
</figure>

## Where the workflow gets tricky

One lesson deals with people who use separate work and personal GitHub accounts. I wanted the learner to check two things independently. The repository's Git configuration determines the name and email written into a commit. The credential used for the push determines which GitHub account is making the request. You can have the right name on the commit and still be signed in with an account that lacks permission to push.

<figure class="articleDiagram" aria-labelledby="neon-account-settings">
  <div class="articleDiagramTitle" id="neon-account-settings">Two checks before publishing from a work repository</div>
  <div class="articleDiagramLayers">
    <div class="articleDiagramStep">
      <span class="articleDiagramKey">Commit author</span>
      <strong>Which name and email will Git write?</strong>
      <span>Check the effective Git configuration for this repository.</span>
    </div>
    <div class="articleDiagramStep">
      <span class="articleDiagramKey">Push access</span>
      <strong>Which GitHub account can update the remote?</strong>
      <span>Check the account used by the credential or SSH key and its access to the repository.</span>
    </div>
  </div>
  <figcaption>A repository can have the expected author settings while the push uses a different account.</figcaption>
</figure>

Synchronization is another place where the project benefits from a continuous example. If someone updates a branch on GitHub while you make a local commit, the branch can have work on both sides. The lesson shows how to fetch the updated references and check the branch's position before choosing how to bring the work together.

The storage lesson gives that process a map. Its top row follows a change from the working files through staging, commit history, and GitHub. The lower row shows how `git fetch` refreshes `origin/main` before a separate step brings the changes into the local branch.

<figure class="articleDiagram" aria-labelledby="neon-git-state-screen">
  <div class="articleDiagramTitle" id="neon-git-state-screen">The Git storage lesson</div>
  <a href="/images/projects/neon-git-lab-storage-lesson.png" aria-label="Open the full-size Git storage lesson screenshot">
    <img src="/images/projects/neon-git-lab-storage-lesson.png" width="1527" height="698" loading="lazy" decoding="async" alt="The lesson diagram shows add, commit, and push on one row, and fetch, merge or pull, and switch on the other.">
  </a>
  <figcaption>The lesson ties each command to a specific change in repository state.</figcaption>
</figure>

## How the practice works

Each lesson shows a worked example and the output a learner should expect. Then the learner has to recall a command, explain a result, or put steps in order. The app checks typed answers as text, so the learner can rehearse a command without running it against their files or GitHub account. Once a lesson is complete, its typed questions can come back in Test Lab for another round of practice.

Each Git lesson also includes optional practice in a disposable repository. That gives learners a chance to see the actual Git output when they are ready to try the steps outside the app.

## What I verified

I used disposable repositories to check that the examples behaved as shown, including publishing and cloning, fast-forward updates, and branches with commits on both sides. The expansion passed 78 automated tests, and the lesson pages were checked at desktop, tablet, and mobile sizes. The update also preserved all 27 original Git drill IDs, so progress on the earlier lessons still maps to the same exercises.

I still want to see how someone new to Git uses the lab. A useful test would be to hand them a disposable repository they haven't seen before and ask them to explain which account would push, what the remote already contains, and how they'd verify the handoff.
