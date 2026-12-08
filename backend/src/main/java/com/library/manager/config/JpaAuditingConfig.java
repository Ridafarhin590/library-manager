package com.library.manager.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.auditing.DateTimeProvider;
import org.springframework.data.domain.AuditorAware;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

import java.time.Clock;
import java.util.Optional;

/**
 * Fills createdAt/updatedAt/createdBy/updatedBy on every BaseEntity.
 */
@Configuration
@EnableJpaAuditing(auditorAwareRef = "auditorProvider", dateTimeProviderRef = "auditingDateTimeProvider")
public class JpaAuditingConfig {

    static final String SYSTEM_USER = "system";

    /**
     * There is no login in this project yet, so every change is recorded as "system".
     * When Spring Security is added, read the user name from SecurityContextHolder here.
     */
      
    @Bean
    public AuditorAware<String> auditorProvider() {
        return () -> Optional.of(SYSTEM_USER);
    }

    /** Uses the same Clock as the services, so tests can control "now". */
    @Bean
    public DateTimeProvider auditingDateTimeProvider(Clock clock) {
        return () -> Optional.of(clock.instant());
    }
}