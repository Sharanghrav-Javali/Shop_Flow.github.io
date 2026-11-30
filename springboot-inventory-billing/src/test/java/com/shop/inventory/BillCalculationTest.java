package com.shop.inventory;

import com.shop.inventory.model.Bill;
import com.shop.inventory.model.BillItem;
import com.shop.inventory.model.Customer;
import com.shop.inventory.model.Product;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Plain unit tests (no database needed) that prove the OOP business logic is
 * correct: bill totals, GST calculation, and validation rules.
 *
 * Run with:  mvn test
 */
class BillCalculationTest {

    @Test
    void billCalculatesSubtotalGstAndTotal() {
        Customer customer = new Customer("Test", "000", "t@t.com", "addr");
        Bill bill = new Bill("INV-TEST-1", customer, 18.0);

        // 2 x 100 = 200, plus 3 x 50 = 150  -> subtotal 350
        bill.addItem(new BillItem(1L, "Item A", 100.0, 2));
        bill.addItem(new BillItem(2L, "Item B", 50.0, 3));
        bill.recalculateTotals();

        assertEquals(350.0, bill.getSubtotal(), 0.001);
        assertEquals(63.0, bill.getGstAmount(), 0.001);   // 18% of 350
        assertEquals(413.0, bill.getTotal(), 0.001);
    }

    @Test
    void billItemComputesItsOwnAmount() {
        BillItem item = new BillItem(1L, "Pen", 9.0, 10);
        assertEquals(90.0, item.getAmount(), 0.001);
    }

    @Test
    void productRejectsNegativePriceAndStock() {
        Product p = new Product();
        assertThrows(IllegalArgumentException.class, () -> p.setPrice(-5));
        assertThrows(IllegalArgumentException.class, () -> p.setStock(-1));
    }

    @Test
    void productKnowsWhenItIsLowOnStock() {
        Product p = new Product("Soap", "S-1", "Care", 20, 3, 5);
        assertTrue(p.isLowStock());   // 3 <= 5
    }

    @Test
    void customerOverridesRoleFromAbstractParent() {
        Customer c = new Customer("Ravi", "1", "r@r.com", "addr");
        assertEquals("CUSTOMER", c.getRole());
    }
}
