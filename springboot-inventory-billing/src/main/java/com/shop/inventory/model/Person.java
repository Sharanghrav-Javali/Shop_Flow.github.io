package com.shop.inventory.model;

import jakarta.persistence.Column;
import jakarta.persistence.MappedSuperclass;

/**
 * ABSTRACTION + INHERITANCE demonstration.
 *
 * Person is an ABSTRACT class. It can never be created on its own
 * (you can't write: new Person()). It only exists to be a common
 * parent for real "people" in the system, such as {@link Customer}.
 *
 * Why do we need it?
 *  - Every person has a name, phone and email. Instead of repeating
 *    these three fields in every class, we write them ONCE here and
 *    let child classes INHERIT them.
 *  - It also forces every child to answer one question: "what is your
 *    role?" through the ABSTRACT method getRole(). The parent only
 *    declares the method; each child must provide its own version.
 *
 * {@code @MappedSuperclass} tells JPA: "these fields belong to the
 * database table of whichever child class extends me" (so the
 * 'customers' table gets name, phone and email columns).
 */
@MappedSuperclass
public abstract class Person {

    // ENCAPSULATION: fields are private so no other class can change
    // them directly. They can only be read/changed through the public
    // getter and setter methods below.
    @Column(nullable = false)
    private String name;

    private String phone;

    private String email;

    /** No-argument CONSTRUCTOR required by JPA/Hibernate. */
    protected Person() {
    }

    /** Parameterized CONSTRUCTOR used when we create a person in code. */
    protected Person(String name, String phone, String email) {
        this.name = name;
        this.phone = phone;
        this.email = email;
    }

    /**
     * ABSTRACT method - no body here. Every child class MUST override it.
     * This is a form of ABSTRACTION: the parent says "a person has a role"
     * but leaves the exact answer to the child.
     */
    public abstract String getRole();

    // ----- Getters and setters (ENCAPSULATION) -----
    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }
}
