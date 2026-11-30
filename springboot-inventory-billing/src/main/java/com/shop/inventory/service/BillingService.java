package com.shop.inventory.service;

import com.shop.inventory.dto.BillRequest;
import com.shop.inventory.model.Bill;
import com.shop.inventory.model.BillItem;
import com.shop.inventory.model.Customer;
import com.shop.inventory.model.Product;
import com.shop.inventory.repository.BillRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * The heart of the application: turning selected products into a saved Bill,
 * and automatically reducing stock.
 *
 * IMPLEMENTS the {@link Billable} interface (ABSTRACTION), and reuses
 * {@link ProductService} and {@link CustomerService} - a clear example of
 * objects collaborating by calling each other's methods.
 */
@Service
public class BillingService implements Billable {

    private final BillRepository billRepository;
    private final ProductService productService;
    private final CustomerService customerService;

    public BillingService(BillRepository billRepository,
                          ProductService productService,
                          CustomerService customerService) {
        this.billRepository = billRepository;
        this.productService = productService;
        this.customerService = customerService;
    }

    /**
     * Create and save a bill.
     * {@code @Transactional}: if anything fails half-way (for example not
     * enough stock on the 3rd product), the whole operation is rolled back so
     * the database is never left in a broken state.
     */
    @Override
    @Transactional
    public Bill createBill(BillRequest request) {
        Customer customer = customerService.findById(request.getCustomerId());
        if (customer == null) {
            throw new IllegalArgumentException("Please select a valid customer");
        }
        if (request.getLines().isEmpty()) {
            throw new IllegalArgumentException("Add at least one product to the bill");
        }

        Bill bill = new Bill(generateBillNumber(), customer, request.getGstRate());

        for (BillRequest.Line line : request.getLines()) {
            if (line.getProductId() == null || line.getQuantity() <= 0) {
                continue; // skip empty rows
            }
            Product product = productService.findById(line.getProductId());
            if (product == null) {
                throw new IllegalArgumentException("Product not found: " + line.getProductId());
            }
            // This call also prevents selling more than is in stock.
            productService.reduceStock(product.getId(), line.getQuantity());

            BillItem item = new BillItem(
                    product.getId(),
                    product.getName(),
                    product.getPrice(),
                    line.getQuantity());
            bill.addItem(item);
        }

        if (bill.getItems().isEmpty()) {
            throw new IllegalArgumentException("Add at least one product with a valid quantity");
        }

        bill.recalculateTotals();
        return billRepository.save(bill);
    }

    public List<Bill> findAllRecent() {
        return billRepository.findAllByOrderByCreatedAtDesc();
    }

    public Bill findById(Long id) {
        return billRepository.findById(id).orElse(null);
    }

    public long countBills() {
        return billRepository.count();
    }

    /** Total money earned across all bills. */
    public double totalSales() {
        return billRepository.findAll().stream()
                .mapToDouble(Bill::getTotal)
                .sum();
    }

    /** Build a human-friendly, unique bill number like INV-20261111-1430-07. */
    private String generateBillNumber() {
        String stamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd-HHmm"));
        long next = billRepository.count() + 1;
        return String.format("INV-%s-%02d", stamp, next);
    }
}
