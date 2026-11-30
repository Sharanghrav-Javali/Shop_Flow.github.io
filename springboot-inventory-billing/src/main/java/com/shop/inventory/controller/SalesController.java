package com.shop.inventory.controller;

import com.shop.inventory.model.Bill;
import com.shop.inventory.service.BillingService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;
import java.util.List;

/**
 * Sales module: list all completed bills, show total sales and view the
 * details of any single bill.
 */
@Controller
@RequestMapping("/sales")
public class SalesController {

    private final BillingService billingService;

    public SalesController(BillingService billingService) {
        this.billingService = billingService;
    }

    @GetMapping
    public String sales(Model model) {
        List<Bill> bills = billingService.findAllRecent();
        model.addAttribute("bills", bills);
        model.addAttribute("totalSales", billingService.totalSales());
        model.addAttribute("totalBills", billingService.countBills());
        model.addAttribute("active", "sales");
        return "sales/list";
    }

    @GetMapping("/{id}")
    public String detail(@PathVariable Long id, Model model, RedirectAttributes ra) {
        Bill bill = billingService.findById(id);
        if (bill == null) {
            ra.addFlashAttribute("error", "Bill not found");
            return "redirect:/sales";
        }
        model.addAttribute("bill", bill);
        model.addAttribute("active", "sales");
        return "sales/detail";
    }
}
