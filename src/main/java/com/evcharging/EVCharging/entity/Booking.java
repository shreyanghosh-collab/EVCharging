package com.evcharging.EVCharging.entity;
import com.evcharging.EVCharging.model.BookingStatus;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity @Table(name="bookings")
public class Booking {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(optional=false) private AppUser customer;
 @ManyToOne(optional=false) private ChargingStation station;
 @ManyToOne(optional=false) private ChargingPort port;
 @Column(nullable=false) private LocalDateTime startTime;
 @Column(nullable=false) private LocalDateTime endTime;
 private double estimatedCost;
 @Enumerated(EnumType.STRING) private BookingStatus status=BookingStatus.CONFIRMED;
 public Long getId(){return id;} public AppUser getCustomer(){return customer;} public void setCustomer(AppUser v){customer=v;}
 public ChargingStation getStation(){return station;} public void setStation(ChargingStation v){station=v;}
 public ChargingPort getPort(){return port;} public void setPort(ChargingPort v){port=v;}
 public LocalDateTime getStartTime(){return startTime;} public void setStartTime(LocalDateTime v){startTime=v;}
 public LocalDateTime getEndTime(){return endTime;} public void setEndTime(LocalDateTime v){endTime=v;}
 public double getEstimatedCost(){return estimatedCost;} public void setEstimatedCost(double v){estimatedCost=v;}
 public BookingStatus getStatus(){return status;} public void setStatus(BookingStatus v){status=v;}
}
