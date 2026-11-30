# Java Code Explanation (Beginner-Friendly)

This document explains the important Java classes **one by one**: their
variables, constructors, methods, and the OOP concepts they demonstrate. It also
explains the annotations and how objects talk to each other.

> Tip for your viva: for every OOP concept, point to the exact class listed here.

---

## OOP Concept Map (memorise this table)

| OOP Concept | Where it is in this project | Why it is there |
|-------------|-----------------------------|-----------------|
| **Class & Object** | `Product`, `Customer`, `Bill`, `BillItem` | The real-world "things" the shop deals with. |
| **Encapsulation** | All entities: private fields + public getters/setters; `Product.setPrice/ setStock` validate input | Protects data from invalid values. |
| **Inheritance** | `Customer extends Person` | Customer reuses name/phone/email from Person. |
| **Abstraction** | abstract class `Person` with abstract `getRole()`; interfaces `Billable`, `GenericService` | Hide details behind a simple contract. |
| **Interface** | `GenericService`, `Billable`, and the Spring Data `...Repository` interfaces | Define *what* must be done, not *how*. |
| **Polymorphism** | `ProductService` & `CustomerService` both are a `GenericService`; `BillingService` is a `Billable` | One type, many concrete forms. |
| **Method Overriding** | `Customer.getRole()` overrides `Person.getRole()`; service methods override interface methods | Child provides its own version. |
| **Constructors** | No-arg + parameterized constructors in every entity | Create objects in valid states. |

---

## 1. `Person` (abstract class) — Abstraction + Inheritance

```java
@MappedSuperclass
public abstract class Person {
    private String name;
    private String phone;
    private String email;
    protected Person() {}
    protected Person(String name, String phone, String email) { ... }
    public abstract String getRole();      // no body!
    // getters / setters
}
```

- **abstract class**: you can *never* write `new Person()`. It exists only to be
  a parent. This is **abstraction** — it describes a general idea of a "person".
- **abstract method `getRole()`**: declared but has no body. Every child class is
  *forced* to write its own version.
- **`@MappedSuperclass`**: tells JPA to copy these fields into the child's table
  (so the `customers` table has name, phone, email columns).
- Fields are **private** = **encapsulation**.

## 2. `Customer` (extends Person) — Inheritance + Overriding

```java
@Entity @Table(name = "customers")
public class Customer extends Person {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String address;

    public Customer() { super(); }
    public Customer(String name, String phone, String email, String address) {
        super(name, phone, email);   // send values up to Person
        this.address = address;
    }
    @Override public String getRole() { return "CUSTOMER"; }
}
```

- **`extends Person`** = **inheritance**. Customer automatically has name, phone,
  email without rewriting them.
- **`super(...)`** calls the parent constructor.
- **`@Override getRole()`** = **method overriding / polymorphism**. Customer gives
  its own answer ("CUSTOMER"). If tomorrow we add an `Employee extends Person`, it
  could return "EMPLOYEE" — same method name, different behaviour.
- **Annotations:** `@Entity` = this class is a database table; `@Id` = primary
  key; `@GeneratedValue(IDENTITY)` = the database creates the id automatically.

## 3. `Product` — Encapsulation with validation

```java
private double price;
private int stock;

public void setPrice(double price) {
    if (price < 0) throw new IllegalArgumentException("Price cannot be negative");
    this.price = price;
}
public void setStock(int stock) {
    if (stock < 0) throw new IllegalArgumentException("Stock cannot be negative");
    this.stock = stock;
}
public boolean isLowStock() { return stock <= lowStockThreshold; }
```

- The fields are **private**; the only way to change them is through setters.
- The setters **validate** input, so a `Product` object can never hold a negative
  price or stock. This is the real benefit of **encapsulation**.
- `isLowStock()` is **behaviour that belongs to the object** — the product itself
  knows when it is low.

## 4. `Bill` and `BillItem` — Objects that collaborate

`Bill` holds a list of `BillItem` objects and knows how to total itself:

```java
public void addItem(BillItem item) { item.setBill(this); items.add(item); }

public void recalculateTotals() {
    double sub = 0;
    for (BillItem item : items) sub += item.getAmount();
    subtotal = round(sub);
    gstAmount = round(sub * gstRate / 100.0);
    total = round(subtotal + gstAmount);
}
```

