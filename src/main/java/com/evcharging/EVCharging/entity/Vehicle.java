package com.evcharging.EVCharging.entity;
import jakarta.persistence.*;
@Entity @Table(name="vehicles")
public class Vehicle {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(optional=false) private AppUser customer;
 @Column(nullable=false) private String makeModel;
 private String registrationNumber; private double batteryCapacityKwh;
 public Long getId(){return id;} public AppUser getCustomer(){return customer;} public void setCustomer(AppUser v){customer=v;}
 public String getMakeModel(){return makeModel;} public void setMakeModel(String v){makeModel=v;}
 public String getRegistrationNumber(){return registrationNumber;} public void setRegistrationNumber(String v){registrationNumber=v;}
 public double getBatteryCapacityKwh(){return batteryCapacityKwh;} public void setBatteryCapacityKwh(double v){batteryCapacityKwh=v;}
}
