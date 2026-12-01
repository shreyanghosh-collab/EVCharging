package com.evcharging.EVCharging.repository;
import com.evcharging.EVCharging.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface BookingRepository extends JpaRepository<Booking,Long> { List<Booking> findByCustomerId(Long customerId); boolean existsByPortIdAndStatusAndStartTimeLessThanAndEndTimeGreaterThan(Long portId, com.evcharging.EVCharging.model.BookingStatus status, java.time.LocalDateTime end, java.time.LocalDateTime start); }