- A `Bill` **has-many** `BillItem`s (composition). `@OneToMany` / `@ManyToOne`
  annotations describe this relationship to the database.
- Each `BillItem` computes its own `amount = unitPrice × quantity`.
- The money maths lives **inside the objects**, not scattered in controllers.

## 5. `GenericService<T, ID>` — Interface + Generics

```java
public interface GenericService<T, ID> {
    List<T> findAll();
    T findById(ID id);
    T save(T entity);
    void deleteById(ID id);
}
```

- An **interface** lists *what* a service must do, not *how*.
- `<T, ID>` are **generics**: `T` becomes `Product` or `Customer`, `ID` becomes
  `Long`.
- Both `ProductService implements GenericService<Product, Long>` and
  `CustomerService implements GenericService<Customer, Long>`. Because they share
  one interface, they can be used **polymorphically**.

## 6. `Billable` + `BillingService` — Abstraction of the key action

```java
public interface Billable { Bill createBill(BillRequest request); }

@Service
public class BillingService implements Billable {
    @Override @Transactional
    public Bill createBill(BillRequest request) {
        // validate customer, loop products, reduce stock, build bill, total it, save
    }
}
```

- `Billable` hides the complex bill-creation behind a single, simple method.
- `@Transactional` means: if any step fails (e.g. the 3rd product has no stock),
  **all** changes roll back, so the database never ends up half-updated.
- `BillingService` **uses** `ProductService` and `CustomerService` — this is how
  **objects communicate**: one object calls another object's public methods.

## 7. Repositories — Interfaces implemented *by Spring*

```java
public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByNameContainingIgnoreCase(String keyword);
    List<Product> findByStockLessThanEqual(int threshold);
}
```

- We only write the **interface**. At start-up Spring creates the real class.
- By naming a method `findByNameContainingIgnoreCase`, Spring auto-generates the
  SQL `WHERE lower(name) LIKE %keyword%`. This is abstraction taken to the max.

## 8. Controllers — the web entry points

```java
@Controller
@RequestMapping("/products")
public class ProductController {
    private final ProductService productService;
    public ProductController(ProductService productService) {  // constructor injection
        this.productService = productService;
    }
    @GetMapping
    public String list(@RequestParam(required=false) String q, Model model) {
        model.addAttribute("products", productService.search(q));
        return "products/list";   // name of the Thymeleaf page
    }
}
```

- **`@Controller`**: returns an HTML page name (not JSON).
- **`@GetMapping` / `@PostMapping`**: connect a URL to a method.
- **`@RequestParam`**: read a value from the query string or form.
- **`@PathVariable`**: read a value from the URL path (e.g. `/edit/5` → `id = 5`).
- **`Model`**: the "box" used to carry data from Java into the HTML template.
- **Constructor injection**: Spring automatically passes the needed service in —
  you never call `new ProductService()` yourself.

---

## 9. How Data Moves Through the Application (summary)

```
HTML form  ─▶  Controller (@RequestParam / @ModelAttribute)
           ─▶  Service (business rules, validation)
           ─▶  Repository (JpaRepository)
           ─▶  H2 Database (rows)
           ─▶  back up as Java objects
           ─▶  Model + Thymeleaf  ─▶  HTML page to the browser
```

## 10. The Important Annotations (cheat sheet)

| Annotation | Meaning |
|-----------|---------|
| `@SpringBootApplication` | Marks the main class; turns on auto-configuration & scanning. |
| `@Controller` | Handles web requests, returns a view (HTML page) name. |
| `@Service` | A class that holds business logic; managed by Spring. |
| `@Entity` / `@Table` | This class maps to a database table. |
| `@Id` / `@GeneratedValue` | Primary key / auto-generated id. |
| `@ManyToOne` / `@OneToMany` | Relationships between tables. |
| `@MappedSuperclass` | Parent fields are stored in the child's table. |
| `@GetMapping` / `@PostMapping` | Map a URL to a method. |
| `@RequestParam` / `@PathVariable` / `@ModelAttribute` | Read request data. |
| `@Transactional` | Run the method as one all-or-nothing database transaction. |
| `@Value` | Inject a value from `application.properties` (e.g. default GST). |
| `@Component` | A generic Spring-managed object (e.g. `DataInitializer`). |
