package com.evcharging.EVCharging.repository;
import com.evcharging.EVCharging.entity.ChargingSession;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface ChargingSessionRepository extends JpaRepository<ChargingSession,Long> { List<ChargingSession> findByCustomerId(Long customerId); }
