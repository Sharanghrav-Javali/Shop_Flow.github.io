// Small amount of browser JavaScript used by the Billing page.
// It lets the shopkeeper add/remove product rows and shows a live total
// BEFORE the form is submitted. The real calculation is still re-done on the
// Java server for safety.

(function () {
    const container = document.getElementById("lineItems");
    if (!container) return; // only runs on the billing page

    const productData = window.PRODUCTS || [];

    function money(n) {
        return "\u20B9" + Number(n || 0).toFixed(2);
    }

    function optionsHtml() {
        let html = '<option value="">-- select product --</option>';
        productData.forEach(function (p) {
            html += '<option value="' + p.id + '" data-price="' + p.price + '" data-stock="' + p.stock + '">'
                + p.name + ' (stock: ' + p.stock + ')</option>';
        });
        return html;
    }

    function addRow() {
        const row = document.createElement("div");
        row.className = "line-row";
        row.innerHTML =
            '<select name="productId" class="js-product">' + optionsHtml() + '</select>'
            + '<input type="number" class="js-price" value="0.00" readonly />'
            + '<input type="number" name="quantity" class="js-qty" min="1" value="1" />'
            + '<input type="text" class="js-amount" value="\u20B90.00" readonly />'
            + '<button type="button" class="remove-line">\u2715</button>';
        container.appendChild(row);
        wireRow(row);
        recalc();
    }

    function wireRow(row) {
        const select = row.querySelector(".js-product");
        const price = row.querySelector(".js-price");
        const qty = row.querySelector(".js-qty");
        const amount = row.querySelector(".js-amount");
        const remove = row.querySelector(".remove-line");

        function update() {
            const opt = select.options[select.selectedIndex];
            const unit = opt ? parseFloat(opt.getAttribute("data-price") || "0") : 0;
            const stock = opt ? parseInt(opt.getAttribute("data-stock") || "0") : 0;
            let q = parseInt(qty.value || "0");
            if (q < 1) q = 1;
            if (opt && opt.value && q > stock) {
                q = stock;
                qty.value = stock;
                alert("Only " + stock + " in stock for this product.");
            }
            price.value = unit.toFixed(2);
            amount.value = money(unit * q);
            recalc();
        }

        select.addEventListener("change", update);
        qty.addEventListener("input", update);
        remove.addEventListener("click", function () {
            row.remove();
            recalc();
        });
    }

    function recalc() {
        let subtotal = 0;
        container.querySelectorAll(".line-row").forEach(function (row) {
            const select = row.querySelector(".js-product");
            const opt = select.options[select.selectedIndex];
            const unit = opt ? parseFloat(opt.getAttribute("data-price") || "0") : 0;
            const q = parseInt(row.querySelector(".js-qty").value || "0");
            if (opt && opt.value) subtotal += unit * q;
        });
        const gstRate = parseFloat(document.getElementById("gstRate").value || "0");
        const gst = subtotal * gstRate / 100;
        document.getElementById("sumSubtotal").textContent = money(subtotal);
        document.getElementById("sumGst").textContent = money(gst);
        document.getElementById("sumTotal").textContent = money(subtotal + gst);
    }

    document.getElementById("addLine").addEventListener("click", addRow);
    document.getElementById("gstRate").addEventListener("input", recalc);

    // Start with one row.
    addRow();
})();
