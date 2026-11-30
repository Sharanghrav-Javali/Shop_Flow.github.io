package com.shop.inventory.model;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * A Bill (invoice) generated for one customer.
 *
 * Relationships:
 *  - ManyToOne to {@link Customer}: many bills can belong to one customer.
 *  - OneToMany to {@link BillItem}: one bill contains many line items.
 *
 * The Bill object also knows how to RECALCULATE its own totals, keeping the
 * money maths inside the object (good encapsulation of behaviour).
 */
@Entity
@Table(name = "bills")
public class Bill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String billNumber;

    @ManyToOne
    @JoinColumn(name = "customer_id")
    private Customer customer;

    @OneToMany(mappedBy = "bill", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<BillItem> items = new ArrayList<>();

    private double subtotal;
    private double gstRate;
    private double gstAmount;
    private double total;

    private LocalDateTime createdAt;

    public Bill() {
    }

    public Bill(String billNumber, Customer customer, double gstRate) {
        this.billNumber = billNumber;
        this.customer = customer;
        this.gstRate = gstRate;
        this.createdAt = LocalDateTime.now();
    }

    /** Add a line item and link it back to this bill (keeps both sides in sync). */
    public void addItem(BillItem item) {
        item.setBill(this);
        this.items.add(item);
    }

    /**
     * Recalculate subtotal, GST and the final total from the line items.
     * The Bill owns its own money calculation.
     */
    public void recalculateTotals() {
        double sub = 0;
        for (BillItem item : items) {
            sub += item.getAmount();
        }
        this.subtotal = round(sub);
        this.gstAmount = round(sub * gstRate / 100.0);
        this.total = round(this.subtotal + this.gstAmount);
    }

    private double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    // ----- Getters and setters -----
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getBillNumber() {
        return billNumber;
    }

    public void setBillNumber(String billNumber) {
        this.billNumber = billNumber;
    }

    public Customer getCustomer() {
        return customer;
    }

    public void setCustomer(Customer customer) {
        this.customer = customer;
    }

    public List<BillItem> getItems() {
        return items;
    }

    public void setItems(List<BillItem> items) {
        this.items = items;
    }

    public double getSubtotal() {
        return subtotal;
    }

    public void setSubtotal(double subtotal) {
        this.subtotal = subtotal;
    }

    public double getGstRate() {
        return gstRate;
    }

    public void setGstRate(double gstRate) {
        this.gstRate = gstRate;
    }

    public double getGstAmount() {
        return gstAmount;
    }

    public void setGstAmount(double gstAmount) {
        this.gstAmount = gstAmount;
    }

    public double getTotal() {
        return total;
    }

    public void setTotal(double total) {
        this.total = total;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
