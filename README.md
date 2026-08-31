# Avis Sales CRM | Vehicle Sales & Business Intelligence

An interactive local sales CRM and inventory management web application built with Next.js and Tailwind CSS, running live on Vercel.

## Architectural Philosophy & Overview

Avis Sales CRM operates as a modern web application structured around the **Next.js App Router**, cleanly separating server-side API endpoints from client-side interactive views (`'use client'`). 

The application connects daily vehicle sales operations directly to customer relationship management and automated business intelligence reporting. By processing transaction records through custom REST API handlers, the system aggregates sales data, tracks payment methods, fuel types, and monitors operational metrics such as service/garage returns in real-time. The architecture emphasizes modular components, strict type safety via TypeScript, and responsive UI layouts powered by Tailwind CSS.

## Tech Stack

* **Framework:** Next.js (App Router, Server & Client Components)
* **Styling:** Tailwind CSS (Utility-first responsive design)
* **Language:** TypeScript / React 
* **Database & Persistence:** Custom API routing supporting JSON/Database operations
* **Hosting & Deployment:** Vercel (Automatic continuous deployment linked to the GitHub repository)

## Codebase Structure & File Breakdown

The project follows an organized Next.js directory layout designed for scalability and clear separation of concerns:

* `app/page.tsx`: The primary entry point and operational dashboard form. It handles complex user input for sales data, comprehensive customer information, vehicle specifications (mileage, fuel types, purchase values), and transaction specifics.
* `app/history/page.tsx`: Controls the comprehensive sales history view (`/history`). It features dynamic text-based search filtering across multiple fields (customer name, phone, email, vehicle models) and provides interactive modal views for inspecting, editing, or deleting past records, including the specialized garage return parameter (`garageReturn`).
* `app/reports/page.tsx`: Controls the Business Intelligence & Reports view (`/reports`). It implements dynamic date-range filtering (daily, weekly, monthly, yearly, or all) and automated KPI calculations for total profits, sales volumes, average margins, and category distribution percentages.
* `app/api/sales/route.ts`: Serves as the backend API routing layer for managing data persistence, securely processing CRUD operations (`GET`, `POST`, `PUT`, `DELETE`) to handle transaction records.
* `types/sale.ts`: Defines the core TypeScript interfaces and types for sales records, ensuring strict type safety and data consistency across client components and backend API routes.

## Core Features & Operations

* **Real-time Data Entry & Validation:** Form submissions capture complete customer profiles alongside technical vehicle details, instantly updating the central database.
* **Interactive History & Management Modals:** Allows users to audit historical sales, instantly filter records via an intuitive search bar, and modify entries on-the-fly through state-managed modals.
* **Business Intelligence Dashboard:** Automatically aggregates metrics to display high-level KPIs, payment method breakdowns (Cash vs. Loan), fuel type preferences, and service return error rates.

## Deployment & Hosting

The project is hosted live on **Vercel**, configured to automatically build and deploy updates directly from the main branch of the GitHub repository. Production builds rely on Next.js optimized bundling, server-side rendering advantages, and serverless API routing.
