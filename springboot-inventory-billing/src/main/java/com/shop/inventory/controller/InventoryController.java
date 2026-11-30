package com.shop.inventory.controller;

import com.shop.inventory.service.ProductService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

/**
 * Inventory Management module: see current stock, update stock quantities and
 * view low-stock products. Stock can never go negative.
 */
@Controller
@RequestMapping("/inventory")
public class InventoryController {

    private final ProductService productService;

    public InventoryController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public String inventory(Model model) {
        model.addAttribute("products", productService.findAll());
        model.addAttribute("lowStock", productService.findLowStock());
        model.addAttribute("active", "inventory");
        return "inventory/list";
    }

    @PostMapping("/update")
    public String updateStock(@RequestParam Long productId,
                              @RequestParam int newStock,
                              RedirectAttributes ra) {
        try {
            productService.updateStock(productId, newStock);
            ra.addFlashAttribute("success", "Stock updated");
        } catch (IllegalArgumentException e) {
            ra.addFlashAttribute("error", e.getMessage());
        }
        return "redirect:/inventory";
    }
}
