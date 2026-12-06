---
title: Why Everything Stays in Your Browser
date: 2026-11-02
category: behind-the-scenes
tags: [privacy, architecture]
excerpt: The reasoning behind building MindsKit without a backend, and what that means for the tools.
cover: /journal/why-everything-stays-in-your-browser/cover.svg
coverAlt: Abstract blue and green gradient with outlined cards
---

People paste all kinds of things into developer tools: API responses, JWTs, SQL with real table names, screenshots of internal dashboards. I did not want any of that to leave the browser.

So MindsKit has no backend. Every tool runs on your device.

## What that rules out

- No server-side processing, even for heavy work such as background removal. The model runs in your browser with WebAssembly.
- No analytics endpoints and no third-party content APIs.
- No accounts and no cloud sync.

## What it makes possible

- **Speed.** There is no round trip to a server.
- **Offline-friendly tools.** Once a page has loaded, most tools keep working.
- **A strict Content Security Policy.** Scripts, images, and connections are limited to the site itself, so a dependency cannot quietly send data elsewhere.

## The trade-offs

Running everything locally is not free. Large images need memory, the background-removal model is a sizeable download the first time, and some features that would be trivial with a server take real engineering in the browser. For a toolbox that handles other people's data, I think that trade is worth it.
