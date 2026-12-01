package com.evcharging.EVCharging.entity;
import com.evcharging.EVCharging.model.PortStatus;
import jakarta.persistence.*;
@Entity @Table(name="charging_ports",uniqueConstraints=@UniqueConstraint(columnNames={"station_id","port_number"}))
public class ChargingPort {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(optional=false) @JoinColumn(name="station_id") private ChargingStation station;
 @Column(nullable=false) private String portNumber;
 private String chargerType; private String connectorType; private double capacityKw;
 @Enumerated(EnumType.STRING) private PortStatus status=PortStatus.AVAILABLE;
 public Long getId(){return id;} public ChargingStation getStation(){return station;} public void setStation(ChargingStation v){station=v;}
 public String getPortNumber(){return portNumber;} public void setPortNumber(String v){portNumber=v;}
 public String getChargerType(){return chargerType;} public void setChargerType(String v){chargerType=v;}
 public String getConnectorType(){return connectorType;} public void setConnectorType(String v){connectorType=v;}
 public double getCapacityKw(){return capacityKw;} public void setCapacityKw(double v){capacityKw=v;}
 public PortStatus getStatus(){return status;} public void setStatus(PortStatus v){status=v;}
}
