package com.library.manager.security;

import com.library.manager.config.JwtProperties;
import com.library.manager.entity.AppUser;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Instant;
import java.util.Date;

/**
 * Makes and reads the access tokens. A token holds the username (sub), the role and the expiry time,
 * signed with HS256, so nobody can change them without the secret.
 */
@Service
public class JwtService {

    static final String ROLE_CLAIM = "role";

    private final JwtProperties properties;
    private final Clock clock;
    private final SecretKey key;

    public JwtService(JwtProperties properties, Clock clock) {
        this.properties = properties;
        this.clock = clock;
        this.key = Keys.hmacShaKeyFor(properties.secret().getBytes(StandardCharsets.UTF_8));
    }

    /** A new token for this user, valid for library.jwt.expiration-minutes. */
    public IssuedToken issue(AppUser user) {
        Instant now = clock.instant();
        Instant expiresAt = now.plusSeconds(properties.expirationMinutes() * 60);
        String token = Jwts.builder()
                .issuer(properties.issuer())
                .subject(user.getUsername())
                .claim(ROLE_CLAIM, user.getRole().name())
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiresAt))
                .signWith(key)
                .compact();
        return new IssuedToken(token, expiresAt);
    }

    /**
     * Checks the signature, the issuer and the expiry, and returns what the token says.
     * Throws io.jsonwebtoken.ExpiredJwtException for an expired token,
     * and another JwtException for any other bad token (changed, fake, wrong issuer).
     */
    public Claims read(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .requireIssuer(properties.issuer())
                .clock(() -> Date.from(clock.instant()))
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    /** The token text and when it stops working (sent to the frontend at login). */
    public record IssuedToken(String token, Instant expiresAt) {
    }
}