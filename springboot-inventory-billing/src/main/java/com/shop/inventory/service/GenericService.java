package com.shop.inventory.service;

import java.util.List;

/**
 * A generic service INTERFACE that describes the four basic CRUD operations
 * every "manager" in our system should support.
 *
 * This is a meaningful (not artificial) use of an interface:
 *  - ProductService and CustomerService both manage a list of records,
 *    so they both implement this same contract.
 *  - Because they share one interface, we could treat them POLYMORPHICALLY
 *    (a variable of type GenericService could point to either one).
 *
 * The angle brackets {@code <T, ID>} are GENERICS: T is the entity type
 * (Product or Customer) and ID is the type of its primary key (Long).
 */
public interface GenericService<T, ID> {

    List<T> findAll();

    T findById(ID id);

    T save(T entity);

    void deleteById(ID id);
}
