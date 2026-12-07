package com.library.manager.config;

import org.springframework.boot.autoconfigure.flyway.FlywayMigrationStrategy;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

/**
 * DEV ONLY. Fixes "Migration checksum mismatch":
 * repair() updates the saved checksums in flyway_schema_history to match the current
 * V1/V2/V3 files, then migrate() runs normally. Tables and data are not touched.
 */
@Configuration
@Profile("dev")
public class FlywayRepairConfig {

    @Bean
    public FlywayMigrationStrategy repairThenMigrate() {
        return flyway -> {
            flyway.repair();
            flyway.migrate();
        };
    }
}