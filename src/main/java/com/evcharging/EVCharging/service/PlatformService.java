package com.evcharging.EVCharging.service;
import com.evcharging.EVCharging.entity.*; import com.evcharging.EVCharging.model.*; import com.evcharging.EVCharging.repository.*;
import org.springframework.beans.factory.annotation.Value; import org.springframework.stereotype.Service; import org.springframework.transaction.annotation.Transactional;
import java.time.*; import java.util.*;
@Service
public class PlatformService {
 private final AppUserRepository users; private final ChargingStationRepository stations; private final ChargingPortRepository ports;
 private final BookingRepository bookings; private final ChargingSessionRepository sessions; private final PaymentRepository payments;
 private final ReviewRepository reviews; private final ComplaintRepository complaints; private final double commissionRate;
 public PlatformService(AppUserRepository u,ChargingStationRepository s,ChargingPortRepository p,BookingRepository b,ChargingSessionRepository cs,PaymentRepository pay,ReviewRepository r,ComplaintRepository c,@Value("${app.platform.commission-rate:0.10}") double commissionRate){this.commissionRate=commissionRate;users=u;stations=s;ports=p;bookings=b;sessions=cs;payments=pay;reviews=r;complaints=c;}
 public AppUser user(Long id){return users.findById(id).orElseThrow(()->new NoSuchElementException("User not found"));}
 public ChargingStation station(Long id){return stations.findById(id).orElseThrow(()->new NoSuchElementException("Station not found"));}
 public ChargingPort port(Long id){return ports.findById(id).orElseThrow(()->new NoSuchElementException("Port not found"));}
 public Map<String,Object> stationView(ChargingStation s){return Map.ofEntries(Map.entry("id",s.getId()),Map.entry("name",s.getName()),Map.entry("ownerId",s.getOwner().getId()),Map.entry("ownerName",s.getOwner().getName()),Map.entry("address",s.getAddress()),Map.entry("city",Objects.toString(s.getCity(),"")),Map.entry("state",Objects.toString(s.getState(),"")),Map.entry("postalCode",Objects.toString(s.getPostalCode(),"")),Map.entry("description",Objects.toString(s.getDescription(),"")),Map.entry("operatingHours",s.getOperatingHours()),Map.entry("pricePerKwh",s.getPricePerKwh()),Map.entry("status",s.getStatus().name()),Map.entry("latitude",s.getLatitude()==null?0.0:s.getLatitude()),Map.entry("longitude",s.getLongitude()==null?0.0:s.getLongitude()),Map.entry("averageRating",reviews.findByStationIdAndVisibleTrue(s.getId()).stream().mapToInt(Review::getRating).average().orElse(0.0)),Map.entry("reviewCount",reviews.findByStationIdAndVisibleTrue(s.getId()).size()),Map.entry("ports",ports.findByStationId(s.getId()).stream().map(this::portView).toList()));}
 public Map<String,Object> portView(ChargingPort p){return Map.of("id",p.getId(),"stationId",p.getStation().getId(),"portNumber",p.getPortNumber(),"chargerType",Objects.toString(p.getChargerType(),""),"connectorType",Objects.toString(p.getConnectorType(),""),"capacityKw",p.getCapacityKw(),"status",p.getStatus().name());}
 @Transactional public ChargingStation createStation(Long uid,Map<String,Object> m){
  ChargingStation s=new ChargingStation();s.setOwner(user(uid));s.setName(str(m,"name"));s.setAddress(str(m,"address"));s.setCity(Objects.toString(m.get("city"),""));s.setState(Objects.toString(m.get("state"),""));s.setPostalCode(Objects.toString(m.get("postalCode"),""));s.setDescription(Objects.toString(m.get("description"),""));s.setOperatingHours(m.getOrDefault("operatingHours","24 hours").toString());s.setPricePerKwh(num(m,"pricePerKwh"));s.setLatitude(nullableNum(m,"latitude"));s.setLongitude(nullableNum(m,"longitude"));s.setStatus(StationStatus.PENDING_APPROVAL);return stations.save(s);
 }
 @Transactional public ChargingStation updateStation(Long uid,Long sid,Map<String,Object> m){
  ChargingStation s=station(sid);own(uid,s);
  if(m.containsKey("name"))s.setName(str(m,"name"));if(m.containsKey("address"))s.setAddress(str(m,"address"));
  if(m.containsKey("city"))s.setCity(Objects.toString(m.get("city"),""));if(m.containsKey("state"))s.setState(Objects.toString(m.get("state"),""));
  if(m.containsKey("postalCode"))s.setPostalCode(Objects.toString(m.get("postalCode"),""));if(m.containsKey("description"))s.setDescription(Objects.toString(m.get("description"),""));
  if(m.containsKey("operatingHours"))s.setOperatingHours(Objects.toString(m.get("operatingHours"),""));
  if(m.containsKey("pricePerKwh"))s.setPricePerKwh(num(m,"pricePerKwh"));
  if(m.containsKey("latitude"))s.setLatitude(nullableNum(m,"latitude"));if(m.containsKey("longitude"))s.setLongitude(nullableNum(m,"longitude"));
  return stations.save(s);
 }
 @Transactional public ChargingPort addPort(Long uid,Long sid,Map<String,Object> m){ChargingStation s=station(sid);own(uid,s);ChargingPort p=new ChargingPort();p.setStation(s);p.setPortNumber(str(m,"portNumber"));p.setChargerType(str(m,"chargerType"));p.setConnectorType(str(m,"connectorType"));p.setCapacityKw(num(m,"capacityKw"));return ports.save(p);}
 private void own(Long uid,ChargingStation s){if(!s.getOwner().getId().equals(uid))throw new SecurityException("You do not own this station");}
 private String str(Map<String,Object> m,String k){Object v=m.get(k);if(v==null||v.toString().isBlank())throw new IllegalArgumentException(k+" is required");return v.toString();}
 private double num(Map<String,Object> m,String k){Object v=m.get(k);if(v==null)throw new IllegalArgumentException(k+" is required");double d=Double.parseDouble(v.toString());if(d<0)throw new IllegalArgumentException(k+" cannot be negative");return d;}
 private Double nullableNum(Map<String,Object> m,String k){return m.get(k)==null?null:Double.valueOf(m.get(k).toString());}
 public List<Map<String,Object>> publicStations(String q,String connectorType,Double maxPrice,Double minKw,Boolean availableOnly){return stations.findByStatus(StationStatus.ACTIVE).stream()
  .filter(s->q==null||q.isBlank()||s.getName().toLowerCase().contains(q.toLowerCase())||Objects.toString(s.getCity(),"").toLowerCase().contains(q.toLowerCase())||s.getAddress().toLowerCase().contains(q.toLowerCase()))
  .filter(s->maxPrice==null||s.getPricePerKwh()<=maxPrice)
  .filter(s->connectorType==null&&minKw==null&&(availableOnly==null||!availableOnly)||ports.findByStationId(s.getId()).stream().anyMatch(p->(connectorType==null||p.getConnectorType().equalsIgnoreCase(connectorType))&&(minKw==null||p.getCapacityKw()>=minKw)&&(availableOnly==null||!availableOnly||p.getStatus()==PortStatus.AVAILABLE)))
  .map(this::stationView).sorted((a,b)->Double.compare((Double)b.get("averageRating"),(Double)a.get("averageRating"))).toList();}
 public List<Map<String,Object>> publicStations(String q){return publicStations(q,null,null,null,null);}

