package com.evcharging.EVCharging.config;

import com.evcharging.EVCharging.entity.*;
import com.evcharging.EVCharging.model.*;
import com.evcharging.EVCharging.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {
 @Bean CommandLineRunner seedAccountsAndDemoNetwork(AppUserRepository users, ChargingStationRepository stations,
        ChargingPortRepository ports, PasswordEncoder encoder,
        @Value("${ADMIN_EMAIL:admin@voltway.local}") String adminEmail,
        @Value("${ADMIN_PASSWORD:VoltWayAdmin@2026}") String adminPassword,
        @Value("${OWNER_EMAIL:owner@voltway.local}") String ownerEmail,
        @Value("${OWNER_PASSWORD:VoltWayOwner@2026}") String ownerPassword) {
  return args -> {
   AppUser admin = users.findByEmail(adminEmail).orElseGet(() -> {
    AppUser a=new AppUser(); a.setName("VoltWay Administrator"); a.setEmail(adminEmail.toLowerCase());
    a.setPassword(encoder.encode(adminPassword)); a.setRole(Role.ADMIN); return users.save(a);
   });
   AppUser owner = users.findByEmail(ownerEmail).orElseGet(() -> {
    AppUser o=new AppUser(); o.setName("VoltWay Station Owner"); o.setEmail(ownerEmail.toLowerCase());
    o.setPassword(encoder.encode(ownerPassword)); o.setRole(Role.OWNER); return users.save(o);
   });
   // Clearly labelled sample network records make a fresh academic/demo database browsable.
   if (stations.count()==0) {
    addStation(stations,ports,owner,"VoltWay Park Street Demo Hub","Park Street, near Park Hotel","Kolkata","West Bengal",22.5535,88.3520,12.5,
      new String[][]{{"P-01","DC Fast","CCS2","60","AVAILABLE"},{"P-02","AC","Type 2","22","AVAILABLE"},{"P-03","DC Fast","CCS2","60","OCCUPIED"}});
    addStation(stations,ports,owner,"VoltWay Salt Lake Demo Hub","Sector V, Bidhannagar","Kolkata","West Bengal",22.5726,88.4331,11.0,
      new String[][]{{"P-01","DC Fast","CCS2","120","AVAILABLE"},{"P-02","AC","Type 2","22","AVAILABLE"}});
    addStation(stations,ports,owner,"VoltWay New Town Demo Hub","Action Area I, New Town","Kolkata","West Bengal",22.5797,88.4595,10.5,
      new String[][]{{"P-01","DC Fast","CCS2","60","OUT_OF_SERVICE"},{"P-02","AC","Type 2","7.4","AVAILABLE"}});
    addStation(stations,ports,owner,"VoltWay Alipore Demo Hub","Alipore Road, Alipore","Kolkata","West Bengal",22.5310,88.3310,13.0,
      new String[][]{{"P-01","DC Fast","CHAdeMO","50","AVAILABLE"},{"P-02","DC Fast","CCS2","60","AVAILABLE"}});
   }
  };
 }
 private void addStation(ChargingStationRepository stations, ChargingPortRepository ports, AppUser owner,
      String name,String address,String city,String state,double lat,double lon,double price,String[][] portRows) {
  ChargingStation s=new ChargingStation(); s.setOwner(owner); s.setName(name); s.setAddress(address); s.setCity(city); s.setState(state);
  s.setLatitude(lat); s.setLongitude(lon); s.setPricePerKwh(price); s.setDescription("Sample listing for the VoltWay academic demonstration. Confirm real-world availability before travel.");
  s.setOperatingHours("24 hours"); s.setStatus(StationStatus.ACTIVE); s=stations.save(s);
  for(String[] row:portRows){ChargingPort p=new ChargingPort();p.setStation(s);p.setPortNumber(row[0]);p.setChargerType(row[1]);p.setConnectorType(row[2]);p.setCapacityKw(Double.parseDouble(row[3]));p.setStatus(PortStatus.valueOf(row[4]));ports.save(p);}
 }
}
