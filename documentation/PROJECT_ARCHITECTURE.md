# Project Architecture

This document explains **how the whole Inventory and Billing Management System is
put together**, in plain language for a beginner.

---

## 1. The Big Picture

The application follows the classic **three-layer web architecture** plus a
database. Think of it like a restaurant:

```
   Browser (customer)                    Spring Boot Application (kitchen)                 H2 Database (store room)
 ┌───────────────────┐   HTTP request  ┌──────────────────────────────────────────┐   SQL  ┌──────────────────┐
 │  HTML page shown   │ ─────────────▶ │ Controller ─▶ Service ─▶ Repository ─▶ DB │ ─────▶ │ Tables with data │
 │  (Thymeleaf)       │ ◀───────────── │   (returns a rendered HTML page back)      │ ◀───── │                  │
 └───────────────────┘   HTML response └──────────────────────────────────────────┘        └──────────────────┘
```

- **Browser** = the waiter taking the order to the customer.
- **Controller** = the waiter who receives the order inside the kitchen.
- **Service** = the chef who actually cooks (business logic / rules).
- **Repository** = the store-keeper who fetches/saves ingredients.
- **Database** = the store room where everything is kept permanently.

---

## 2. Technology Roles

| Technology | Role in the project |
|-----------|---------------------|
| **Spring Boot** | Starts everything, wires objects together, runs an embedded web server (Tomcat) on port 8080. |
| **Spring MVC** | Maps web URLs (like `/products`) to Java methods in controllers. |
| **Thymeleaf** | Turns Java data into real HTML pages on the server. |
| **Spring Data JPA (Hibernate)** | Converts Java objects to database rows and back, so we never write SQL by hand. |
| **H2 Database** | A tiny file-based SQL database that needs no installation. |
| **HTML / CSS / JS** | The look of the site and a little interactivity on the billing page. |

---

## 3. Request Flow (step by step)

Example: the shopkeeper opens the **Products** page.

1. Browser sends `GET /products` to the server.
2. **Spring MVC** sees the URL and calls `ProductController.list(...)`.
3. The controller asks **`ProductService`** for the product list.
4. The service asks **`ProductRepository`** (Spring Data JPA) to run the query.
5. The repository talks to the **H2 database** and returns `Product` objects.
6. The controller puts those products into the **`Model`** and returns the name
   `"products/list"`.
7. **Thymeleaf** opens `products/list.html`, fills in the data, and produces
   finished HTML.
8. The HTML travels back to the browser and is displayed.

Example: the shopkeeper **generates a bill** (a write operation).

1. Browser sends `POST /billing/create` with the customer id, GST and the chosen
   products + quantities.
2. `BillingController.createBill(...)` builds a `BillRequest` object from the form.
3. It calls `BillingService.createBill(request)`.
4. The service: validates the customer, loops over products, calls
   `ProductService.reduceStock(...)` for each (which **blocks overselling**),
   creates a `Bill` with `BillItem`s, recalculates totals (subtotal + GST), and
   saves the bill.
5. Stock in the database is now lower, and a new bill row exists.
6. The controller redirects to `/billing/invoice/{id}` to show a printable invoice.

---

## 4. Package Responsibilities

```
com.shop.inventory
├── InventoryBillingApplication   -> the main() method; starts Spring Boot
├── model/                        -> the "nouns" of the system = database entities
│     ├── Person        (abstract parent; abstraction + inheritance)
│     ├── Customer      (extends Person)
│     ├── Product
│     ├── Bill
│     └── BillItem
├── repository/                   -> interfaces that read/write the database
│     ├── ProductRepository
│     ├── CustomerRepository
│     └── BillRepository
├── service/                      -> business rules / logic
│     ├── GenericService (interface) + Billable (interface)
│     ├── ProductService, CustomerService
│     ├── BillingService (implements Billable)
│     └── DashboardService
├── controller/                   -> handle web requests, pick the HTML page
│     ├── DashboardController, ProductController, InventoryController
│     ├── CustomerController, BillingController, SalesController
├── dto/                          -> BillRequest (carries form data)
└── config/                       -> DataInitializer (loads sample data once)
```

**Golden rule of the layers:** Controllers talk to Services, Services talk to
Repositories, Repositories talk to the Database. A controller never talks to the
database directly. This separation keeps each class small and easy to explain.

---

## 5. Frontend ↔ Backend ↔ Database Communication

- **Frontend to Backend:** Plain HTML `<form>` elements submit data using `GET`
  (for search) or `POST` (for save/delete/billing). There is no separate API or
  JavaScript framework &mdash; the server returns full HTML pages. This is the
  simplest possible model and perfect for a beginner project.
- **Backend to Database:** Spring Data JPA (Hibernate) maps each entity class to
  a table. Calling `repository.save(product)` runs an `INSERT` or `UPDATE` for us.
- **Persistence:** H2 is configured in *file* mode
  (`jdbc:h2:file:./data/inventorydb`), so the data is written to disk and
  **survives restarts**.

---

## 6. Why This Architecture?

- It is the **standard industry pattern** (Controller → Service → Repository), so
  it looks professional in a viva.
- Each concept of OOP maps naturally onto a layer (entities = objects,
  repositories/services = interfaces & polymorphism, inheritance in the model).
- It avoids heavy tools (no Docker, no microservices, no external DB), so it is
  reliable to run on any laptop before the deadline.
