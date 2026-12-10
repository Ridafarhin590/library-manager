package com.library.manager.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * Runs once per request, before Spring Security decides who may call what.
 * "Authorization: Bearer <token>" with a valid token -> the user and their role are put into the
 * SecurityContext. No header -> nothing happens, and a protected URL then answers 401.
 * A bad or expired token -> 401 with UNAUTHORIZED or TOKEN_EXPIRED (see RestAuthenticationEntryPoint).
 *
 * Not a @Component on purpose: Spring Boot would then also register it as a plain servlet filter, it would
 * run before Spring Security and its login would be lost. SecurityConfig creates it inside the security chain.
 */
@Slf4j
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    static final String BEARER = "Bearer ";
    /** Request attribute read by RestAuthenticationEntryPoint to pick the error code. */
    static final String TOKEN_PROBLEM = "jwt.problem";

    private final JwtService jwtService;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header != null && header.startsWith(BEARER)) {
            try {
                Claims claims = jwtService.read(header.substring(BEARER.length()));
                String role = claims.get(JwtService.ROLE_CLAIM, String.class);
                var auth = new UsernamePasswordAuthenticationToken(
                        claims.getSubject(), null, List.of(new SimpleGrantedAuthority("ROLE_" + role)));
                SecurityContextHolder.getContext().setAuthentication(auth);
            } catch (ExpiredJwtException e) {
                request.setAttribute(TOKEN_PROBLEM, "expired");
                log.debug("Expired token on {}", request.getRequestURI());
            } catch (JwtException | IllegalArgumentException e) {
                request.setAttribute(TOKEN_PROBLEM, "invalid");
                log.warn("Invalid token on {}: {}", request.getRequestURI(), e.getClass().getSimpleName());
            }
        }
        chain.doFilter(request, response);
    }
}