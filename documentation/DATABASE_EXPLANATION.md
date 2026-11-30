# Database Explanation

This document explains the database used by the Inventory and Billing system in
simple terms.

---

## 1. Which Database?

We use **H2**, a small SQL database written in Java. We run it in **file mode**,
meaning all data is saved to a file on disk:

```
jdbc:h2:file:./data/inventorydb
```

The file `data/inventorydb.mv.db` is created automatically. Because it is a real
file (not kept only in memory), **your data survives when you restart the app**.

We did **not** choose MySQL/PostgreSQL because those need separate installation
and setup. H2 needs nothing extra, which is safer before a deadline.

---

## 2. Tables

Spring Data JPA (Hibernate) creates the tables automatically from the Java entity
classes. There are **four** tables:

### `products`
| Column | Type | Notes |
|--------|------|-------|
| id | BIGINT | **Primary key**, auto-generated |
| name | VARCHAR | product name |
| sku | VARCHAR | short product code |
| category | VARCHAR | e.g. Groceries |
| price | DOUBLE | selling price |
| stock | INT | units available |
| low_stock_threshold | INT | alert level |

### `customers`
| Column | Type | Notes |
|--------|------|-------|
| id | BIGINT | **Primary key**, auto-generated |
| name | VARCHAR | from the `Person` parent class |
| phone | VARCHAR | from `Person` |
| email | VARCHAR | from `Person` |
| address | VARCHAR | Customer-only field |

> Note: because `Customer extends Person` and `Person` is `@MappedSuperclass`,
> the `name`, `phone`, `email` columns live inside the **customers** table.

### `bills`
| Column | Type | Notes |
|--------|------|-------|
| id | BIGINT | **Primary key** |
| bill_number | VARCHAR | unique human-readable code, e.g. INV-20261111-1430-07 |
| customer_id | BIGINT | **Foreign key** → `customers.id` |
| subtotal | DOUBLE | sum of all line amounts |
| gst_rate | DOUBLE | GST percentage used |
| gst_amount | DOUBLE | calculated GST money |
| total | DOUBLE | subtotal + gst_amount |
| created_at | TIMESTAMP | when the bill was made |

### `bill_items`
| Column | Type | Notes |
|--------|------|-------|
| id | BIGINT | **Primary key** |
| bill_id | BIGINT | **Foreign key** → `bills.id` |
| product_id | BIGINT | which product was sold |
| product_name | VARCHAR | copied at sale time (history) |
| unit_price | DOUBLE | price at sale time |
| quantity | INT | how many sold |
| amount | DOUBLE | unit_price × quantity |

---

## 3. Primary Keys and Foreign Keys

- A **primary key** uniquely identifies each row. Every table has an `id` that the
  database auto-generates (`@GeneratedValue(strategy = IDENTITY)`).
- A **foreign key** is a column that points to the primary key of another table,
  creating a relationship:
  - `bills.customer_id` → `customers.id` (each bill belongs to one customer)
  - `bill_items.bill_id` → `bills.id` (each line item belongs to one bill)

---

## 4. Relationships

```
customers  1 ─────◀ many  bills  1 ─────◀ many  bill_items  ▶── refers to  products
```

- **Customer → Bills: One-to-Many.** One customer can have many bills. In Java:
  `@ManyToOne` on `Bill.customer`.
- **Bill → BillItems: One-to-Many.** One bill contains many line items. In Java:
  `@OneToMany(mappedBy = "bill")` on `Bill.items` and `@ManyToOne` on
  `BillItem.bill`.
- **BillItem → Product:** we store the `product_id` plus a *copy* of the name and
  price at the time of sale, so old invoices stay correct even if the product's
  price later changes.

---

## 5. CRUD Operations

CRUD = **C**reate, **R**ead, **U**pdate, **D**elete. Spring Data JPA gives us
these for free through `JpaRepository`:

| Operation | Java call | SQL run for us |
|-----------|-----------|----------------|
| Create | `repository.save(newProduct)` | `INSERT INTO products ...` |
| Read all | `repository.findAll()` | `SELECT * FROM products` |
| Read one | `repository.findById(id)` | `SELECT * FROM products WHERE id = ?` |
| Update | `repository.save(existingProduct)` | `UPDATE products SET ... WHERE id = ?` |
| Delete | `repository.deleteById(id)` | `DELETE FROM products WHERE id = ?` |

Examples in this project:
- **Create/Update product:** `ProductController.save` → `ProductService.save` →
  `ProductRepository.save`.
- **Read products (with search):** `ProductService.search` uses
  `findByNameContainingIgnoreCase`.
- **Delete product:** `ProductController.delete` → `deleteById`.
- **Create a bill (and reduce stock):** `BillingService.createBill` saves the bill
  and updates product rows inside a single `@Transactional` method.

---

## 6. Viewing the Data Yourself

While the app is running, open the **H2 Console** in your browser:

- URL: `http://localhost:8080/h2-console`
- JDBC URL: `jdbc:h2:file:./data/inventorydb`
- Username: `sa`, Password: *(blank)*

You can then run SQL like `SELECT * FROM bills;` to see your data.
