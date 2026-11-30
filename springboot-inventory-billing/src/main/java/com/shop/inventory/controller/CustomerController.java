package com.shop.inventory.controller;

import com.shop.inventory.model.Customer;
import com.shop.inventory.service.CustomerService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

/**
 * Customer Management module: add, view, search and edit customers.
 */
@Controller
@RequestMapping("/customers")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    @GetMapping
    public String list(@RequestParam(required = false) String q, Model model) {
        model.addAttribute("customers", customerService.search(q));
        model.addAttribute("q", q == null ? "" : q);
        model.addAttribute("active", "customers");
        return "customers/list";
    }

    @GetMapping("/new")
    public String newForm(Model model) {
        model.addAttribute("customer", new Customer());
        model.addAttribute("formTitle", "Add Customer");
        model.addAttribute("active", "customers");
        return "customers/form";
    }

    @GetMapping("/edit/{id}")
    public String editForm(@PathVariable Long id, Model model, RedirectAttributes ra) {
        Customer customer = customerService.findById(id);
        if (customer == null) {
            ra.addFlashAttribute("error", "Customer not found");
            return "redirect:/customers";
        }
        model.addAttribute("customer", customer);
        model.addAttribute("formTitle", "Edit Customer");
        model.addAttribute("active", "customers");
        return "customers/form";
    }

    @PostMapping("/save")
    public String save(@ModelAttribute Customer customer, RedirectAttributes ra) {
        if (customer.getName() == null || customer.getName().isBlank()) {
            ra.addFlashAttribute("error", "Customer name is required");
            return "redirect:/customers/new";
        }
        customerService.save(customer);
        ra.addFlashAttribute("success", "Customer saved successfully");
        return "redirect:/customers";
    }

    @PostMapping("/delete/{id}")
    public String delete(@PathVariable Long id, RedirectAttributes ra) {
        try {
            customerService.deleteById(id);
            ra.addFlashAttribute("success", "Customer deleted");
        } catch (Exception e) {
            ra.addFlashAttribute("error", "Could not delete customer (they may have bills)");
        }
        return "redirect:/customers";
    }
}
