# Project Presentation

**Project Title:** Inventory and Billing Management System
**Course:** B.Tech (AI & ML) — Object-Oriented Programming Project

---

## 1. Abstract

The Inventory and Billing Management System is a Java-based full-stack web
application designed for small retail shops. It allows a shopkeeper to manage
products, track inventory, maintain customer records, generate GST bills with a
printable invoice, and review sales — all from a clean, modern dashboard. The
project is built using Spring Boot, Spring MVC, Spring Data JPA, Thymeleaf and an
H2 file-based database, and is primarily intended to demonstrate core
Object-Oriented Programming concepts in a real, working application.

---

## 2. Problem Statement

Small retail shops often rely on manual registers or memory to track stock and
prepare bills. This leads to calculation mistakes, selling items that are out of
stock, forgetting to reorder low-stock products, and no proper record of past
sales. A simple, affordable, computerised system is needed to solve these
day-to-day problems.

---

## 3. Objectives

- Maintain a digital catalogue of products with price and stock.
- Prevent negative stock and overselling.
- Highlight low-stock products for timely reordering.
- Store customer details for quick billing.
- Generate accurate bills with configurable GST and a printable invoice.
- Automatically update inventory after each sale.
- Provide a dashboard and sales summary for quick decision-making.
- Demonstrate OOP concepts in a clean, layered architecture.

---

## 4. Existing System

- Manual pen-and-paper registers or basic spreadsheets.
- **Drawbacks:** error-prone totals, no stock validation, no low-stock alerts,
  hard to search records, no automatic invoice, and poor record keeping.

---

## 5. Proposed System

A web-based application where the shopkeeper can perform all tasks from the
browser:

- Automatic, accurate bill calculations (subtotal, GST, total).
- Real-time stock updates and overselling prevention.
- Instant search for products and customers.
- Printable, professional invoices with unique bill numbers.
- Persistent storage so data is never lost between sessions.

---

## 6. Hardware and Software Requirements

**Hardware**
- Any computer with 4 GB RAM or more.
- 500 MB free disk space.

**Software**
- Java JDK 17 or newer.
- Apache Maven 3.8+.
- Any modern web browser (Chrome, Edge, Firefox).
- (Optional) IntelliJ IDEA / Eclipse / VS Code.

**Technologies**
- Spring Boot 3.2.5, Spring MVC, Spring Data JPA.
- Thymeleaf, HTML, CSS, JavaScript.
- H2 Database (file-based).

---

## 7. Modules

1. **Dashboard** — totals, recent bills, low-stock alerts, navigation.
2. **Product Management** — add, view, search, update, delete products.
3. **Inventory Management** — stock levels, updates, low-stock list, no negatives.
4. **Customer Management** — add, view, search, edit customers.
5. **Billing** — select customer, add products, GST, invoice, stock reduction.
6. **Sales** — list of bills, total sales, individual bill details.

---

## 8. Advantages

- Simple and beginner-friendly, yet looks like a real product.
- No external database installation — easy to run anywhere.
- Accurate billing and automatic inventory updates.
- Data persists across restarts.
- Clean, layered OOP design that is easy to explain.
- Responsive UI that works on laptop and mobile.

---

## 9. Limitations

- Single-user; no login or user roles yet.
- No online payment gateway.
- Reports are basic (totals and lists).
- H2 is best for small/local use, not heavy multi-branch production.

---

## 10. Future Enhancements

- User authentication with admin and cashier roles.
- PDF invoice download and email receipts.
- Graphical sales reports (daily/monthly charts).
- Barcode scanning for faster billing.
- Supplier and purchase-order management.
- Migration to MySQL/PostgreSQL for larger shops.

---

## 11. Conclusion

The Inventory and Billing Management System successfully digitises the core
day-to-day operations of a small retail shop. It fulfils all the required
features — product, inventory, customer, billing and sales management — while
clearly demonstrating Object-Oriented Programming concepts such as classes,
encapsulation, inheritance, abstraction, interfaces, polymorphism and method
overriding. Built on a clean Spring Boot layered architecture with a persistent
database, the project is reliable, easy to run, and simple enough for a beginner
to fully understand and confidently present.
