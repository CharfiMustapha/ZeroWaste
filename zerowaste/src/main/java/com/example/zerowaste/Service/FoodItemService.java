package com.example.zerowaste.Service;

import com.example.zerowaste.Entity.FoodItem;
import java.util.List;

public interface FoodItemService {

    FoodItem create(FoodItem foodItem);

    FoodItem getById(int id);

    List<FoodItem> getAll(int userId);

    FoodItem update(int id, FoodItem foodItem);

    void delete(int id);
}
