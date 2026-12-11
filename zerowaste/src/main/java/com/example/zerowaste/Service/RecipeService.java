package com.example.zerowaste.Service;

import com.example.zerowaste.Entity.Recipe;
import java.util.List;

public interface RecipeService {

    Recipe addRecipe(Recipe recipe);

    void deleteRecipe(int id);

    Recipe getRecipeById(int id);

    List<Recipe> getAllRecipesByUser(int userId);

    String cookRecipe(int recipeId, int userId);
}