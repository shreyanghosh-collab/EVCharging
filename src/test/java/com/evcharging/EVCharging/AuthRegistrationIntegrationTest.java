package com.evcharging.EVCharging;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthRegistrationIntegrationTest {
 @Autowired MockMvc mvc;

 @Test void customerRegistrationIsPublicAndReturnsToken() throws Exception {
  mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
    .content("{\"name\":\"Test Customer\",\"email\":\"customer-"+System.nanoTime()+"@example.com\",\"password\":\"StrongPass123\",\"phone\":\"9876543210\"}"))
    .andExpect(status().isOk()).andExpect(jsonPath("$.token").isNotEmpty())
    .andExpect(jsonPath("$.user.role").value("CUSTOMER"));
 }

 @Test void ownerRegistrationEndpointIsNotExposed() throws Exception {
  mvc.perform(post("/api/auth/register-owner").contentType(MediaType.APPLICATION_JSON)
    .content("{\"name\":\"Test Owner\",\"email\":\"owner-"+System.nanoTime()+"@example.com\",\"password\":\"StrongPass123\",\"phone\":\"9876543211\"}"))
    .andExpect(status().isNotFound());
 }
}
