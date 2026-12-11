package com.looma.looma.config;

import java.io.IOException;

import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.looma.looma.entity.RememberToken;
import com.looma.looma.service.RememberTokenService;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

@Component
public class RememberMeFilter extends OncePerRequestFilter {

    private final RememberTokenService rememberTokenService;

    // Constructor injection
    public RememberMeFilter(RememberTokenService rememberTokenService) {
        this.rememberTokenService = rememberTokenService;
    }

    // Restore the user session using the remember-me cookie
    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        HttpSession session = request.getSession(false);

        // Check for an existing logged-in session
        if (session == null || session.getAttribute("userId") == null) {

            Cookie[] cookies = request.getCookies();

            if (cookies != null) {
                for (Cookie cookie : cookies) {

                    if ("LOOMA_REMEMBER".equals(cookie.getName())) {

                        // Validate the remember-me token
                        RememberToken token =
                                rememberTokenService.validateToken(cookie.getValue());

                        // Restore the user ID in the session
                        if (token != null) {
                            request.getSession(true).setAttribute(
                                    "userId",
                                    token.getUser().getUserId()
                            );
                        }

                        break;
                    }
                }
            }
        }

        // Continue the filter chain
        filterChain.doFilter(request, response);
    }
}
