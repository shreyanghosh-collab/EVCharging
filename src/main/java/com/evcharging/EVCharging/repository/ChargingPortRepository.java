package com.evcharging.EVCharging.repository;
import com.evcharging.EVCharging.entity.ChargingPort;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*; import jakarta.persistence.LockModeType; import org.springframework.data.jpa.repository.Lock; import org.springframework.data.jpa.repository.Query; import org.springframework.data.repository.query.Param;
public interface ChargingPortRepository extends JpaRepository<ChargingPort,Long> { List<ChargingPort> findByStationId(Long stationId); @Lock(LockModeType.PESSIMISTIC_WRITE) @Query("select p from ChargingPort p where p.id = :id") Optional<ChargingPort> findByIdForUpdate(@Param("id") Long id); }
