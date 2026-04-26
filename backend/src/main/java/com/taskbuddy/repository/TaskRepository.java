package com.taskbuddy.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.taskbuddy.model.Task;

public interface TaskRepository extends JpaRepository<Task, Long> {
}
