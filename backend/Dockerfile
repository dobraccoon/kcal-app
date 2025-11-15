# Многоэтапная сборка для уменьшения размера образа
# Используем официальный образ Gradle с JDK 21
FROM gradle:8-jdk21 AS build

WORKDIR /app

# Копирование файлов Gradle Wrapper
COPY build.gradle settings.gradle ./
COPY gradlew ./
COPY gradle ./gradle

# Делаем gradlew исполняемым
RUN chmod +x gradlew

# Копирование исходного кода
COPY src ./src

# Сборка приложения через Gradle Wrapper
RUN ./gradlew clean build -x test --no-daemon

# Финальный образ
FROM eclipse-temurin:21-jre-alpine

# Установка необходимых библиотек для работы с PostgreSQL
RUN apk add --no-cache libc6-compat

WORKDIR /app

# Копирование JAR файла из этапа сборки
COPY --from=build /app/build/libs/*.jar app.jar

# Открытие порта
EXPOSE 8080

# Запуск приложения
ENTRYPOINT ["java", "-jar", "-Xms512m", "-Xmx1024m", "app.jar"]
