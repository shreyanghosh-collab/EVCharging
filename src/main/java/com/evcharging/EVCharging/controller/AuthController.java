package com.evcharging.EVCharging.controller;
import com.evcharging.EVCharging.dto.*; import com.evcharging.EVCharging.model.Role; import com.evcharging.EVCharging.service.AuthService;
import jakarta.validation.Valid; import org.springframework.web.bind.annotation.*; import java.util.Map;
@RestController @RequestMapping("/api/auth")
public class AuthController {
 private final AuthService auth; public AuthController(AuthService a){auth=a;}
 @PostMapping("/register") public Map<String,Object> register(@Valid @RequestBody RegisterRequest r){return auth.register(r,Role.CUSTOMER);}
 
 @PostMapping("/login") public Map<String,Object> login(@Valid @RequestBody LoginRequest r){return auth.login(r);}
}
