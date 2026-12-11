package com.example.zerowaste.RestController;

import com.example.zerowaste.Entity.FoodItem;
import com.example.zerowaste.Service.FoodPriorityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/food-priority")
@CrossOrigin("*")
public class FoodPriorityRestController {

    @Autowired
    private FoodPriorityService foodPriorityService;

    @PostMapping("/analyze/{userId}")
    public ResponseEntity<List<FoodItem>> analyzeUserFood(
            @PathVariable int userId) {

        List<FoodItem> foodItems =
                foodPriorityService.analyzeUserFood(userId);

        return ResponseEntity.ok(foodItems);
    }
}
