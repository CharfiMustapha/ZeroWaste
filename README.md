# ZeroWaste

**Smart Food Management & AI-Powered Recipe Generation**

ZeroWaste is an intelligent food management application designed to help users reduce food waste and manage their food inventory efficiently. By combining AI-powered features with smart inventory tracking, ZeroWaste helps users make better use of the ingredients they already have.

## Features

### Food Inventory Management
- Add, update, and delete food items.
- Track available quantities and units.
- Monitor expiration dates.
- Manage your pantry in one place.

### AI Food Priority Detection
- Automatically analyze food items.
- Assign priority levels based on expiration dates.
- Identify ingredients that need to be consumed first.
- Help users avoid food waste.

### AI Recipe Generation
- Generate recipes based on available ingredients.
- Prioritize ingredients that are close to expiration.
- Suggest additional ingredients when necessary.
- Generate practical and creative recipes.

### AI Recipe Image Generation
- Automatically generate images for AI-generated recipes.
- Provide a visual representation of each recipe.
- Make recipe browsing more attractive and engaging.

### Automatic Ingredient Tracking
- Automatically update pantry quantities when a user chooses to cook a recipe.
- Deduct the quantities of ingredients used from the available inventory.
- Identify missing ingredients and notify users.

### Food Consumption Analytics
- Visualize food consumption statistics.
- Track ingredient usage.
- Monitor inventory trends through dashboard insights.

## Technologies Used

### Backend
- Java
- Spring Boot
- Spring Data JPA
- Hibernate
- REST API

### Database
- MySQL

### Artificial Intelligence
- AI-powered food priority detection
- AI-powered recipe generation
- AI image generation API

### Frontend
- Angular

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/CharfiMustapha/ZeroWaste.git
```

### 2. Navigate to the project

```bash
cd ZeroWaste
```

### 3. Configure the database

Create a MySQL database for the application.

Configure your database credentials in `application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/zerowaste
spring.datasource.username=YOUR_USERNAME
spring.datasource.password=YOUR_PASSWORD
```

### 4. Configure API keys

Add the required AI API credentials to your environment variables or local configuration.

Do not commit API keys or passwords to GitHub.

### 5. Run the application

Using Maven:

```bash
mvn spring-boot:run
```

## Project Objectives

- Reduce household food waste.
- Encourage responsible food consumption.
- Help users manage food inventory.
- Make recipe planning easier through artificial intelligence.
- Provide insights into food consumption habits.

## Future Improvements

- Advanced food consumption analytics.
- Personalized recipe recommendations.
- Smart shopping list generation.
- Notifications for ingredients approaching expiration.
- More intelligent food inventory management.
