package com.evcharging.EVCharging.entity;
import com.evcharging.EVCharging.model.SessionStatus;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity @Table(name="charging_sessions")
public class ChargingSession {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(optional=false) private AppUser customer;
 @ManyToOne(optional=false) private ChargingStation station;
 @ManyToOne(optional=false) private ChargingPort port;
 @OneToOne private Booking booking;
 private LocalDateTime startTime; private LocalDateTime endTime;
 private double energyKwh; private double cost;
 @Enumerated(EnumType.STRING) private SessionStatus status=SessionStatus.ACTIVE;
 public Long getId(){return id;} public AppUser getCustomer(){return customer;} public void setCustomer(AppUser v){customer=v;}
 public ChargingStation getStation(){return station;} public void setStation(ChargingStation v){station=v;}
 public ChargingPort getPort(){return port;} public void setPort(ChargingPort v){port=v;}
 public Booking getBooking(){return booking;} public void setBooking(Booking v){booking=v;}
 public LocalDateTime getStartTime(){return startTime;} public void setStartTime(LocalDateTime v){startTime=v;}
 public LocalDateTime getEndTime(){return endTime;} public void setEndTime(LocalDateTime v){endTime=v;}
 public double getEnergyKwh(){return energyKwh;} public void setEnergyKwh(double v){energyKwh=v;}
 public double getCost(){return cost;} public void setCost(double v){cost=v;}
 public SessionStatus getStatus(){return status;} public void setStatus(SessionStatus v){status=v;}
}
