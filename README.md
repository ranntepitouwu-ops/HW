# SmashPoint — Badminton Court Booking Starter Kit

A modern, responsive badminton court reservation platform built with **Laravel 13**, **Inertia.js**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **shadcn/ui**.

## Features

- **Authentication & Profiles**
    - Sign up, sign in, sign out, password reset, two-factor authentication, and passkeys powered by Laravel Fortify.
    - Customer profile with name, email, and phone number.
    - Role-based access control (`customer` and `admin`) enforced via middleware and policies.
- **Court Discovery**
    - Landing page with a hero quick-search widget, featured courts, partner venues, and facility shortcuts.
    - Browse courts with live slot availability, search, and filters by date, time slot, location, max hourly price, indoor/outdoor, and facilities.
    - Court detail page featuring an interactive photo gallery, surface & rules, facilities, weekly venue opening hours, and real-time hourly slot selection.
- **Booking Flow**
    - 1-slot or 2-slot consecutive reservations with live price and booking summary preview.
    - Atomic server-side double-booking prevention using database transactions and row locking (`AvailabilityService` & `BookingService`).
    - Dedicated confirmation page with a unique booking reference (`SMP-...`).
    - Customer dashboard (`/dashboard`) separating upcoming and past/cancelled bookings, with configurable cancellation rules.
- **Admin Console (`/admin`)**
    - Overview dashboard with revenue & booking metrics, 7-day revenue trend chart, and venue breakdown.
    - Bookings management (search, filter, confirm pending bookings, cancel with reason).
    - Venues & 7-day opening hours CRUD.
    - Courts, hourly pricing, facility assignments, status (`active`, `maintenance`, `inactive`), and photo gallery CRUD.
    - Facilities CRUD, customer account management, and configurable booking rules (`/admin/settings`).

## Demo Accounts

Seeded automatically by `DatabaseSeeder` (password for all accounts is `password`):

| Role              | Email                      | Password   |
| :---------------- | :------------------------- | :--------- |
| **Administrator** | `admin@smashpoint.test`    | `password` |
| **Customer**      | `customer@smashpoint.test` | `password` |
| **Customer**      | `maya@smashpoint.test`     | `password` |
| **Customer**      | `liam@smashpoint.test`     | `password` |

## Local Setup

1. **Install PHP & JS dependencies**

    ```bash
    composer install
    npm install
    ```

2. **Environment & Database**

    ```bash
    cp .env.example .env
    php artisan key:generate
    ```

    By default `.env` uses SQLite (`database/database.sqlite`). Ensure the SQLite file exists (or configure MySQL/PostgreSQL in `.env`):

    ```bash
    php -r "file_exists('database/database.sqlite') || touch('database/database.sqlite');"
    ```

3. **Run Migrations & Seed Demo Data**

    ```bash
    php artisan migrate:fresh --seed
    ```

4. **Build Frontend Assets & Start Dev Server**
    ```bash
    npm run build
    php artisan serve
    ```
    Or run Laravel + Vite concurrently during development:
    ```bash
    composer run dev
    ```
    Visit `http://localhost:8000` (or your Laravel Herd `.test` URL).

## Quality Checks & Tests

```bash
# TypeScript typecheck
npm run types:check

# Frontend lint & format check
npm run check

# Production Vite build
npm run build

# PHP tests (Pest)
php artisan test

# Laravel Pint code style check
vendor/bin/pint --test
```
