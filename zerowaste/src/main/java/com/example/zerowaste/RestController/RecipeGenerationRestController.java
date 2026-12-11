package com.example.zerowaste.RestController;

import com.example.zerowaste.Entity.Recipe;
import com.example.zerowaste.Service.RecipeGenerationService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/generate")
@CrossOrigin(origins = "*")
public class RecipeGenerationRestController {

    @Autowired
    private RecipeGenerationService recipeGenerationService;

    @PostMapping("/{userId}")
    public ResponseEntity<Recipe> generateRecipe(@PathVariable Integer userId) {

        Recipe recipe = recipeGenerationService.generateRecipe(userId);

        return ResponseEntity.ok(recipe);
    }
}