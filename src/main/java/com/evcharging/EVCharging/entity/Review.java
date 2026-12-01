package com.evcharging.EVCharging.entity;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity @Table(name="reviews")
public class Review {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(optional=false) private AppUser customer;
 @ManyToOne(optional=false) private ChargingStation station;
 private int rating;
 @Column(length=2000) private String comment;
 private boolean visible=true; private LocalDateTime createdAt=LocalDateTime.now();
 public Long getId(){return id;} public AppUser getCustomer(){return customer;} public void setCustomer(AppUser v){customer=v;}
 public ChargingStation getStation(){return station;} public void setStation(ChargingStation v){station=v;}
 public int getRating(){return rating;} public void setRating(int v){rating=v;}
 public String getComment(){return comment;} public void setComment(String v){comment=v;}
 public boolean isVisible(){return visible;} public void setVisible(boolean v){visible=v;}
 public LocalDateTime getCreatedAt(){return createdAt;}
}
