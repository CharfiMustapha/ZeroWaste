package com.example.zerowaste.Service;

import com.example.zerowaste.Entity.FoodItem;
import com.example.zerowaste.Repository.FoodItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
public class FoodItemServiceImpl implements FoodItemService {

    @Autowired
    private FoodItemRepository foodItemRepository;

    @Override
    public FoodItem create(FoodItem foodItem) {
        return foodItemRepository.save(foodItem);
    }

    @Override
    public FoodItem getById(int id) {
        return foodItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Food item not found with id: " + id
                ));
    }

    @Override
    public List<FoodItem> getAll(int userId) {
        return foodItemRepository.findByUserId(userId);
    }

    @Override
    public FoodItem update(int id, FoodItem foodItem) {
        FoodItem existingFoodItem = foodItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Food item not found with id: " + id
                ));

        existingFoodItem.setName(foodItem.getName());
        existingFoodItem.setQuantity(foodItem.getQuantity());
        existingFoodItem.setUnit(foodItem.getUnit());
        existingFoodItem.setExpirationDate(foodItem.getExpirationDate());
        existingFoodItem.setPriority(foodItem.getPriority());

        return foodItemRepository.save(existingFoodItem);
    }

    @Override
    public void delete(int id) {
        FoodItem foodItem = foodItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Food item not found with id: " + id
                ));

        foodItemRepository.delete(foodItem);
    }
}
