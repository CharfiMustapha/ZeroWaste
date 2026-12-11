package com.example.zerowaste.Service;

import com.example.zerowaste.Entity.User;
import java.util.Map;

public interface UserService {
    User create(User user);

    User getById(int id);

    Map<String, Object> login(String email, String password);
}
