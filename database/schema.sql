-- CodeQuest Gamified Learning Platform - Database Schema
CREATE DATABASE IF NOT EXISTS suvasiush;
USE suvasiush;

-- Users table
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    points INT NOT NULL DEFAULT 0,
    level INT NOT NULL DEFAULT 1,
    streak INT NOT NULL DEFAULT 0,
    last_activity_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Courses table
CREATE TABLE courses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    category VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Questions table
CREATE TABLE questions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    course_id BIGINT NOT NULL,
    difficulty ENUM('easy','medium','hard') NOT NULL DEFAULT 'easy',
    question_text TEXT NOT NULL,
    correct_answer TEXT NOT NULL,
    type ENUM('multiple_choice','coding','fill_blank','puzzle') NOT NULL,
    options JSON,
    hints JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

-- Submissions table
CREATE TABLE submissions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    question_id BIGINT NOT NULL,
    answer TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    points_earned INT NOT NULL DEFAULT 0,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

-- Rewards table
CREATE TABLE rewards (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    points_required INT NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    image_url VARCHAR(255),
    category VARCHAR(50)
);

-- Redemptions table
CREATE TABLE redemptions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    reward_id BIGINT NOT NULL,
    redeemed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (reward_id) REFERENCES rewards(id) ON DELETE CASCADE
);

-- Leaderboard table
CREATE TABLE leaderboard (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    score INT NOT NULL DEFAULT 0,
    weekly_score INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Achievements table
CREATE TABLE achievements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    badge_icon VARCHAR(255),
    points_required INT NOT NULL DEFAULT 0,
    condition_type VARCHAR(50)
);

-- User Achievements table
CREATE TABLE user_achievements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    achievement_id BIGINT NOT NULL,
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (achievement_id) REFERENCES achievements(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_achievement (user_id, achievement_id)
);

-- =============================================
-- SAMPLE DATA
-- =============================================

-- Sample Courses
INSERT INTO courses (id, title, description, category) VALUES
(1, 'Python Basics', 'Master the fundamentals of Python programming. Learn variables, control flow, functions, and data structures through interactive challenges.', 'Programming'),
(2, 'JavaScript Fundamentals', 'Dive into JavaScript and learn how the web works. Cover ES6+, DOM manipulation, async programming, and more.', 'Web Development');

-- Sample Questions for Python Basics (course_id=1)
INSERT INTO questions (id, course_id, difficulty, question_text, correct_answer, type, options, hints) VALUES
(1, 1, 'easy', 'What is the output of print(type(42))?', "<class 'int'>", 'multiple_choice',
 '["<class ''int''>", "<class ''str''>", "<class ''float''>", "<class ''num''>"]',
 '["The type() function returns the data type of a variable", "42 is a whole number with no decimal point"]'),

(2, 1, 'easy', 'Fill in the blank: To create a list in Python you use _______ brackets.', 'square', 'fill_blank',
 NULL,
 '["Python has three types of brackets: (), [], {}", "Lists are mutable ordered sequences"]'),

(3, 1, 'medium', 'Write a Python function called `add` that takes two parameters `a` and `b` and returns their sum.', 'def add(a, b):\n    return a + b', 'coding',
 NULL,
 '["Use the def keyword to define a function", "The return statement sends back a value", "Example: def greet(name): return ''Hello '' + name"]'),

(4, 1, 'medium', 'What does the following code print?\n\nfor i in range(3):\n    print(i)', '0\n1\n2', 'multiple_choice',
 '["0\n1\n2", "1\n2\n3", "0\n1\n2\n3", "1\n2"]',
 '["range(3) generates numbers starting from 0", "range is exclusive of the end value"]'),

(5, 1, 'hard', 'Write a Python function `fibonacci(n)` that returns the nth Fibonacci number using recursion. fibonacci(0)=0, fibonacci(1)=1.', 'def fibonacci(n):\n    if n <= 0:\n        return 0\n    elif n == 1:\n        return 1\n    else:\n        return fibonacci(n-1) + fibonacci(n-2)', 'coding',
 NULL,
 '["A recursive function calls itself", "You need a base case to stop recursion", "fibonacci(5) = fibonacci(4) + fibonacci(3)"]');

-- Sample Questions for JavaScript Fundamentals (course_id=2)
INSERT INTO questions (id, course_id, difficulty, question_text, correct_answer, type, options, hints) VALUES
(6, 2, 'easy', 'Which keyword is used to declare a constant variable in JavaScript?', 'const', 'multiple_choice',
 '["const", "var", "let", "fixed"]',
 '["Constants cannot be reassigned after declaration", "ES6 introduced const and let"]'),

(7, 2, 'easy', 'Fill in the blank: In JavaScript, template literals use _______ quotes.', 'backtick', 'fill_blank',
 NULL,
 '["Template literals allow embedded expressions", "Look for the key below Escape on your keyboard"]'),

(8, 2, 'medium', 'Write a JavaScript arrow function called `double` that takes a number `n` and returns it doubled.', 'const double = (n) => n * 2;', 'coding',
 NULL,
 '["Arrow functions use the => syntax", "If the body is a single expression, you can omit the return keyword", "Example: const square = (x) => x * x"]'),

(9, 2, 'medium', 'What is the output of console.log(typeof null)?', 'object', 'multiple_choice',
 '["object", "null", "undefined", "string"]',
 '["This is a famous JavaScript quirk", "typeof returns a string representing the type"]'),

(10, 2, 'hard', 'Write a JavaScript function `fetchUser(id)` that returns a Promise. The promise should resolve with {id: id, name: "User"+id} after 100ms using setTimeout.', 'function fetchUser(id) {\n  return new Promise((resolve) => {\n    setTimeout(() => resolve({ id: id, name: "User" + id }), 100);\n  });\n}', 'coding',
 NULL,
 '["Use new Promise((resolve, reject) => {})", "setTimeout(callback, delay) delays execution", "Call resolve() with the value to return"]');

-- Sample Rewards
INSERT INTO rewards (id, name, description, points_required, stock, image_url, category) VALUES
(1, 'CodeQuest Sticker Pack', 'A set of 5 exclusive CodeQuest holographic stickers for your laptop!', 50, 100, '/images/sticker.png', 'Physical'),
(2, 'Developer Notebook', 'Premium hardcover notebook with CodeQuest branding. Perfect for notes and sketches.', 200, 50, '/images/notebook.png', 'Physical'),
(3, 'CodeQuest T-Shirt', 'Soft cotton t-shirt with the CodeQuest logo. Available in S, M, L, XL.', 500, 25, '/images/tshirt.png', 'Physical'),
(4, 'Online Course Coupon', '20% discount coupon for any premium course on our partner platforms.', 100, 200, '/images/coupon.png', 'Digital'),
(5, 'Digital Excellence Badge', 'Exclusive digital badge for your profile showing you are a top coder!', 30, 999, '/images/badge.png', 'Digital');

-- Sample Achievements
INSERT INTO achievements (id, name, description, badge_icon, points_required, condition_type) VALUES
(1, 'First Steps', 'Complete your very first question correctly.', '🎯', 0, 'first_correct'),
(2, 'Point Collector', 'Accumulate 100 total points.', '💰', 100, 'total_points'),
(3, 'Century Club', 'Accumulate 500 total points.', '🏆', 500, 'total_points'),
(4, 'Streak Master', 'Maintain a 7-day learning streak.', '🔥', 0, 'streak_7'),
(5, 'Knowledge Seeker', 'Complete at least 10 questions.', '📚', 0, 'questions_10');
