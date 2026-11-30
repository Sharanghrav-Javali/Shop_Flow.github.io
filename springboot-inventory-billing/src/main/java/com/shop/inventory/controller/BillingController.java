package com.shop.inventory.controller;

import com.shop.inventory.dto.BillRequest;
import com.shop.inventory.model.Bill;
import com.shop.inventory.service.BillingService;
import com.shop.inventory.service.CustomerService;
import com.shop.inventory.service.ProductService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;
import java.util.List;

/**
 * Billing module: choose a customer, add products with quantities, apply GST,
 * generate a bill (which reduces stock) and show a printable invoice.
 */
@Controller
@RequestMapping("/billing")
public class BillingController {

    private final BillingService billingService;
    private final ProductService productService;
    private final CustomerService customerService;

    // Read the default GST value from application.properties.
    @Value("${app.default-gst-rate:18}")
    private double defaultGstRate;

    public BillingController(BillingService billingService,
                             ProductService productService,
                             CustomerService customerService) {
        this.billingService = billingService;
        this.productService = productService;
        this.customerService = customerService;
    }

    /** Show the new-bill screen. */
    @GetMapping("/new")
    public String newBill(Model model) {
        model.addAttribute("customers", customerService.findAll());
        // Only products that are in stock (stock > 0) can be added to a bill;
        // out-of-stock products are removed from the selection list.
        model.addAttribute("products", productService.findAll().stream()
                .filter(p -> p.getStock() > 0)
                .toList());
        model.addAttribute("defaultGstRate", defaultGstRate);
        model.addAttribute("active", "billing");
        return "billing/new";
    }

    /**
     * Process the submitted bill. The form sends parallel arrays:
     * productId[] and quantity[]. We stitch them into a BillRequest.
     */
    @PostMapping("/create")
    public String createBill(@RequestParam Long customerId,
                             @RequestParam double gstRate,
                             @RequestParam(name = "productId", required = false) List<Long> productIds,
                             @RequestParam(name = "quantity", required = false) List<Integer> quantities,
                             RedirectAttributes ra) {
        try {
            BillRequest request = new BillRequest(customerId, gstRate);
            if (productIds != null && quantities != null) {
                for (int i = 0; i < productIds.size(); i++) {
                    Long pid = productIds.get(i);
                    Integer qty = i < quantities.size() ? quantities.get(i) : 0;
                    if (pid != null && qty != null && qty > 0) {
                        request.addLine(pid, qty);
                    }
                }
            }
            Bill bill = billingService.createBill(request);
            return "redirect:/billing/invoice/" + bill.getId();
        } catch (IllegalArgumentException e) {
            ra.addFlashAttribute("error", e.getMessage());
            return "redirect:/billing/new";
        }
    }

    /** Printable invoice page for one bill. */
    @GetMapping("/invoice/{id}")
    public String invoice(@PathVariable Long id, Model model, RedirectAttributes ra) {
        Bill bill = billingService.findById(id);
        if (bill == null) {
            ra.addFlashAttribute("error", "Bill not found");
            return "redirect:/sales";
        }
        model.addAttribute("bill", bill);
        model.addAttribute("active", "billing");
        return "billing/invoice";
    }
}
