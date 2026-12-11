package com.example.zerowaste.Service;

import com.example.zerowaste.Entity.User;
import com.example.zerowaste.Repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.HashMap;
import java.util.Map;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;

    private BCryptPasswordEncoder bCryptPasswordEncoder = new BCryptPasswordEncoder();

    @Override
    public User create(User user) {

        if (userRepository.existsByEmail(user.getEmail())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This email already exists!"
            );
        }

        user.setPassword(
                bCryptPasswordEncoder.encode(user.getPassword())
        );

        return userRepository.save(user);
    }

    @Override
    public User getById(int  id) {

        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found with id: " + id
                ));
    }

    @Override
    public Map<String, Object> login(String email, String password) {

        User userFromDB = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found!"
                ));

        boolean match = bCryptPasswordEncoder.matches(
                password,
                userFromDB.getPassword()
        );

        if (!match) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Email or Password incorrect!"
            );
        }

        Map<String, Object> claims = new HashMap<>();
        claims.put("id", userFromDB.getId());
        claims.put("fullName", userFromDB.getFullName());
        claims.put("email", userFromDB.getEmail());

        String token = Jwts.builder()
                .setClaims(claims)
                .signWith(SignatureAlgorithm.HS256, "SECRET")
                .compact();

        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("message", "Login successful");

        return response;
    }
}
