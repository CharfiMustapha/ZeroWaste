package com.example.zerowaste.Service;

import com.example.zerowaste.Entity.FoodItem;
import com.example.zerowaste.Entity.Recipe;
import com.example.zerowaste.Entity.User;
import com.example.zerowaste.Repository.FoodItemRepository;
import com.example.zerowaste.Repository.RecipeRepository;
import com.example.zerowaste.Repository.UserRepository;
import com.example.zerowaste.Entity.RecipeIngredient;
import com.example.zerowaste.Entity.FoodUnit;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

@Service
public class RecipeGenerationServiceImpl implements RecipeGenerationService {

    @Autowired
    private FoodItemRepository foodItemRepository;

    @Autowired
    private RecipeRepository recipeRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ImageGenerationService imageGenerationService;

    @Value("${groq.api.url}")
    private String groqUrl;

    @Value("${groq.api.key}")
    private String groqApiKey;

    @Value("${groq.api.model}")
    private String groqModel;

    @Value("classpath:prompts/recipe-generation-system.txt")
    private Resource promptResource;

    private final RestTemplate restTemplate = new RestTemplate();

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public Recipe generateRecipe(int userId) {

        try {
            List<FoodItem> foodItems =
                    foodItemRepository.findByUserId(userId);

            if (foodItems.isEmpty()) {
                throw new RuntimeException("No food items found for this user.");
            }

            StringBuilder foodItemsData = new StringBuilder();

            for (FoodItem item : foodItems) {
                foodItemsData.append("Name: ")
                        .append(item.getName())
                        .append(", Quantity: ")
                        .append(item.getQuantity())
                        .append(", Unit: ")
                        .append(item.getUnit())
                        .append(", Expiration date: ")
                        .append(item.getExpirationDate())
                        .append(", Priority: ")
                        .append(item.getPriority())
                        .append("\n");
            }

            String systemPrompt;

            try (var inputStream = promptResource.getInputStream()) {
                systemPrompt = new String(
                        inputStream.readAllBytes(),
                        StandardCharsets.UTF_8
                );
            }

            String userPrompt =
                    "Generate a recipe using these food items:\n"
                            + foodItemsData;

            HttpHeaders headers = new HttpHeaders();
            headers.setBearerAuth(groqApiKey);
            headers.setContentType(MediaType.APPLICATION_JSON);

            Map<String, Object> body = Map.of(
                    "model", groqModel,
                    "messages", List.of(
                            Map.of("role", "system", "content", systemPrompt),
                            Map.of("role", "user", "content", userPrompt)
                    ),
                    "response_format", Map.of("type", "json_object")
            );

            HttpEntity<Map<String, Object>> request =
                    new HttpEntity<>(body, headers);

            ResponseEntity<String> response = restTemplate.exchange(
                    groqUrl,
                    HttpMethod.POST,
                    request,
                    String.class
            );

            JsonNode groqResponse =
                    objectMapper.readTree(response.getBody());

            String generatedContent = groqResponse
                    .path("choices")
                    .path(0)
                    .path("message")
                    .path("content")
                    .asText();

            JsonNode recipeJson =
                    objectMapper.readTree(generatedContent);

            String imagePrompt =
                    recipeJson.path("imagePrompt").asText();

            String image =
                    imageGenerationService.generateImage(imagePrompt);

            User user = userRepository.findById(userId)
                    .orElseThrow(() ->
                            new RuntimeException("User not found.")
                    );

            Recipe recipe = new Recipe();

            recipe.setName(recipeJson.path("name").asText());
            recipe.setInstructions(
                    recipeJson.path("instructions").asText()
            );
            recipe.setPreparationTime(
                    recipeJson.path("preparationTime").asText()
            );
            recipe.setServings(
                    recipeJson.path("servings").asInt()
            );
            recipe.setImage(image);
            recipe.setUser(user);

            JsonNode ingredientsNode = recipeJson.path("ingredients");

            for (JsonNode ingredientJson : ingredientsNode) {

                RecipeIngredient ingredient = new RecipeIngredient();

                ingredient.setName(
                        ingredientJson.path("name").asText()
                );

                ingredient.setQuantity(
                        ingredientJson.path("quantity").asDouble()
                );

                ingredient.setUnit(
                        FoodUnit.valueOf(
                                ingredientJson.path("unit").asText()
                        )
                );

                ingredient.setRecipe(recipe);

                recipe.getIngredients().add(ingredient);
            }

            return recipeRepository.save(recipe);

        } catch (Exception e) {
            throw new RuntimeException(
                    "Error generating recipe: " + e.getMessage(), e
            );
        }
    }
}