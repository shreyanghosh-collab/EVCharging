package com.evcharging.EVCharging.repository;
import com.evcharging.EVCharging.entity.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface AppUserRepository extends JpaRepository<AppUser,Long> { Optional<AppUser> findByEmail(String email); long countByRole(com.evcharging.EVCharging.model.Role role); }
