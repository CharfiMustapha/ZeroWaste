package com.example.zerowaste.Service;

import com.example.zerowaste.Entity.FoodItem;
import java.util.List;

public interface FoodPriorityService {

    List<FoodItem> analyzeUserFood(int userId);

}