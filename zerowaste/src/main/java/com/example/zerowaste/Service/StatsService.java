package com.example.zerowaste.Service;

import java.util.List;
import java.util.Map;

public interface StatsService {

    Map<String, Object> getOverview(int userId);

    List<Map<String, Object>> getExpiryTimeline(int userId, int days);

    List<Map<String, Object>> getAtRiskItems(int userId, int limit);

    long getTotalRecipes(int userId);

    Map<String, Object> getDashboard(int userId);

    Map<String, Object> getHeroStats(int userId);

    List<Map<String, Object>> getWasteTrend(int userId, int weeks);

    List<Map<String, Object>> getTopIngredients(int userId, int limit);
}