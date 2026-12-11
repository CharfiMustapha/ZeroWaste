package com.example.zerowaste.Service;

import com.example.zerowaste.Entity.FoodItem;
import com.example.zerowaste.Entity.FoodPriority;
import com.example.zerowaste.Repository.FoodItemRepository;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.*;

@Service
public class FoodPriorityServiceImpl implements FoodPriorityService {

    @Autowired
    private FoodItemService foodItemService;

    @Autowired
    private FoodItemRepository foodItemRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${groq.api.url}")
    private String groqUrl;

    @Value("${groq.api.model}")
    private String model;

    @Value("${groq.api.key}")
    private String apiKey;

    @Value("classpath:prompts/food-priority-system.txt")
    private Resource promptResource;

    private final RestTemplate restTemplate = new RestTemplate();

    @Override
    public List<FoodItem> analyzeUserFood(int userId) {

        List<FoodItem> foodItems = foodItemService.getAll(userId);

        if (foodItems.isEmpty()) {
            return foodItems;
        }

        try {

            String systemPrompt;

            try (var inputStream = promptResource.getInputStream()) {
                systemPrompt = new String(
                        inputStream.readAllBytes(),
                        StandardCharsets.UTF_8
                );
            }

            Map<String, Object> inventory = new HashMap<>();

            inventory.put("currentDate", LocalDate.now().toString());

            List<Map<String, Object>> foods = new ArrayList<>();

            for (FoodItem food : foodItems) {

                Map<String, Object> item = new HashMap<>();

                item.put("id", food.getId());
                item.put("name", food.getName());
                item.put("quantity", food.getQuantity());
                item.put("unit", food.getUnit());
                item.put(
                        "expirationDate",
                        food.getExpirationDate().toString()
                );

                foods.add(item);
            }

            inventory.put("foods", foods);

            String inventoryJson =
                    objectMapper.writeValueAsString(inventory);

            Map<String, Object> requestBody = new HashMap<>();

            requestBody.put("model", model);
            requestBody.put("temperature", 0.2);

            List<Map<String, String>> messages = new ArrayList<>();

            messages.add(Map.of(
                    "role", "system",
                    "content", systemPrompt
            ));

            messages.add(Map.of(
                    "role", "user",
                    "content", inventoryJson
            ));

            requestBody.put("messages", messages);

            requestBody.put(
                    "response_format",
                    Map.of("type", "json_object")
            );

            HttpHeaders headers = new HttpHeaders();

            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);

            HttpEntity<Map<String, Object>> request =
                    new HttpEntity<>(requestBody, headers);

            ResponseEntity<String> response =
                    restTemplate.postForEntity(
                            groqUrl,
                            request,
                            String.class
                    );

            if (response.getBody() == null) {
                throw new RuntimeException("Empty response from AI");
            }

            JsonNode responseJson =
                    objectMapper.readTree(response.getBody());

            String aiContent = responseJson
                    .path("choices")
                    .path(0)
                    .path("message")
                    .path("content")
                    .asText();

            if (aiContent == null || aiContent.isBlank()) {
                throw new RuntimeException("AI returned no analysis");
            }

            JsonNode resultJson = objectMapper.readTree(aiContent);

            JsonNode results = resultJson.path("items");

            if (!results.isArray()) {
                throw new RuntimeException(
                        "Invalid AI response format"
                );
            }

            Set<Integer> expectedIds = new HashSet<>();

            for (FoodItem food : foodItems) {
                expectedIds.add(food.getId());
            }

            Map<Integer, FoodPriority> priorities = new HashMap<>();

            for (JsonNode result : results) {

                int id = result.path("id").asInt(-1);

                String priorityValue =
                        result.path("priority").asText("");

                if (!expectedIds.contains(id)) {
                    throw new RuntimeException(
                            "AI returned an unknown food ID: " + id
                    );
                }

                FoodPriority priority;

                try {
                    priority = FoodPriority.valueOf(
                            priorityValue.trim().toUpperCase()
                    );
                } catch (IllegalArgumentException e) {
                    throw new RuntimeException(
                            "Invalid priority returned by AI: "
                                    + priorityValue
                    );
                }

                if (priorities.putIfAbsent(id, priority) != null) {
                    throw new RuntimeException(
                            "Duplicate food ID in AI response: " + id
                    );
                }
            }

            if (!priorities.keySet().equals(expectedIds)) {
                throw new RuntimeException(
                        "AI did not return a priority for every food item"
                );
            }

            for (FoodItem food : foodItems) {

                food.setPriority(priorities.get(food.getId()));
            }

            return foodItemRepository.saveAll(foodItems);

        } catch (Exception e) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Food priority analysis failed: " + e.getMessage(),
                    e
            );
        }
    }
}
