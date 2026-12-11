package com.example.zerowaste.Repository;

import com.example.zerowaste.Entity.FoodItem;
import com.example.zerowaste.Entity.FoodPriority;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;


public interface FoodItemRepository extends JpaRepository<FoodItem, Integer> {

    List<FoodItem> findByUserId(int userId);

    @Query("SELECT f.priority, COUNT(f) FROM FoodItem f " +
            "WHERE f.user.id = :userId GROUP BY f.priority")
    List<Object[]> countGroupedByPriority(@Param("userId") int userId);

    @Query("SELECT COUNT(f) FROM FoodItem f " +
            "WHERE f.user.id = :userId AND f.priority <> :wasted " +
            "AND f.expirationDate BETWEEN :from AND :to")
    long countExpiringBetween(@Param("userId") int userId,
                              @Param("wasted") FoodPriority wasted,
                              @Param("from") LocalDate from,
                              @Param("to") LocalDate to);

    long countByUser_IdAndExpirationDateBefore(int userId, LocalDate date);

    @Query("SELECT f.expirationDate, COUNT(f) FROM FoodItem f " +
            "WHERE f.user.id = :userId AND f.priority <> :wasted " +
            "AND f.expirationDate BETWEEN :from AND :to " +
            "GROUP BY f.expirationDate ORDER BY f.expirationDate")
    List<Object[]> countPerExpirationDate(@Param("userId") int userId,
                                          @Param("wasted") FoodPriority wasted,
                                          @Param("from") LocalDate from,
                                          @Param("to") LocalDate to);

    List<FoodItem> findByUser_IdAndPriorityInOrderByExpirationDateAsc(
            int userId, Collection<FoodPriority> priorities, Pageable pageable);

    long countByUser_Id(int userId);

    long countByUser_IdAndPriority(int userId, FoodPriority priority);

    @Query("SELECT f.expirationDate FROM FoodItem f WHERE f.user.id = :userId " +
            "AND f.priority = :wasted AND f.expirationDate BETWEEN :from AND :to")
    List<LocalDate> findWastedDates(@Param("userId") int userId,
                                    @Param("wasted") FoodPriority wasted,
                                    @Param("from") LocalDate from,
                                    @Param("to") LocalDate to);

    @Query("SELECT MAX(f.expirationDate) FROM FoodItem f " +
            "WHERE f.user.id = :userId AND f.priority = :wasted")
    LocalDate findLastWastedDate(@Param("userId") int userId,
                                 @Param("wasted") FoodPriority wasted);

    @Query("SELECT MIN(f.expirationDate) FROM FoodItem f WHERE f.user.id = :userId")
    LocalDate findEarliestExpirationDate(@Param("userId") int userId);

    @Query("SELECT DISTINCT LOWER(TRIM(f.name)) FROM FoodItem f " +
            "WHERE f.user.id = :userId AND f.priority <> :wasted " +
            "AND f.expirationDate BETWEEN :from AND :to")
    List<String> findNamesExpiringBetween(@Param("userId") int userId,
                                          @Param("wasted") FoodPriority wasted,
                                          @Param("from") LocalDate from,
                                          @Param("to") LocalDate to);

    @Query("SELECT DISTINCT LOWER(TRIM(f.name)) FROM FoodItem f WHERE f.user.id = :userId")
    List<String> findDistinctNames(@Param("userId") int userId);
}
