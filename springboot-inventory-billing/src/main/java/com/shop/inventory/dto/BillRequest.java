package com.shop.inventory.dto;

import java.util.ArrayList;
import java.util.List;

/**
 * A simple "data carrier" (DTO = Data Transfer Object) that moves the
 * billing form's data from the controller into the service.
 *
 * It is NOT a database table. It just groups together everything needed to
 * create one bill: which customer, which products, how many of each, and the
 * GST percentage.
 */
public class BillRequest {

    private Long customerId;
    private double gstRate;
    private List<Line> lines = new ArrayList<>();

    public BillRequest() {
    }

    public BillRequest(Long customerId, double gstRate) {
        this.customerId = customerId;
        this.gstRate = gstRate;
    }

    public void addLine(Long productId, int quantity) {
        this.lines.add(new Line(productId, quantity));
    }

    public Long getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public double getGstRate() {
        return gstRate;
    }

    public void setGstRate(double gstRate) {
        this.gstRate = gstRate;
    }

    public List<Line> getLines() {
        return lines;
    }

    public void setLines(List<Line> lines) {
        this.lines = lines;
    }

    /** One chosen product + quantity. A small helper class used only here. */
    public static class Line {
        private Long productId;
        private int quantity;

        public Line() {
        }

        public Line(Long productId, int quantity) {
            this.productId = productId;
            this.quantity = quantity;
        }

        public Long getProductId() {
            return productId;
        }

        public void setProductId(Long productId) {
            this.productId = productId;
        }

        public int getQuantity() {
            return quantity;
        }

        public void setQuantity(int quantity) {
            this.quantity = quantity;
        }
    }
}
