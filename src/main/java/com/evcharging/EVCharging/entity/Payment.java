package com.evcharging.EVCharging.entity;
import com.evcharging.EVCharging.model.PaymentStatus;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity @Table(name="payments")
public class Payment {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @OneToOne(optional=true) @JoinColumn(name="session_id", nullable=true, unique=true) private ChargingSession session;
 @OneToOne(optional=true) @JoinColumn(name="booking_id", nullable=true, unique=true) private Booking booking;
 @ManyToOne(optional=false) private AppUser customer;
 private double amount; private String method; private String transactionReference;
 @Enumerated(EnumType.STRING) private PaymentStatus status=PaymentStatus.SUCCESS;
 private LocalDateTime paidAt=LocalDateTime.now();
 public Long getId(){return id;} public ChargingSession getSession(){return session;} public void setSession(ChargingSession v){session=v;}
 public Booking getBooking(){return booking;} public void setBooking(Booking v){booking=v;}
 public AppUser getCustomer(){return customer;} public void setCustomer(AppUser v){customer=v;}
 public double getAmount(){return amount;} public void setAmount(double v){amount=v;}
 public String getMethod(){return method;} public void setMethod(String v){method=v;}
 public String getTransactionReference(){return transactionReference;} public void setTransactionReference(String v){transactionReference=v;}
 public PaymentStatus getStatus(){return status;} public void setStatus(PaymentStatus v){status=v;}
 public LocalDateTime getPaidAt(){return paidAt;}
}
