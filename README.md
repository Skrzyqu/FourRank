# FourRank

FourRank is a web application for a 4-person friend group. The goal of this system is to create leaderboards based on our scores in online games: Krillion, Wnisze, Perceptle, Chainle.

## Scoring System

Everyone gets points for the place in every game. If you get highest score u get 3 points, second place gets 2 points then 1 and the last one gets 0. When a score is tied for example in the first place both of us get 3 points and there is no 2 pointer.

Bonus answers add extra points: 3 each in Krillion and Wnisze, 0.5 in Chainle. Perceptle has no bonus points. Wnisze also has Easter Eggs worth 1 point each.

In the system we can filter the scoreboard by date (weeks, day, all time)

## Tech Stack

React + TypeScript + Vite, FastAPI + SQLAlchemy, PostgreSQL

## Architectural Decisions

### Seeding:

The application is built for a closed group of 4 friends and a fixed set of 4 games. Public registration and game-management endpoints are unnecessary, so initial data is populated via an idempotent seeding script (`seed.py`) that checks existing records before inserting—making it safe to run multiple times. User PINs are kept out of the repository in `.env` variables and hashed with SHA-256 as a lightweight, pragmatic mechanism to quickly identify who is submitting a score.
