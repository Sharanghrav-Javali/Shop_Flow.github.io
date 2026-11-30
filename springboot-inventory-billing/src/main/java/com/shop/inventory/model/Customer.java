package com.shop.inventory.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;

/**
 * A Customer of the shop.
 *
 * INHERITANCE: Customer EXTENDS the abstract {@link Person} class, so it
 * automatically gets the name, phone and email fields without rewriting them.
 *
 * {@code @Entity} + {@code @Table} tell JPA that each Customer object becomes
 * one row in the 'customers' database table.
 */
@Entity
@Table(name = "customers")
public class Customer extends Person {

    // Primary key - generated automatically by the database.
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // A field that only Customer has (Person does not).
    private String address;

    /** No-argument CONSTRUCTOR required by JPA. Calls the parent constructor. */
    public Customer() {
        super();
    }

    /** Parameterized CONSTRUCTOR. 'super(...)' sends values up to Person. */
    public Customer(String name, String phone, String email, String address) {
        super(name, phone, email);
        this.address = address;
    }

    /**
     * METHOD OVERRIDING / POLYMORPHISM.
     * We provide the Customer-specific version of the abstract method
     * declared in Person. Different child classes could return different roles.
     */
    @Override
    public String getRole() {
        return "CUSTOMER";
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }
}
