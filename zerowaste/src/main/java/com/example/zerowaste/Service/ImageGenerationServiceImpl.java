package com.example.zerowaste.Service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.Base64;
import java.util.Map;

@Service
public class ImageGenerationServiceImpl implements ImageGenerationService {

    @Value("${cloudflare.account-id}")
    private String accountId;

    @Value("${cloudflare.api-token}")
    private String apiToken;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final String MODEL =
            "@cf/black-forest-labs/flux-1-schnell";

    @Override
    public String generateImage(String prompt) {

        try {
            String url = "https://api.cloudflare.com/client/v4/accounts/"
                    + accountId + "/ai/run/" + MODEL;

            HttpHeaders headers = new HttpHeaders();
            headers.setBearerAuth(apiToken);
            headers.setContentType(MediaType.APPLICATION_JSON);

            Map<String, Object> body = Map.of(
                    "prompt", prompt,
                    "steps", 4
            );

            HttpEntity<Map<String, Object>> request =
                    new HttpEntity<>(body, headers);

            ResponseEntity<String> response = restTemplate.exchange(
                    url,
                    HttpMethod.POST,
                    request,
                    String.class
            );

            JsonNode jsonResponse =
                    objectMapper.readTree(response.getBody());

            String imageBase64 = jsonResponse
                    .get("result")
                    .get("image")
                    .asText();

            Base64.getDecoder().decode(imageBase64);

            return imageBase64;

        } catch (Exception e) {
            throw new RuntimeException(
                    "Error generating recipe image: " + e.getMessage(), e
            );
        }
    }
}
