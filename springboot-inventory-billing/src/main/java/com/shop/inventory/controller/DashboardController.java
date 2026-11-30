package com.shop.inventory.controller;

import com.shop.inventory.service.DashboardService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Handles the home / dashboard page.
 *
 * {@code @Controller} means this class returns the NAME of a Thymeleaf HTML
 * template (not JSON). The 'Model' object carries data from Java to the HTML.
 */
@Controller
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping({"/", "/dashboard"})
    public String dashboard(Model model) {
        model.addAttribute("totalProducts", dashboardService.getTotalProducts());
        model.addAttribute("totalStock", dashboardService.getTotalStock());
        model.addAttribute("totalCustomers", dashboardService.getTotalCustomers());
        model.addAttribute("totalSales", dashboardService.getTotalSales());
        model.addAttribute("totalBills", dashboardService.getTotalBills());
        model.addAttribute("recentBills", dashboardService.getRecentBills());
        model.addAttribute("lowStockProducts", dashboardService.getLowStockProducts());
        model.addAttribute("active", "dashboard");
        return "dashboard"; // -> templates/dashboard.html
    }
}