 @Transactional public Booking book(Long uid,Map<String,Object> m){
  ChargingPort p=ports.findByIdForUpdate(Long.valueOf(m.get("portId").toString())).orElseThrow(()->new NoSuchElementException("Port not found"));ChargingStation s=p.getStation();
  if(s.getStatus()!=StationStatus.ACTIVE||p.getStatus()!=PortStatus.AVAILABLE)throw new IllegalArgumentException("Station or port is not available");
  LocalDateTime start=LocalDateTime.parse(str(m,"startTime"));int mins=Integer.parseInt(str(m,"durationMinutes"));
  if(mins<15||mins>720||!start.isAfter(LocalDateTime.now()))throw new IllegalArgumentException("Choose a future time and duration between 15 and 720 minutes");
  LocalDateTime end=start.plusMinutes(mins);
  if(bookings.existsByPortIdAndStatusAndStartTimeLessThanAndEndTimeGreaterThan(p.getId(),BookingStatus.CONFIRMED,end,start))throw new IllegalArgumentException("This port already has an overlapping booking");
  Booking b=new Booking();b.setCustomer(user(uid));b.setStation(s);b.setPort(p);b.setStartTime(start);b.setEndTime(end);b.setEstimatedCost(s.getPricePerKwh()*p.getCapacityKw()*mins/60.0);return bookings.save(b);
 }
 @Transactional public Map<String,Object> startSession(Long uid,Long bookingId){
  Booking b=bookings.findById(bookingId).orElseThrow(()->new NoSuchElementException("Booking not found"));
  if(!b.getCustomer().getId().equals(uid)||b.getStatus()!=BookingStatus.CONFIRMED)throw new SecurityException("Booking unavailable");
  if(LocalDateTime.now().isBefore(b.getStartTime().minusMinutes(15))||LocalDateTime.now().isAfter(b.getEndTime()))throw new IllegalArgumentException("Session can only start within the booking window (15 minutes early to end time)");
  ChargingPort lockedPort=ports.findByIdForUpdate(b.getPort().getId()).orElseThrow(()->new NoSuchElementException("Charging port not found"));
  if(lockedPort.getStatus()!=PortStatus.AVAILABLE)throw new IllegalArgumentException("Port is not available");
  if(sessions.findAll().stream().anyMatch(x->x.getPort().getId().equals(lockedPort.getId())&&x.getStatus()==SessionStatus.ACTIVE))throw new IllegalArgumentException("Port is already occupied");
  ChargingSession cs=new ChargingSession();cs.setCustomer(user(uid));cs.setStation(b.getStation());cs.setPort(lockedPort);cs.setBooking(b);cs.setStartTime(LocalDateTime.now());cs=sessions.save(cs);lockedPort.setStatus(PortStatus.OCCUPIED);ports.save(lockedPort);return sessionView(cs);
 }
 @Transactional public Map<String,Object> endSession(Long uid,Long id){
  ChargingSession cs=sessions.findById(id).orElseThrow(()->new NoSuchElementException("Session not found"));
  if(!cs.getCustomer().getId().equals(uid)||cs.getStatus()!=SessionStatus.ACTIVE)throw new SecurityException("Active session not found");
  LocalDateTime end=LocalDateTime.now();long seconds=Math.max(60,Duration.between(cs.getStartTime(),end).getSeconds());
  double hours=seconds/3600.0;cs.setEndTime(end);cs.setEnergyKwh(Math.round(cs.getPort().getCapacityKw()*hours*100.0)/100.0);cs.setCost(Math.round(cs.getEnergyKwh()*cs.getStation().getPricePerKwh()*100.0)/100.0);cs.setStatus(SessionStatus.COMPLETED);
  cs.getPort().setStatus(PortStatus.AVAILABLE);ports.save(cs.getPort());if(cs.getBooking()!=null)cs.getBooking().setStatus(BookingStatus.COMPLETED);sessions.save(cs);
  return sessionView(cs);
 }
 public Map<String,Object> sessionView(ChargingSession s){return Map.of("id",s.getId(),"station",s.getStation().getName(),"portId",s.getPort().getId(),"startTime",s.getStartTime().toString(),"endTime",s.getEndTime()==null?"":s.getEndTime().toString(),"energyKwh",s.getEnergyKwh(),"cost",s.getCost(),"status",s.getStatus().name(),"paid",payments.findAll().stream().anyMatch(x->(x.getSession()!=null&&x.getSession().getId().equals(s.getId()))||(s.getBooking()!=null&&x.getBooking()!=null&&x.getBooking().getId().equals(s.getBooking().getId()))));}
 @Transactional public Payment pay(Long uid,Long sessionId,String method){
  ChargingSession cs=sessions.findById(sessionId).orElseThrow(()->new NoSuchElementException("Session not found"));
  if(!cs.getCustomer().getId().equals(uid)||cs.getStatus()!=SessionStatus.COMPLETED)throw new SecurityException("Only your completed sessions can be paid");
  if(payments.findAll().stream().anyMatch(p->(p.getSession()!=null&&p.getSession().getId().equals(sessionId))||(cs.getBooking()!=null&&p.getBooking()!=null&&p.getBooking().getId().equals(cs.getBooking().getId()))))throw new IllegalArgumentException("Session is already paid");
  Payment p=new Payment();p.setSession(cs);p.setCustomer(user(uid));p.setAmount(cs.getCost());p.setMethod(method);p.setTransactionReference("EV"+UUID.randomUUID().toString().replace("-","").substring(0,12).toUpperCase());return payments.save(p);
 }

