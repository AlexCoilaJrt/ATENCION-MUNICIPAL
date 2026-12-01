package com.pe.atencion.externos.service;

import com.pe.atencion.externos.dto.ReniecResponseDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
@RequiredArgsConstructor
@Slf4j
public class ReniecClienteService {

    private final RestTemplate restTemplate;

    @Value("${reniec.api.url:https://api.factiliza.com/v1/dni/info/{dni}}")
    private String reniecApiUrl;

    private String getToken() {
        // 1. Variable de entorno del sistema
        String token = System.getenv("RENIEC_API_TOKEN");
        if (token != null && !token.isEmpty()) {
            log.info("Token obtenido de variable de entorno RENIEC_API_TOKEN");
            return token;
        }
        // 2. Fallback: property de Spring
        token = reniecApiToken;
        if (token != null && !token.isEmpty()) {
            log.info("Token obtenido de application.properties");
            return token;
        }
        log.warn("No hay token configurado para RENIEC API");
        return "";
    }

    @Value("${reniec.api.token:}")
    private String reniecApiToken;

    public ReniecResponseDto consultarDni(String dni) {
        log.info("Consultando DNI a Reniec (API Externa): {}", dni);

        try {
            String token = getToken();
            log.info("Token usado: {}", token.isEmpty() ? "VACÍO" : token.substring(0, Math.min(20, token.length())) + "...");

            HttpHeaders headers = new HttpHeaders();
            if (!token.isEmpty()) {
                headers.set("Authorization", "Bearer " + token);
            }

            HttpEntity<String> entity = new HttpEntity<>(headers);

            ResponseEntity<ReniecResponseDto> response = restTemplate.exchange(
                    reniecApiUrl,
                    HttpMethod.GET,
                    entity,
                    ReniecResponseDto.class,
                    dni);

            log.info("Reniec devolvió status: {}", response.getStatusCode());

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null && response.getBody().isSuccess()) {
                return response.getBody();
            }

        } catch (Exception e) {
            log.error("Fallo al conectar con la API de RENIEC para el DNI {}: {}", dni, e.getMessage());
        }

        return null;
    }
}
