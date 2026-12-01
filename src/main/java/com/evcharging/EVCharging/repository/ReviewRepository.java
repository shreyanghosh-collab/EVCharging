package com.evcharging.EVCharging.repository;
import com.evcharging.EVCharging.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface ReviewRepository extends JpaRepository<Review,Long> { List<Review> findByStationIdAndVisibleTrue(Long stationId); }
