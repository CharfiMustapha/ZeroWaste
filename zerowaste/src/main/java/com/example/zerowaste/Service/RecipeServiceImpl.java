package com.example.zerowaste.Service;

import com.example.zerowaste.Entity.*;
import com.example.zerowaste.Repository.FoodItemRepository;
import com.example.zerowaste.Repository.RecipeRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
public class RecipeServiceImpl implements RecipeService {

    @Autowired
    private RecipeRepository recipeRepository;

    @Autowired
    private FoodItemRepository foodItemRepository;

    @Override
    public Recipe addRecipe(Recipe recipe) {
        return recipeRepository.save(recipe);
    }

    @Override
    public void deleteRecipe(int id) {
        recipeRepository.deleteById(id);
    }

    @Override
    public Recipe getRecipeById(int id) {
        return recipeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Recipe not found"));
    }

    @Override
    public List<Recipe> getAllRecipesByUser(int userId) {
        return recipeRepository.findByUserId(userId);
    }

    @Override
    @Transactional
    public String cookRecipe(int recipeId, int userId) {

        Recipe recipe = recipeRepository.findById(recipeId)
                .orElseThrow(() ->
                        new RuntimeException("Recipe not found.")
                );

        if (recipe.getUser() == null ||
                recipe.getUser().getId() != userId) {
            throw new RuntimeException(
                    "You are not authorized to cook this recipe."
            );
        }

        List<FoodItem> foodItems =
                foodItemRepository.findByUserId(userId);

        List<String> missingIngredients = new ArrayList<>();

        for (RecipeIngredient ingredient : recipe.getIngredients()) {

            double remainingQuantity = ingredient.getQuantity();

            for (FoodItem foodItem : foodItems) {

                boolean sameName =
                        foodItem.getName() != null &&
                                ingredient.getName() != null &&
                                foodItem.getName().trim().equalsIgnoreCase(
                                        ingredient.getName().trim()
                                );

                if (!sameName ||
                        foodItem.getQuantity() <= 0 ||
                        foodItem.getPriority() == FoodPriority.WASTED) {
                    continue;
                }

                double availableQuantity = convertToRecipeUnit(
                        foodItem.getQuantity(),
                        foodItem.getUnit(),
                        ingredient.getUnit()
                );

                if (availableQuantity < 0) {
                    continue;
                }

                double deductedQuantity = Math.min(
                        availableQuantity,
                        remainingQuantity
                );

                double remainingInventoryQuantity =
                        availableQuantity - deductedQuantity;

                foodItem.setQuantity(
                        convertToFoodItemUnit(
                                remainingInventoryQuantity,
                                ingredient.getUnit(),
                                foodItem.getUnit()
                        )
                );

                remainingQuantity -= deductedQuantity;

                if (remainingQuantity <= 0) {
                    break;
                }
            }

            if (remainingQuantity > 0) {

                String unit = getUnitDisplayName(
                        ingredient.getUnit()
                );

                String missing = formatQuantity(remainingQuantity)
                        + " " + unit
                        + " of " + ingredient.getName();

                missingIngredients.add(missing);
            }
        }

        foodItemRepository.saveAll(foodItems);

        if (!missingIngredients.isEmpty()) {

            StringBuilder message = new StringBuilder();

            message.append(
                    "Your inventory has been updated successfully.\n\n"
            );

            message.append(
                    "The following ingredients are still required "
                            + "to complete this recipe:\n\n"
            );

            for (String ingredient : missingIngredients) {
                message.append("- ")
                        .append(ingredient)
                        .append("\n");
            }

            message.append(
                    "\nPlease purchase or add the missing quantities "
                            + "listed above to prepare the recipe completely."
            );

            return message.toString();
        }

        return "All ingredients have been successfully deducted "
                + "from your inventory.\n"
                + "Your inventory is up to date, and you have all "
                + "the required ingredients for this recipe. Enjoy your meal!";
    }

    private double convertToRecipeUnit(
            double quantity,
            FoodUnit fromUnit,
            FoodUnit toUnit) {

        if (fromUnit == null || toUnit == null) {
            return -1;
        }

        if (fromUnit == toUnit) {
            return quantity;
        }

        // KG to G
        if (fromUnit == FoodUnit.KG && toUnit == FoodUnit.G) {
            return quantity * 1000;
        }

        // G to KG
        if (fromUnit == FoodUnit.G && toUnit == FoodUnit.KG) {
            return quantity / 1000;
        }

        // L to ML
        if (fromUnit == FoodUnit.L && toUnit == FoodUnit.ML) {
            return quantity * 1000;
        }

        // ML to L
        if (fromUnit == FoodUnit.ML && toUnit == FoodUnit.L) {
            return quantity / 1000;
        }

        return -1;
    }

    private double convertToFoodItemUnit(
            double quantity,
            FoodUnit fromUnit,
            FoodUnit toUnit) {

        if (fromUnit == null || toUnit == null) {
            return -1;
        }

        if (fromUnit == toUnit) {
            return quantity;
        }

        // G to KG
        if (fromUnit == FoodUnit.G && toUnit == FoodUnit.KG) {
            return quantity / 1000;
        }

        // KG to G
        if (fromUnit == FoodUnit.KG && toUnit == FoodUnit.G) {
            return quantity * 1000;
        }

        // ML to L
        if (fromUnit == FoodUnit.ML && toUnit == FoodUnit.L) {
            return quantity / 1000;
        }

        // L to ML
        if (fromUnit == FoodUnit.L && toUnit == FoodUnit.ML) {
            return quantity * 1000;
        }

        return -1;
    }

    private String getUnitDisplayName(FoodUnit unit) {

        if (unit == null) {
            return "";
        }

        return switch (unit) {
            case KG -> "kg";
            case G -> "g";
            case L -> "L";
            case ML -> "ml";
            case PIECES -> "pieces";
            default -> unit.name();
        };
    }

    private String formatQuantity(double quantity) {
        return BigDecimal.valueOf(quantity)
                .stripTrailingZeros()
                .toPlainString();
    }
}