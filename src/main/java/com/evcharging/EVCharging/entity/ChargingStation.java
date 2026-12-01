package com.evcharging.EVCharging.entity;
import com.evcharging.EVCharging.model.StationStatus;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity @Table(name="charging_stations")
public class ChargingStation {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(optional=false) @JoinColumn(name="owner_id") private AppUser owner;
 @Column(nullable=false) private String name;
 @Column(nullable=false,length=500) private String address;
 private String city; private String state; private String postalCode;
 private Double latitude; private Double longitude;
 @Column(length=1500) private String description;
 private String operatingHours="24 hours";
 @Column(nullable=false) private double pricePerKwh;
 @Enumerated(EnumType.STRING) private StationStatus status=StationStatus.PENDING_APPROVAL;
 private LocalDateTime createdAt=LocalDateTime.now();
 public Long getId(){return id;} public AppUser getOwner(){return owner;} public void setOwner(AppUser v){owner=v;}
 public String getName(){return name;} public void setName(String v){name=v;}
 public String getAddress(){return address;} public void setAddress(String v){address=v;}
 public String getCity(){return city;} public void setCity(String v){city=v;}
 public String getState(){return state;} public void setState(String v){state=v;}
 public String getPostalCode(){return postalCode;} public void setPostalCode(String v){postalCode=v;}
 public Double getLatitude(){return latitude;} public void setLatitude(Double v){latitude=v;}
 public Double getLongitude(){return longitude;} public void setLongitude(Double v){longitude=v;}
 public String getDescription(){return description;} public void setDescription(String v){description=v;}
 public String getOperatingHours(){return operatingHours;} public void setOperatingHours(String v){operatingHours=v;}
 public double getPricePerKwh(){return pricePerKwh;} public void setPricePerKwh(double v){pricePerKwh=v;}
 public StationStatus getStatus(){return status;} public void setStatus(StationStatus v){status=v;}
}