 @Transactional public Payment payBooking(Long uid,Long bookingId,String method){
  Booking b=bookings.findById(bookingId).orElseThrow(()->new NoSuchElementException("Booking not found"));
  if(!b.getCustomer().getId().equals(uid)||b.getStatus()!=BookingStatus.CONFIRMED)throw new SecurityException("Only your confirmed bookings can be paid");
  if(payments.existsByBookingId(bookingId))throw new IllegalArgumentException("This booking already has a payment record");
  Payment p=new Payment();p.setBooking(b);p.setCustomer(user(uid));p.setAmount(b.getEstimatedCost());p.setMethod(method);
  p.setTransactionReference("VOLT"+UUID.randomUUID().toString().replace("-","").substring(0,12).toUpperCase());
  if("CASH".equals(method))p.setStatus(PaymentStatus.PENDING);
  return payments.save(p);
 }
 @Transactional public Review review(Long uid,Map<String,Object> m){ChargingStation s=station(Long.valueOf(m.get("stationId").toString()));int rating=Integer.parseInt(m.get("rating").toString());if(rating<1||rating>5)throw new IllegalArgumentException("Rating must be from 1 to 5");Review r=new Review();r.setCustomer(user(uid));r.setStation(s);r.setRating(rating);r.setComment(Objects.toString(m.get("comment"),""));return reviews.save(r);}
 @Transactional public Complaint complaint(Long uid,Map<String,Object> m){Complaint c=new Complaint();c.setCustomer(user(uid));if(m.get("stationId")!=null)c.setStation(station(Long.valueOf(m.get("stationId").toString())));c.setMessage(str(m,"message"));return complaints.save(c);}
 public Map<String,Object> adminStats(){double gross=payments.findAll().stream().mapToDouble(Payment::getAmount).sum();return Map.of("customers",users.countByRole(Role.CUSTOMER),"owners",users.countByRole(Role.OWNER),"stations",stations.count(),"sessions",sessions.count(),"bookings",bookings.count(),"payments",payments.count(),"revenue",gross,"platformCommission",gross*commissionRate,"ownerEarnings",gross*(1-commissionRate));}
 public Map<String,Object> ownerStats(Long uid){List<ChargingStation> own=stations.findByOwnerId(uid);Set<Long> ids=new HashSet<>();own.forEach(s->ids.add(s.getId()));List<Payment> ps=payments.findAll().stream().filter(p->(p.getSession()!=null&&ids.contains(p.getSession().getStation().getId()))||(p.getBooking()!=null&&ids.contains(p.getBooking().getStation().getId()))).toList();double gross=ps.stream().mapToDouble(Payment::getAmount).sum();return Map.of("stations",own.size(),"payments",ps.size(),"grossRevenue",gross,"commissionRate",commissionRate,"platformCommission",gross*commissionRate,"estimatedNetIncome",gross*(1-commissionRate));}
 public Map<String,Object> customerStats(Long uid){return Map.of("bookings",bookings.findByCustomerId(uid).size(),"sessions",sessions.findByCustomerId(uid).size(),"payments",payments.findByCustomerId(uid).size(),"totalSpent",payments.findByCustomerId(uid).stream().mapToDouble(Payment::getAmount).sum());}
}
