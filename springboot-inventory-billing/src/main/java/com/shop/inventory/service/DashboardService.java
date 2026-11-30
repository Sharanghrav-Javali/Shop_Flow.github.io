package com.shop.inventory.service;

import com.shop.inventory.model.Bill;
import com.shop.inventory.model.Product;
import org.springframework.stereotype.Service;
import java.util.List;

/**
 * Collects the summary numbers shown on the dashboard. It does not touch the
 * database directly; instead it ASKS the other services for their data - a
 * good example of separation of responsibilities.
 */
@Service
public class DashboardService {

    private final ProductService productService;
    private final CustomerService customerService;
    private final BillingService billingService;

    public DashboardService(ProductService productService,
                            CustomerService customerService,
                            BillingService billingService) {
        this.productService = productService;
        this.customerService = customerService;
        this.billingService = billingService;
    }

    public long getTotalProducts() {
        return productService.countProducts();
    }

    public int getTotalStock() {
        return productService.totalStock();
    }

    public long getTotalCustomers() {
        return customerService.countCustomers();
    }

    public double getTotalSales() {
        return billingService.totalSales();
    }

    public long getTotalBills() {
        return billingService.countBills();
    }

    /** The 5 most recent bills for the dashboard table. */
    public List<Bill> getRecentBills() {
        List<Bill> all = billingService.findAllRecent();
        return all.size() > 5 ? all.subList(0, 5) : all;
    }

    public List<Product> getLowStockProducts() {
        return productService.findLowStock();
    }
}
