# Project Viva Questions & Answers (30+)

Prepared answers for your college viva. Keep them short and confident.

---

## A. Project Functionality

**1. What is your project?**
An Inventory and Billing Management System — a web application for a small retail
shop to manage products, inventory, customers, billing and sales.

**2. What are the main modules?**
Dashboard, Product Management, Inventory Management, Customer Management, Billing,
and Sales.

**3. What happens when a bill is generated?**
The system validates the customer, calculates each line amount, subtotal, GST and
total, saves the bill with a unique bill number, and automatically reduces the
stock of every product sold.

**4. How is the bill number generated?**
It combines the date and time with a running count, e.g.
`INV-20261111-1430-07`, so every bill number is unique and readable.

**5. How do you prevent overselling?**
Before reducing stock, `ProductService.reduceStock` checks that the requested
quantity is not greater than the available stock, otherwise it throws an error
and the whole bill is rolled back.

**6. How are low-stock products found?**
Each product has a `lowStockThreshold`. `Product.isLowStock()` returns true when
`stock <= threshold`. The dashboard and inventory page list those products.

**7. How is GST handled?**
GST is a percentage entered on the billing screen (default 18%, configurable in
`application.properties`). `gstAmount = subtotal × gstRate / 100` and
`total = subtotal + gstAmount`.

**8. Can you search products?**
Yes, by ID (if the input is a number) or by name using a case-insensitive
“contains” query.

---

## B. Java OOP Concepts

**9. What is a class and an object? Give an example from your project.**
A class is a blueprint; an object is a real instance. `Product` is a class; a
specific product like *Basmati Rice* created with `new Product(...)` is an object.

**10. What is encapsulation and where did you use it?**
Keeping fields private and exposing them through getters/setters. In `Product`,
`price` and `stock` are private and their setters reject negative values, so the
object can never be invalid.

**11. What is inheritance and where is it used?**
Reusing a parent class's members in a child. `Customer extends Person`, so
Customer gets `name`, `phone`, `email` from `Person`.

**12. What is abstraction?**
Hiding details behind a simple contract. `Person` is an abstract class with an
abstract method `getRole()`; interfaces `Billable` and `GenericService` describe
*what* to do, not *how*.

**13. Difference between abstract class and interface?**
An abstract class can have fields and some implemented methods and is extended
(single inheritance). An interface is a pure contract (mostly method signatures)
and a class can implement many interfaces. I used an abstract class for `Person`
and interfaces for services and repositories.

**14. What is an interface? Give an example.**
A contract of methods. `GenericService<T,ID>` declares `findAll`, `findById`,
`save`, `deleteById`. `ProductService` and `CustomerService` implement it.

**15. What is polymorphism?**
“Many forms”. A `GenericService` reference can point to either a `ProductService`
or a `CustomerService` object, and the correct method runs at runtime.

**16. What is method overriding? Example?**
A child class replacing a parent/interface method. `Customer.getRole()` overrides
the abstract `Person.getRole()` and returns "CUSTOMER".

**17. Difference between overloading and overriding?**
Overloading = same method name, different parameters, same class (compile-time).
Overriding = same signature, in a subclass (run-time). My entities use multiple
constructors (overloading) and `getRole()` is overridden.

**18. What are constructors? Which did you use?**
Special methods that build objects. Every entity has a **no-argument**
constructor (needed by JPA) and a **parameterized** constructor for creating
objects in code.

**19. Why is `Person` abstract?**
Because a generic “person” should never be created directly; only concrete people
like `Customer` should exist. It also forces children to define `getRole()`.

**20. Where is composition (has-a) used?**
A `Bill` **has-a** list of `BillItem` objects. The bill is made up of its items.

---

## C. Spring Boot & Architecture

**21. What is Spring Boot?**
A framework that makes it easy to build Java web apps. It auto-configures the
server, database and templates so you write less boilerplate.

**22. Explain your architecture.**
Three layers: **Controller** (handles web requests) → **Service** (business
logic) → **Repository** (database). Entities model the data. Thymeleaf renders
HTML.

**23. What is the difference between `@Controller` and `@RestController`?**
`@Controller` returns an HTML view name (we use this). `@RestController` returns
JSON data for APIs.

**24. What is dependency injection?**
Spring creates objects and passes them where needed. My controllers receive their
services through the constructor instead of calling `new` themselves.

**25. What does `@Transactional` do in billing?**
It makes `createBill` all-or-nothing: if any product lacks stock, every change is
undone, so the database is never left half-updated.

**26. What is Thymeleaf?**
A server-side template engine that fills HTML pages with Java data using `th:`
attributes before sending them to the browser.

**27. What is Spring Data JPA?**
A library that maps Java objects to database tables and gives ready-made CRUD
methods. We only declare repository interfaces; Spring writes the code.

---

## D. Database

**28. Which database and why?**
H2 in file mode — no installation needed and data survives restarts, which is
perfect for a college project.

**29. What tables exist and how are they related?**
`products`, `customers`, `bills`, `bill_items`. A customer has many bills
(one-to-many); a bill has many bill items (one-to-many).

**30. What are primary and foreign keys in your schema?**
Each table's `id` is the primary key. `bills.customer_id` and `bill_items.bill_id`
are foreign keys linking the tables.

**31. What is CRUD and how do you do it?**
Create, Read, Update, Delete. `JpaRepository` provides `save`, `findAll`,
`findById`, `deleteById`, which run the matching SQL automatically.

**32. Does your data persist after restart?**
Yes. H2 is file-based (`jdbc:h2:file:./data/inventorydb`), so everything is saved
to disk.

---

## E. Limitations & Future Enhancements

**33. What are the limitations?**
Single-user (no login/roles), no payment gateway, basic reports, and H2 is meant
for small/local use rather than large production.

**34. What future enhancements are possible?**
User login with roles (admin/cashier), PDF invoice export, charts and monthly
reports, barcode scanning, switching to MySQL/PostgreSQL, and purchase/supplier
management.

**35. Why didn't you use React or microservices?**
To keep the project simple, reliable and fully explainable as a beginner OOP
project within the deadline. Server-rendered Thymeleaf meets all requirements.
