package com.shop.inventory.service;

import com.shop.inventory.model.Customer;
import com.shop.inventory.repository.CustomerRepository;
import org.springframework.stereotype.Service;
import java.util.List;

/**
 * Business logic for customers. Also IMPLEMENTS {@link GenericService},
 * which is why ProductService and CustomerService share the same shape -
 * a clear example of using an interface across multiple classes.
 */
@Service
public class CustomerService implements GenericService<Customer, Long> {

    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    @Override
    public List<Customer> findAll() {
        return customerRepository.findAll();
    }

    @Override
    public Customer findById(Long id) {
        return customerRepository.findById(id).orElse(null);
    }

    @Override
    public Customer save(Customer customer) {
        return customerRepository.save(customer);
    }

    @Override
    public void deleteById(Long id) {
        customerRepository.deleteById(id);
    }

    /** Search customers by name or phone. */
    public List<Customer> search(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return findAll();
        }
        return customerRepository.findByNameContainingIgnoreCaseOrPhoneContaining(keyword, keyword);
    }

    public long countCustomers() {
        return customerRepository.count();
    }
}
