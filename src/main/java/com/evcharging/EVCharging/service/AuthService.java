package com.evcharging.EVCharging.service;
import com.evcharging.EVCharging.dto.*; import com.evcharging.EVCharging.entity.AppUser; import com.evcharging.EVCharging.model.Role;
import com.evcharging.EVCharging.repository.AppUserRepository; import com.evcharging.EVCharging.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder; import org.springframework.stereotype.Service; import org.springframework.transaction.annotation.Transactional;
import java.util.*;
@Service
public class AuthService {
 private final AppUserRepository users; private final PasswordEncoder encoder; private final JwtService jwt;
 public AuthService(AppUserRepository u,PasswordEncoder e,JwtService j){users=u;encoder=e;jwt=j;}
 @Transactional public Map<String,Object> register(RegisterRequest r,Role role){
  if(users.findByEmail(r.email()).isPresent()) throw new IllegalArgumentException("An account with this email already exists");
  AppUser u=new AppUser();u.setName(r.name());u.setEmail(r.email().toLowerCase());u.setPhone(r.phone());u.setPassword(encoder.encode(r.password()));u.setRole(role);if(role==Role.OWNER)u.setActive(false);users.save(u);
  if(role==Role.OWNER)return Map.of("status","PENDING_APPROVAL","message","Owner account submitted. An administrator must activate it before login.","user",Map.of("id",u.getId(),"name",u.getName(),"email",u.getEmail(),"role",u.getRole().name()));
  return tokenResponse(u);
 }
 public Map<String,Object> login(LoginRequest r){
  AppUser u=users.findByEmail(r.email().toLowerCase()).orElseThrow(()->new IllegalArgumentException("Invalid email or password"));
  if(!u.isActive()||!encoder.matches(r.password(),u.getPassword())||(r.role()!=null&&!r.role().isBlank()&&!u.getRole().name().equalsIgnoreCase(r.role()))) throw new IllegalArgumentException("Invalid credentials for the selected account type");
  return tokenResponse(u);
 }
 private Map<String,Object> tokenResponse(AppUser u){return Map.of("token",jwt.create(u.getId(),u.getEmail(),u.getRole().name()),"user",Map.of("id",u.getId(),"name",u.getName(),"email",u.getEmail(),"role",u.getRole().name()));}
}
