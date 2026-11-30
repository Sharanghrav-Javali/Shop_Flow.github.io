package com.shop.inventory.service;

import com.shop.inventory.dto.BillRequest;
import com.shop.inventory.model.Bill;

/**
 * INTERFACE that defines the single most important business action of the
 * whole application: turning a customer's selected products into a saved Bill.
 *
 * {@link BillingService} IMPLEMENTS this interface. Keeping the action behind
 * an interface means a controller depends on the CONTRACT ("something that can
 * create a bill") rather than on one fixed concrete class - that is good
 * ABSTRACTION and makes the code easier to test and extend.
 */
public interface Billable {

    Bill createBill(BillRequest request);
}
