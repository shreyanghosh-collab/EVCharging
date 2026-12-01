package com.evcharging.EVCharging.repository;
import com.evcharging.EVCharging.entity.ChargingStation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface ChargingStationRepository extends JpaRepository<ChargingStation,Long> { List<ChargingStation> findByStatus(com.evcharging.EVCharging.model.StationStatus status); List<ChargingStation> findByOwnerId(Long ownerId); long countByOwnerId(Long ownerId); }
