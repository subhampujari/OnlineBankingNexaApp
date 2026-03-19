package com.nexabank.controller;

import com.nexabank.entity.User;
import com.nexabank.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;

    @GetMapping("/profile")
    public ResponseEntity<Map<String, Object>> getProfile(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(buildProfileMap(user));
    }

    @PutMapping("/profile")
    public ResponseEntity<Map<String, Object>> updateProfile(
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, String> request) {

        if (request.containsKey("firstName")) user.setFirstName(request.get("firstName"));
        if (request.containsKey("lastName")) user.setLastName(request.get("lastName"));
        if (request.containsKey("phone")) user.setPhone(request.get("phone"));
        if (request.containsKey("address")) user.setAddress(request.get("address"));
        if (request.containsKey("city")) user.setCity(request.get("city"));
        if (request.containsKey("country")) user.setCountry(request.get("country"));

        User updated = userRepository.save(user);
        return ResponseEntity.ok(buildProfileMap(updated));
    }

    private Map<String, Object> buildProfileMap(User user) {
        return Map.of(
                "id", user.getId(),
                "email", user.getEmail(),
                "firstName", user.getFirstName(),
                "lastName", user.getLastName(),
                "phone", user.getPhone() != null ? user.getPhone() : "",
                "address", user.getAddress() != null ? user.getAddress() : "",
                "city", user.getCity() != null ? user.getCity() : "",
                "country", user.getCountry() != null ? user.getCountry() : "",
                "role", user.getRole(),
                "isVerified", user.getIsVerified()
        );
    }
}
