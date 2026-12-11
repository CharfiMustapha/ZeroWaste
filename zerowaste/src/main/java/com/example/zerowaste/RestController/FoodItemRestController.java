package com.example.zerowaste.RestController;

import com.example.zerowaste.Entity.FoodItem;
import com.example.zerowaste.Service.FoodItemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/fooditems")
@CrossOrigin("*")
public class FoodItemRestController {

    @Autowired
    private FoodItemService foodItemService;

    @PostMapping
    public ResponseEntity<FoodItem> create(@RequestBody FoodItem foodItem) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(foodItemService.create(foodItem));
    }

    @GetMapping("/{id}")
    public ResponseEntity<FoodItem> getById(@PathVariable int id) {
        return ResponseEntity.ok(foodItemService.getById(id));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<FoodItem>> getAll(@PathVariable int userId) {
        return ResponseEntity.ok(foodItemService.getAll(userId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<FoodItem> update(
            @PathVariable int id,
            @RequestBody FoodItem foodItem) {
        return ResponseEntity.ok(foodItemService.update(id, foodItem));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable int id) {
        foodItemService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
