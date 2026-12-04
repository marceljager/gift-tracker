# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React + TypeScript + Tailwind + shadcn/ui, animated with Animate UI (`@animate-ui/react`, Motion). Static single-page app, no server.

## Users

One person (the owner) planning their own Christmas shopping, on an iPhone or an iPhone Duo, one-handed, in short visits: on the couch, in a shop, on the tram. The job: know who still has no gift, what is still to buy, what has arrived, and how much it all costs.

## Product Purpose

A personal Christmas gift tracker. Keep a list of people, the gifts planned for each, and the step each gift is in: idea, bought, received. Success is opening it and seeing at a glance what is left to do and what has been spent.

## Operating Context

Phone first. The same mobile layout is acceptable on desktop. The iPhone Duo opens to a wider inner screen, where the layout may use the extra width.

## Capabilities and Constraints

- People: add, rename, remove.
- Gifts per person: name, optional price, optional link, optional note, step (idea → bought → received).
- Spending: prices in Kč; totals for planned and spent, overall and per person. No budget.
- Data is saved on the device (browser storage). No account, no sync between devices.
- Motion is a stated requirement: smooth, animated, fun to use.

## Product Principles

1. One glance answers "who is still missing a gift".
2. Moving a gift to its next step is one tap and feels good.
3. Adding an idea takes seconds; everything except the name is optional.
4. Money is always visible but never nags.
