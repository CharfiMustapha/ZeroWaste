package com.example.zerowaste.Service;

import com.example.zerowaste.Entity.FoodItem;
import com.example.zerowaste.Entity.FoodPriority;
import com.example.zerowaste.Repository.FoodItemRepository;
import com.example.zerowaste.Repository.RecipeRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class StatsServiceImpl implements StatsService {

    private final FoodItemRepository foodRepo;
    private final RecipeRepository recipeRepo;

    public StatsServiceImpl(FoodItemRepository foodRepo, RecipeRepository recipeRepo) {
        this.foodRepo = foodRepo;
        this.recipeRepo = recipeRepo;
    }

    @Override
    public Map<String, Object> getOverview(int userId) {
        LocalDate today = LocalDate.now();

        Map<FoodPriority, Long> counts = new EnumMap<>(FoodPriority.class);
        for (FoodPriority p : FoodPriority.values()) counts.put(p, 0L);
        for (Object[] row : foodRepo.countGroupedByPriority(userId)) {
            counts.put((FoodPriority) row[0], (Long) row[1]);
        }

        long wasted = counts.get(FoodPriority.WASTED);
        long totalActive = counts.values().stream().mapToLong(Long::longValue).sum() - wasted;

        Map<String, Object> overview = new LinkedHashMap<>();
        overview.put("totalActive", totalActive);
        overview.put("urgent", counts.get(FoodPriority.URGENT));
        overview.put("high", counts.get(FoodPriority.HIGH));
        overview.put("medium", counts.get(FoodPriority.MEDIUM));
        overview.put("low", counts.get(FoodPriority.LOW));
        overview.put("wasted", wasted);
        overview.put("expiringIn48h",
                foodRepo.countExpiringBetween(userId, FoodPriority.WASTED, today, today.plusDays(2)));
        overview.put("expiringIn7Days",
                foodRepo.countExpiringBetween(userId, FoodPriority.WASTED, today, today.plusDays(7)));
        overview.put("expired", foodRepo.countByUser_IdAndExpirationDateBefore(userId, today));
        return overview;
    }

    @Override
    public List<Map<String, Object>> getExpiryTimeline(int userId, int days) {
        LocalDate from = LocalDate.now();
        LocalDate to = from.plusDays(days - 1L);

        Map<LocalDate, Long> perDay = new HashMap<>();
        for (Object[] row : foodRepo.countPerExpirationDate(userId, FoodPriority.WASTED, from, to)) {
            perDay.put((LocalDate) row[0], (Long) row[1]);
        }

        List<Map<String, Object>> result = new ArrayList<>();
        for (int i = 0; i < days; i++) {
            LocalDate d = from.plusDays(i);
            Map<String, Object> bucket = new LinkedHashMap<>();
            bucket.put("date", d);
            bucket.put("count", perDay.getOrDefault(d, 0L));
            result.add(bucket);
        }
        return result;
    }

    @Override
    public List<Map<String, Object>> getAtRiskItems(int userId, int limit) {
        LocalDate today = LocalDate.now();
        List<FoodItem> items = foodRepo.findByUser_IdAndPriorityInOrderByExpirationDateAsc(
                userId, List.of(FoodPriority.URGENT, FoodPriority.HIGH), PageRequest.of(0, limit));

        List<Map<String, Object>> result = new ArrayList<>();
        for (FoodItem f : items) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", f.getId());
            item.put("name", f.getName());
            item.put("quantity", f.getQuantity());
            item.put("unit", f.getUnit());
            item.put("expirationDate", f.getExpirationDate());
            item.put("priority", f.getPriority());
            item.put("daysLeft", ChronoUnit.DAYS.between(today, f.getExpirationDate()));
            result.add(item);
        }
        return result;
    }

    @Override
    public long getTotalRecipes(int userId) {
        return recipeRepo.countByUser_Id(userId);
    }

    // ---------- NEW ----------

    @Override
    public Map<String, Object> getHeroStats(int userId) {
        LocalDate today = LocalDate.now();
        LocalDate limit = today.plusDays(2);

        // Waste rate = wasted items / all items. Save rate = the rest.
        long total = foodRepo.countByUser_Id(userId);
        long wasted = foodRepo.countByUser_IdAndPriority(userId, FoodPriority.WASTED);
        long wasteRate = total == 0 ? 0 : Math.round(wasted * 100.0 / total);

        // Streak = days since the last wasted item expired
        LocalDate since = foodRepo.findLastWastedDate(userId, FoodPriority.WASTED);
        if (since == null) since = foodRepo.findEarliestExpirationDate(userId);
        long streak = since == null ? 0 : Math.max(0, ChronoUnit.DAYS.between(since, today));

        // Recipes that mention the items expiring in 48h
        List<String> recipes = recipeRepo.findRecipeTexts(userId);
        List<String> soon = new ArrayList<>(
                foodRepo.findNamesExpiringBetween(userId, FoodPriority.WASTED, today, limit));
        soon.removeIf(n -> n == null || n.isBlank());
        long recipesFound = recipes.stream().filter(r -> soon.stream().anyMatch(r::contains)).count();
        long covered = soon.stream().filter(n -> recipes.stream().anyMatch(r -> r.contains(n))).count();

        Map<String, Object> hero = new LinkedHashMap<>();
        hero.put("itemsToUseSoon", foodRepo.countExpiringBetween(userId, FoodPriority.WASTED, today, limit));
        hero.put("recipesFound", recipesFound);
        hero.put("itemsCoveredByRecipes", covered);
        hero.put("wasteRate", wasteRate);
        hero.put("saveRate", total == 0 ? 0 : 100 - wasteRate);
        hero.put("noWasteStreakDays", streak);
        return hero;
    }

    // Wasted items per 7-day window, oldest first, the last window ends today
    @Override
    public List<Map<String, Object>> getWasteTrend(int userId, int weeks) {
        LocalDate today = LocalDate.now();
        LocalDate from = today.minusDays(7L * weeks - 1);

        long[] counts = new long[weeks];
        for (LocalDate d : foodRepo.findWastedDates(userId, FoodPriority.WASTED, from, today)) {
            int weeksAgo = (int) (ChronoUnit.DAYS.between(d, today) / 7);
            counts[weeks - 1 - weeksAgo]++;
        }

        List<Map<String, Object>> result = new ArrayList<>();
        for (int i = 0; i < weeks; i++) {
            Map<String, Object> week = new LinkedHashMap<>();
            week.put("weekStart", today.minusDays(7L * (weeks - 1 - i) + 6));
            week.put("count", counts[i]);
            result.add(week);
        }
        return result;
    }

    // Food item names that appear most often in the user's recipes
    @Override
    public List<Map<String, Object>> getTopIngredients(int userId, int limit) {
        List<String> recipes = recipeRepo.findRecipeTexts(userId);
        List<Map<String, Object>> result = new ArrayList<>();

        for (String name : foodRepo.findDistinctNames(userId)) {
            if (name == null || name.isBlank()) continue;
            long count = recipes.stream().filter(r -> r.contains(name)).count();
            if (count == 0) continue;
            Map<String, Object> ingredient = new LinkedHashMap<>();
            ingredient.put("name", name.substring(0, 1).toUpperCase() + name.substring(1));
            ingredient.put("recipes", count);
            result.add(ingredient);
        }
        result.sort((a, b) -> Long.compare((Long) b.get("recipes"), (Long) a.get("recipes")));
        return result.size() > limit ? new ArrayList<>(result.subList(0, limit)) : result;
    }

    @Override
    public Map<String, Object> getDashboard(int userId) {
        Map<String, Object> dashboard = new LinkedHashMap<>();
        dashboard.put("hero", getHeroStats(userId));
        dashboard.put("overview", getOverview(userId));
        dashboard.put("expiryTimeline", getExpiryTimeline(userId, 7));
        dashboard.put("atRiskItems", getAtRiskItems(userId, 5));
        dashboard.put("wasteTrend", getWasteTrend(userId, 6));
        dashboard.put("totalRecipes", getTotalRecipes(userId));
        dashboard.put("topIngredients", getTopIngredients(userId, 5));
        return dashboard;
    }
}