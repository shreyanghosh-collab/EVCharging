package com.evcharging.EVCharging.repository;
import com.evcharging.EVCharging.entity.Vehicle; import org.springframework.data.jpa.repository.JpaRepository; import java.util.List;
public interface VehicleRepository extends JpaRepository<Vehicle,Long>{List<Vehicle> findByCustomerId(Long customerId);}
