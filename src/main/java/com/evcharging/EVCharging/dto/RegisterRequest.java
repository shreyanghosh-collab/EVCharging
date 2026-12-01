package com.evcharging.EVCharging.dto;
import jakarta.validation.constraints.*;
public record RegisterRequest(@NotBlank String name,@Email @NotBlank String email,@NotBlank @Size(min=8) String password,@NotBlank String phone) {}
