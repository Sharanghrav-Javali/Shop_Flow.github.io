package com.shop.inventory.controller;

import com.shop.inventory.model.Product;
import com.shop.inventory.service.ProductService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

/**
 * Product Management module: add, view, search, update and delete products.
 */
@Controller
@RequestMapping("/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    /** List + search page. */
    @GetMapping
    public String list(@RequestParam(required = false) String q, Model model) {
        model.addAttribute("products", productService.search(q));
        model.addAttribute("q", q == null ? "" : q);
        model.addAttribute("active", "products");
        return "products/list";
    }

    /** Show the empty form to add a new product. */
    @GetMapping("/new")
    public String newForm(Model model) {
        model.addAttribute("product", new Product());
        model.addAttribute("formTitle", "Add Product");
        model.addAttribute("active", "products");
        return "products/form";
    }

    /** Show the form filled with an existing product for editing. */
    @GetMapping("/edit/{id}")
    public String editForm(@PathVariable Long id, Model model, RedirectAttributes ra) {
        Product product = productService.findById(id);
        if (product == null) {
            ra.addFlashAttribute("error", "Product not found");
            return "redirect:/products";
        }
        model.addAttribute("product", product);
        model.addAttribute("formTitle", "Edit Product");
        model.addAttribute("active", "products");
        return "products/form";
    }

    /** Handle both create and update (the form posts here). */
    @PostMapping("/save")
    public String save(@ModelAttribute Product product, RedirectAttributes ra) {
        // Simple server-side validation.
        if (product.getName() == null || product.getName().isBlank()) {
            ra.addFlashAttribute("error", "Product name is required");
            return "redirect:/products/new";
        }
        if (product.getPrice() < 0 || product.getStock() < 0) {
            ra.addFlashAttribute("error", "Price and stock cannot be negative");
            return "redirect:/products/new";
        }
        productService.save(product);
        ra.addFlashAttribute("success", "Product saved successfully");
        return "redirect:/products";
    }

    /** Delete a product. */
    @PostMapping("/delete/{id}")
    public String delete(@PathVariable Long id, RedirectAttributes ra) {
        try {
            productService.deleteById(id);
            ra.addFlashAttribute("success", "Product deleted");
        } catch (Exception e) {
            ra.addFlashAttribute("error", "Could not delete product (it may be used in a bill)");
        }
        return "redirect:/products";
    }
}
