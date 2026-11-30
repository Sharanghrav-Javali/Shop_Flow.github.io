# Frontend Explanation

This document explains the **frontend** of the project: HTML, CSS, the small
amount of JavaScript, and how **Thymeleaf** templates talk to the Java
controllers.

---

## 1. What Kind of Frontend Is This?

This is a **server-rendered** website. That means:

- There is **no React/Angular/Vue**.
- The Java server builds the **finished HTML** using **Thymeleaf** and sends it to
  the browser.
- Forms submit directly to the server; the server processes them and returns a
  new page.

This is the simplest, most beginner-friendly way to build a web UI and is easy to
explain in a viva.

---

## 2. The Files Involved

```
src/main/resources/
  templates/                      <- Thymeleaf HTML pages
    fragments/layout.html         <- shared head + sidebar + flash messages
    dashboard.html
    products/list.html, form.html
    inventory/list.html
    customers/list.html, form.html
    billing/new.html, invoice.html
    sales/list.html, detail.html
  static/
    css/style.css                 <- all styling
    js/app.js                     <- billing page live calculator
    favicon.svg
```

---

## 3. HTML

Standard HTML5 tags build the structure: `<table>` for data lists, `<form>` for
input, `<input>`, `<select>`, `<button>` for controls. Every page has the same
shape: a **sidebar** on the left and a **main content area** on the right.

---

## 4. CSS (`style.css`)

- We use **CSS variables** (e.g. `--primary`, `--border`) at the top so the whole
  colour theme can be changed in one place.
- The layout uses **CSS Grid** and **Flexbox** for the dashboard stat cards,
  tables and forms.
- **Responsive design** uses `@media` queries: on small screens the sidebar moves
  to the top and grids collapse to a single column, so it works on a phone.
- A `@media print` block hides the sidebar and buttons so the **invoice prints**
  cleanly on paper.

---

## 5. Thymeleaf — the bridge between Java and HTML

Thymeleaf attributes start with `th:`. They are replaced with real data on the
server before the page is sent.

| Thymeleaf | What it does | Example |
|-----------|--------------|---------|
| `th:text` | puts Java text into an element | `<td th:text="${p.name}">` |
| `th:each` | loops over a list | `<tr th:each="p : ${products}">` |
| `th:if` / `th:unless` | show/hide based on a condition | `th:if="${p.lowStock}"` |
| `th:href` | builds a URL | `th:href="@{/products/new}"` |
| `th:action` | form submit URL | `th:action="@{/products/save}"` |
| `th:object` / `th:field` | bind a form to a Java object | `th:object="${product}"` |
| `th:replace` | insert a shared fragment | `th:replace="~{fragments/layout :: sidebar('products')}"` |

**Fragments** let us write the sidebar once in `fragments/layout.html` and reuse
it on every page — just like a function you call many times.

### Example: how a table row is generated

```html
<tr th:each="p : ${products}">
    <td th:text="${p.id}"></td>
    <td th:text="${p.name}"></td>
    <td th:text="'₹' + ${p.price}"></td>
</tr>
```

The controller put a `products` list in the `Model`; Thymeleaf loops over it and
creates one `<tr>` per product.

---

## 6. How Forms Talk to Java Controllers

### Reading a form (create / edit product)

```html
<form th:action="@{/products/save}" th:object="${product}" method="post">
    <input type="hidden" th:field="*{id}"/>
    <input type="text" th:field="*{name}" required/>
    <input type="number" th:field="*{price}"/>
    <button type="submit">Save</button>
</form>
```

- `th:object="${product}"` binds the whole form to a `Product` object.
- `th:field="*{name}"` connects the input to the `name` field.
- On submit, Spring builds a `Product` from the form and passes it to
  `ProductController.save(@ModelAttribute Product product)`.

### Search (GET form)

```html
<form th:action="@{/products}" method="get">
    <input type="text" name="q"/>
</form>
```

The typed text arrives in the controller as `@RequestParam String q`.

---

## 7. The JavaScript (`app.js`) — only on the billing page

The billing page needs to feel interactive, so a small script:

1. Lets the user click **“+ Add Product”** to add more rows.
2. When a product or quantity changes, it reads the price and **updates the row
   amount and the running Subtotal / GST / Total live**.
3. It warns if the quantity is more than the available stock.

Important: this is only a **preview for the user**. The **real, trusted
calculation and the stock check happen again on the Java server** inside
`BillingService`, so the numbers are always correct even if someone disables
JavaScript.

The product list is handed to JavaScript like this:

```html
<script th:inline="javascript">
    window.PRODUCTS = [[${products}]].map(p => ({ id:p.id, name:p.name, price:p.price, stock:p.stock }));
</script>
```

`th:inline="javascript"` lets Thymeleaf inject Java data straight into a script.

---

## 8. Success and Error Messages

After an action, controllers add a **flash message** (`success` or `error`). The
shared fragment shows it as a green or red banner:

```html
<div class="alert alert-success" th:if="${success}" th:text="${success}"></div>
<div class="alert alert-error"   th:if="${error}"   th:text="${error}"></div>
```

This gives the user clear feedback, e.g. *“Product saved successfully”* or
*“Not enough stock for Toothpaste”*.
