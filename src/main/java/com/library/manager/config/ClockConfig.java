package com.library.manager.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;
import java.time.ZoneId;

/**
 * One Clock for the whole app. Services never call LocalDate.now() directly,
 * so due dates and fines can be tested with a fixed date.
 */
@Configuration
public class ClockConfig {

    @Bean
    public Clock clock(@Value("${library.zone-id:Asia/Kolkata}") String zoneId) {
        return Clock.system(ZoneId.of(zoneId));
    }
}

