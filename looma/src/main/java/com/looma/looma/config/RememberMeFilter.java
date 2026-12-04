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

    public RememberMeFilter(RememberTokenService rememberTokenService) {
        this.rememberTokenService = rememberTokenService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        HttpSession session = request.getSession(false);

        if (session == null || session.getAttribute("userId") == null) {

            Cookie[] cookies = request.getCookies();

            if (cookies != null) {
                for (Cookie cookie : cookies) {

                    if ("LOOMA_REMEMBER".equals(cookie.getName())) {

                        RememberToken token =
                                rememberTokenService.validateToken(cookie.getValue());

                        if (token != null) {
                            request.getSession(true).setAttribute(
                                    "userId",
                                    token.getUser().getUserId());
                        }

                        break;
                    }
                }
            }
        }

        filterChain.doFilter(request, response);
    }
}
