package com.example.zerowaste.RestController;

import com.example.zerowaste.Entity.Recipe;
import com.example.zerowaste.Service.RecipeService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/recipes")
@CrossOrigin(origins = "*")
public class RecipeRestController {

    @Autowired
    private RecipeService recipeService;

    @PostMapping
    public ResponseEntity<Recipe> addRecipe(@RequestBody Recipe recipe) {
        return ResponseEntity.ok(recipeService.addRecipe(recipe));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRecipe(@PathVariable int id) {
        recipeService.deleteRecipe(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Recipe> getRecipeById(@PathVariable int id) {
        return ResponseEntity.ok(recipeService.getRecipeById(id));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Recipe>> getAllRecipesByUser(
            @PathVariable int userId) {
        return ResponseEntity.ok(recipeService.getAllRecipesByUser(userId));
    }

    @PostMapping("/{recipeId}/cook/{userId}")
    public String cookRecipe(
            @PathVariable int recipeId,
            @PathVariable int userId) {

        return recipeService.cookRecipe(recipeId, userId);
    }
}