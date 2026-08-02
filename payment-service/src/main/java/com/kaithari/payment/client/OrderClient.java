package com.kaithari.payment.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "order-service")
public interface OrderClient {

    @PatchMapping("/api/orders/{id}/status")
    void updateOrderStatus(@PathVariable("id") Long orderId, @RequestBody OrderStatusUpdateRequest request);
}
