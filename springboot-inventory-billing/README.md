# Inventory and Billing Management System

A complete, beginner-friendly **Java full-stack web application** for a small retail
shop. It manages products, inventory, customers, billing and sales, and is built
as a college **Object-Oriented Programming (OOP)** project.

> This folder is the **actual project you submit and run**. It is a standard
> Spring Boot + Maven application that runs on your own computer with one command.

---

## 1. Project Introduction

ShopFlow is a server-rendered website (no React/Angular). The shopkeeper can:

- see a **dashboard** with totals and recent bills,
- **add / search / edit / delete products**,
- **track and adjust inventory**, with low-stock alerts and no negative stock,
- **manage customers**,
- create a **bill**, add multiple products, apply **GST**, and print an **invoice**,
- review **sales** and total revenue.

When a bill is generated, the product stock is **reduced automatically**.

---

## 2. Features

| Module | What it does |
|--------|--------------|
| Dashboard | Total products, total stock, total sales, customers, recent bills, low-stock alerts |
| Products | Add, view, search (by ID or name), update, delete, price & stock, input validation |
| Inventory | View stock, update quantities, low-stock list, prevents negative stock |
| Customers | Add, view, search, edit, delete |
| Billing | Select customer, add many products, quantities, live totals, configurable GST, unique bill number, printable invoice, automatic stock reduction |
| Sales | List of all bills, total sales, individual bill details |

---

## 3. Technology Stack

- **Java 17**
- **Spring Boot 3.2.5** (Spring MVC, Spring Data JPA)
- **Thymeleaf** server-side HTML templates
- **H2 Database** (file-based, so data survives restarts)
- **Maven** build tool
- **HTML + CSS + a little JavaScript** for the frontend

---

## 4. Prerequisites

Install these once on your computer:

1. **Java JDK 17 or newer** &mdash; check with: `java -version`
2. **Apache Maven 3.8+** &mdash; check with: `mvn -version`

> If you use IntelliJ IDEA or Eclipse, both come with Maven built in and you can
> simply open the folder and press **Run** on `InventoryBillingApplication`.

---

## 5. Installation

1. Copy/extract the `springboot-inventory-billing` folder to your computer.
2. Open a terminal **inside that folder** (the one containing `pom.xml`).

---

## 6. How to Run the Application

Using Maven (recommended):

```bash
mvn spring-boot:run
```

Or build a runnable JAR and start it:

```bash
mvn clean package
java -jar target/inventory-billing-1.0.0.jar
```

To run the automated tests:

```bash
mvn test
```

---

## 7. How to Access the Website

Once you see `Started InventoryBillingApplication` in the console, open your
browser at:

```
http://localhost:8080
```

Sample data (8 products and 4 customers) is loaded automatically the first time.

---

## 8. Database Information

- Engine: **H2**, file-based.
- The database file is created automatically at `./data/inventorydb.mv.db`
  inside the project folder.
- Because it is a **file** (not in-memory), your products, customers and bills
  **survive application restarts**.
- You can inspect the data in the browser-based **H2 Console**:
  - URL: `http://localhost:8080/h2-console`
  - JDBC URL: `jdbc:h2:file:./data/inventorydb`
  - User: `sa`  &nbsp; Password: *(leave blank)*

To reset all data, stop the app and delete the `data/` folder.

---

## 9. Project Structure (short)

```
src/main/java/com/shop/inventory/
  InventoryBillingApplication.java   (main class)
  model/        -> Product, Customer, Bill, BillItem, Person (entities)
  repository/   -> Spring Data JPA interfaces (database access)
  service/      -> business logic (ProductService, BillingService, ...)
  controller/   -> handle web requests, return Thymeleaf pages
  dto/          -> BillRequest (form data carrier)
  config/       -> DataInitializer (sample data)
src/main/resources/
  templates/    -> Thymeleaf HTML pages
  static/css/js -> stylesheet and billing script
  application.properties -> configuration (database, GST default, etc.)
```

See the **`documentation/`** folder for deep, beginner-friendly explanations and
viva preparation.
