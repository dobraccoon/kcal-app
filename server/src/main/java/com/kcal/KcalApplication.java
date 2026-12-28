package com.kcal;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class KcalApplication {
    public static void main(String[] args) {
        SpringApplication.run(KcalApplication.class, args);
    }
}
