package com.evcharging.EVCharging.repository;
import com.evcharging.EVCharging.entity.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface ComplaintRepository extends JpaRepository<Complaint,Long> { List<Complaint> findAllByOrderByCreatedAtDesc(); }
