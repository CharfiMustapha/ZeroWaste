package com.example.zerowaste.RestController;

import com.example.zerowaste.Service.StatsService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/stats")
@CrossOrigin
public class StatsRestController {

    private final StatsService statsService;

    public StatsRestController(StatsService statsService) {
        this.statsService = statsService;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard(@RequestParam int userId) {
        return statsService.getDashboard(userId);
    }

    @GetMapping("/overview")
    public Map<String, Object> overview(@RequestParam int userId) {
        return statsService.getOverview(userId);
    }

    @GetMapping("/expiry-timeline")
    public List<Map<String, Object>> expiryTimeline(@RequestParam int userId,
                                                    @RequestParam(defaultValue = "7") int days) {
        return statsService.getExpiryTimeline(userId, Math.min(Math.max(days, 1), 30));
    }

    @GetMapping("/at-risk")
    public List<Map<String, Object>> atRisk(@RequestParam int userId,
                                            @RequestParam(defaultValue = "5") int limit) {
        return statsService.getAtRiskItems(userId, Math.min(Math.max(limit, 1), 20));
    }

    @GetMapping("/recipes")
    public long recipes(@RequestParam int userId) {
        return statsService.getTotalRecipes(userId);
    }

    @GetMapping("/hero")
    public Map<String, Object> hero(@RequestParam int userId) {
        return statsService.getHeroStats(userId);
    }

    @GetMapping("/waste-trend")
    public List<Map<String, Object>> wasteTrend(@RequestParam int userId,
                                                @RequestParam(defaultValue = "6") int weeks) {
        return statsService.getWasteTrend(userId, Math.min(Math.max(weeks, 2), 26));
    }

    @GetMapping("/top-ingredients")
    public List<Map<String, Object>> topIngredients(@RequestParam int userId,
                                                    @RequestParam(defaultValue = "5") int limit) {
        return statsService.getTopIngredients(userId, Math.min(Math.max(limit, 1), 20));
    }
}