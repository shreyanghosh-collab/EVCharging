package com.evcharging.EVCharging.controller;
import com.evcharging.EVCharging.service.PlatformService; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/public")
public class PublicController {
 private final PlatformService p; public PublicController(PlatformService p){this.p=p;}
 @GetMapping("/stations") public List<Map<String,Object>> stations(@RequestParam(required=false) String q,@RequestParam(required=false) String connectorType,@RequestParam(required=false) Double maxPrice,@RequestParam(required=false) Double minKw,@RequestParam(required=false) Boolean availableOnly){return p.publicStations(q,connectorType,maxPrice,minKw,availableOnly);}
 @GetMapping("/stations/{id}") public Map<String,Object> station(@PathVariable Long id){return p.stationView(p.station(id));}
}
