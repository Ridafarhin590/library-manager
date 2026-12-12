# ---- Stage 1: build the jar with Maven ----
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app

# Download dependencies first (cached while pom.xml does not change)
COPY pom.xml .
RUN mvn -B -q dependency:go-offline

# Build the app (tests are run on your PC / in CI, not here)
COPY src ./src
RUN mvn -B -q -DskipTests package

# ---- Stage 2: small image that only runs the jar ----
FROM eclipse-temurin:17-jre
WORKDIR /app

# Run as a normal user, not root
RUN useradd --system --uid 1001 spring
USER spring

COPY --from=build /app/target/*.jar app.jar

# Production profile: every DB setting and secret comes from environment variables
ENV SPRING_PROFILES_ACTIVE=prod
# Free servers have little memory: let Java use at most 75% of it
ENV JAVA_OPTS="-XX:MaxRAMPercentage=75 -XX:+UseSerialGC"

# Render gives the port in $PORT; 8080 when run anywhere else
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -Dserver.port=${PORT:-8080} -jar app.jar"]