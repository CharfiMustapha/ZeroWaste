package com.example.zerowaste.Repository;

import com.example.zerowaste.Entity.Recipe;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface RecipeRepository extends JpaRepository<Recipe, Integer> {

    List<Recipe> findByUserId(Integer userId);

    long countByUser_Id(int userId);

    @Query("SELECT LOWER(CONCAT(COALESCE(r.name, ''), ' ', COALESCE(r.instructions, ''))) " +
            "FROM Recipe r WHERE r.user.id = :userId")
    List<String> findRecipeTexts(@Param("userId") int userId);
}
