package com.looma.looma.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import com.looma.looma.service.ImageStorageService;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    // Configure access to uploaded images
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {

        String location = ImageStorageService.UPLOAD_DIR.toUri().toString();

        // Ensure the resource location ends with a slash
        if (!location.endsWith("/")) {
            location = location + "/";
        }

        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(location);
    }

    // Configure Cross-Origin Resource Sharing (CORS)
    @Override
    public void addCorsMappings(CorsRegistry registry) {

        registry.addMapping("/**")
                .allowedOriginPatterns("*")
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*");
    }
}
