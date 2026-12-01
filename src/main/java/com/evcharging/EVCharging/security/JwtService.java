package com.evcharging.EVCharging.security;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
@Component
public class JwtService {
 @Value("${app.jwt.secret}") private String secret;
 @Value("${app.jwt.expiration-ms}") private long expiry;
 private String sign(String data) throws Exception {
  Mac mac=Mac.getInstance("HmacSHA256");
  mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8),"HmacSHA256"));
  return Base64.getUrlEncoder().withoutPadding().encodeToString(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
 }
 public String create(Long id,String email,String role) {
  try {
   String header=Base64.getUrlEncoder().withoutPadding().encodeToString("{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));
   long exp=Instant.now().plusMillis(expiry).getEpochSecond();
   String payload=Base64.getUrlEncoder().withoutPadding().encodeToString(("{\"sub\":\""+email+"\",\"uid\":"+id+",\"role\":\""+role+"\",\"exp\":"+exp+"}").getBytes(StandardCharsets.UTF_8));
   String data=header+"."+payload;
   return data+"."+sign(data);
  } catch(Exception e){throw new IllegalStateException("Unable to create token",e);}
 }
 private String stringClaim(String json,String key){
  String marker="\""+key+"\":\""; int start=json.indexOf(marker);
  if(start<0)throw new IllegalArgumentException("Missing claim");
  start+=marker.length();int end=json.indexOf('"',start);
  if(end<0)throw new IllegalArgumentException("Invalid claim");
  return json.substring(start,end);
 }
 private long numberClaim(String json,String key){
  String marker="\""+key+"\":";int start=json.indexOf(marker);
  if(start<0)throw new IllegalArgumentException("Missing claim");
  start+=marker.length();int end=start;
  while(end<json.length()&&Character.isDigit(json.charAt(end)))end++;
  return Long.parseLong(json.substring(start,end));
 }
 public Claims parse(String token) {
  try {
   String[] parts=token.split("\\.");
   if(parts.length!=3||!java.security.MessageDigest.isEqual(sign(parts[0]+"."+parts[1]).getBytes(StandardCharsets.UTF_8),parts[2].getBytes(StandardCharsets.UTF_8)))return null;
   String payload=new String(Base64.getUrlDecoder().decode(parts[1]),StandardCharsets.UTF_8);
   String email=stringClaim(payload,"sub"),role=stringClaim(payload,"role");
   long id=numberClaim(payload,"uid"),exp=numberClaim(payload,"exp");
   if(Instant.now().getEpochSecond()>=exp)return null;
   return new Claims(id,email,role);
  } catch(Exception e){return null;}
 }
 public record Claims(Long id,String email,String role){}
}
