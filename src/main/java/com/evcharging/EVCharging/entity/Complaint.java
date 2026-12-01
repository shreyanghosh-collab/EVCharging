package com.evcharging.EVCharging.entity;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity @Table(name="complaints")
public class Complaint {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(optional=false) private AppUser customer;
 @ManyToOne private ChargingStation station;
 @Column(nullable=false,length=1200) private String message;
 private String status="OPEN"; private LocalDateTime createdAt=LocalDateTime.now();
 public Long getId(){return id;} public AppUser getCustomer(){return customer;} public void setCustomer(AppUser v){customer=v;}
 public ChargingStation getStation(){return station;} public void setStation(ChargingStation v){station=v;}
 public String getMessage(){return message;} public void setMessage(String v){message=v;}
 public String getStatus(){return status;} public void setStatus(String v){status=v;}
 public LocalDateTime getCreatedAt(){return createdAt;}
}
