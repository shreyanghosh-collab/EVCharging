package com.evcharging.EVCharging.security;
import jakarta.servlet.*; import jakarta.servlet.http.*;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component; import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException; import java.util.List;
@Component
public class JwtAuthFilter extends OncePerRequestFilter {
 private final JwtService jwt; public JwtAuthFilter(JwtService jwt){this.jwt=jwt;}
 @Override protected void doFilterInternal(HttpServletRequest req,HttpServletResponse res,FilterChain chain)throws ServletException,IOException{
  String h=req.getHeader("Authorization");
  if(h!=null&&h.startsWith("Bearer ")){var c=jwt.parse(h.substring(7)); if(c!=null){
   var auth=new UsernamePasswordAuthenticationToken(c.email(),null,List.of(new SimpleGrantedAuthority("ROLE_"+c.role())));
   SecurityContextHolder.getContext().setAuthentication(auth); req.setAttribute("userId",c.id()); req.setAttribute("userRole",c.role());
  }}
  chain.doFilter(req,res);
 }
}
