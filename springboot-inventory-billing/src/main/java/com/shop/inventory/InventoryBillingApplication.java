package com.shop.inventory;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Main entry point of the whole application.
 *
 * The annotation {@code @SpringBootApplication} tells Spring Boot to:
 *  - scan this package and all sub-packages for components (controllers,
 *    services, repositories, entities),
 *  - auto-configure the web server, JPA, Thymeleaf and the H2 database.
 *
 * When you run this class, Spring Boot starts an embedded Tomcat server on
 * port 8080 and the website becomes available at http://localhost:8080
 */
@SpringBootApplication
public class InventoryBillingApplication {

    public static void main(String[] args) {
        SpringApplication.run(InventoryBillingApplication.class, args);
    }
}
