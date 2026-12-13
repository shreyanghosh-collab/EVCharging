
package com.evcharging.EVCharging.repository;

import com.evcharging.EVCharging.entity.ChargingPort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ChargingPortRepository extends JpaRepository<ChargingPort, Long> {

    List<ChargingPort> findByStationId(Long stationId);

    @Query(value = "SELECT * FROM charging_ports WHERE id = :id FOR UPDATE",
            nativeQuery = true)
    Optional<ChargingPort> findByIdForUpdate(@Param("id") Long id);
}
