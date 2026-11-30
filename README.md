# Inventory and Billing Management System

A beginner-friendly **Object-Oriented Programming (OOP)** college project for a
small retail shop: manage products, inventory, customers, billing and sales.

This repository contains **two things**:

---

## 1. `springboot-inventory-billing/`  — YOUR SUBMISSION (Java)

The real, ready-to-run **Java full-stack web application** built exactly as
required with:

- **Java 17 + Spring Boot 3.2.5** (Spring MVC, Spring Data JPA)
- **Thymeleaf** server-side HTML templates
- **H2 file-based database** (data survives restarts, no install needed)
- **Maven** build tool

**Run it on your laptop:**

```bash
cd springboot-inventory-billing
mvn spring-boot:run        # then open http://localhost:8080
```

(Requires JDK 17+ and Maven. Run tests with `mvn test`.)

See `springboot-inventory-billing/README.md` for full instructions.

---

## 2. `documentation/`  — LEARNING & VIVA DELIVERABLES

Beginner-friendly explanations and viva preparation:

| File | Contents |
|------|----------|
| `PROJECT_ARCHITECTURE.md` | How frontend, backend and database work together |
| `JAVA_CODE_EXPLANATION.md` | Every important class, OOP concept and annotation explained |
| `DATABASE_EXPLANATION.md` | Tables, keys, relationships, CRUD |
| `FRONTEND_EXPLANATION.md` | HTML/CSS/JS + Thymeleaf + forms |
| `PROJECT_VIVA_QUESTIONS.md` | 35 viva questions with answers |
| `PROJECT_PRESENTATION.md` | Abstract, objectives, modules, advantages, conclusion |

---

## Bonus: Live Online Demo (this deployed site)

Because the Java app can only run on your own computer, this repo also includes a
**React + Supabase mirror** of the exact same system (same screens and features)
so you can show a **live, clickable website** to your evaluators. The Java project
in `springboot-inventory-billing/` is the code you actually submit.

> Note: The `src/` and `api/` folders are the live-demo mirror only. Your graded
> Java source code lives entirely inside `springboot-inventory-billing/`.

---

## OOP Concepts Demonstrated (in the Java project)

| Concept | Location |
|---------|----------|
| Class & Object | `model/Product`, `Customer`, `Bill`, `BillItem` |
| Encapsulation | private fields + validating setters (`Product.setStock`) |
| Inheritance | `Customer extends Person` |
| Abstraction | abstract class `Person`; interfaces `Billable`, `GenericService` |
| Interface | `GenericService`, `Billable`, Spring Data repositories |
| Polymorphism | `ProductService`/`CustomerService` as `GenericService` |
| Method Overriding | `Customer.getRole()` overrides `Person.getRole()` |
| Constructors | no-arg + parameterized in every entity |
