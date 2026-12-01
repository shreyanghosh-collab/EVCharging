package com.evcharging.EVCharging.repository;
import com.evcharging.EVCharging.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface PaymentRepository extends JpaRepository<Payment,Long> {
 List<Payment> findByCustomerId(Long customerId);
 Optional<Payment> findByBookingId(Long bookingId);
 boolean existsByBookingId(Long bookingId);
}
