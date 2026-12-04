// Location: backend/src/main/java/com/looma/looma/controller/UserController.java
// Purpose: user endpoints: POST /api/users/register and GET /api/users/{id}.
package com.looma.looma.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;

import com.looma.looma.service.RememberTokenService;
import com.looma.looma.entity.User;
import com.looma.looma.service.UserService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.servlet.http.HttpSession;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpServletRequest;

import java.time.Duration;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;
    private final RememberTokenService rememberTokenService;

    public UserController(
            UserService userService,
            RememberTokenService rememberTokenService) {
        this.userService = userService;
        this.rememberTokenService = rememberTokenService;
    }

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password) {
    }
    
    public record RegisterRequest(
            @NotBlank @Size(max = 50) String username,
            @NotBlank @Email @Size(max = 100) String email,
            @NotBlank @Size(min = 6, max = 72) String password) {
    }

    public record UserResponse(Integer userId, String username, String email, String role) {
        static UserResponse from(User user) {
            return new UserResponse(user.getUserId(), user.getUsername(), user.getEmail(), user.getRole());
        }
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse register(@Valid @RequestBody RegisterRequest request) {
        User user = userService.register(request.username(), request.email(), request.password());
        return UserResponse.from(user);
    }

    @GetMapping("/{id}")
    public UserResponse getById(@PathVariable Integer id) {
        return UserResponse.from(userService.getById(id));
    }
    @PostMapping("/login")
    public UserResponse login(
    		@Valid @RequestBody LoginRequest request,
            HttpSession session,
            HttpServletResponse response,
            HttpServletRequest httpRequest) {
        User user = userService.login(
                request.email(),
                request.password());
        session.setAttribute("userId", user.getUserId());
        String deviceName = httpRequest.getHeader("User-Agent");
        if (deviceName == null) {
            deviceName = "Unknown Device";
        }
        if (deviceName.length() > 100) {
            deviceName = deviceName.substring(0, 100);
        }
        String token = rememberTokenService.createToken(user, deviceName);
        ResponseCookie cookie = ResponseCookie.from("LOOMA_REMEMBER", token)
                .httpOnly(true)
                .secure(false)
                .sameSite("Lax")
                .path("/")
                .maxAge(Duration.ofDays(365))
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());

        return UserResponse.from(user);
    }
    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(
            HttpSession session,
            HttpServletRequest request,
            HttpServletResponse response) {
        if (request.getCookies() != null) {
            for (var cookie : request.getCookies()) {
                if ("LOOMA_REMEMBER".equals(cookie.getName())) {
                    rememberTokenService.deleteToken(cookie.getValue());
                    break;
                }
            }
        }
        session.invalidate();
        ResponseCookie cookie = ResponseCookie.from("LOOMA_REMEMBER", "")
                .httpOnly(true)
                .secure(false) //مؤقتا
                .sameSite("Lax")
                .path("/")
                .maxAge(0)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
    @GetMapping("/me")
    public UserResponse getCurrentUser(HttpSession session) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Not logged in");
        }
        return UserResponse.from(userService.getById(userId));
    }
}
