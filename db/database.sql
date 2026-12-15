CREATE DATABASE IF NOT EXISTS chatroom_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE chatroom_db;

CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS tags (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    category_id INT NULL,
    author VARCHAR(50) NOT NULL DEFAULT 'admin',
    status VARCHAR(20) NOT NULL DEFAULT 'publish',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_posts_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS post_tags (
    post_id INT NOT NULL,
    tag_id INT NOT NULL,
    PRIMARY KEY (post_id, tag_id),
    CONSTRAINT fk_pt_post FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    CONSTRAINT fk_pt_tag FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    post_id INT NOT NULL,
    user_name VARCHAR(80) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_comments_post FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS widgets (
    widget_key VARCHAR(50) PRIMARY KEY,
    label VARCHAR(120) NOT NULL,
    is_enabled BOOLEAN NOT NULL DEFAULT 1
);

INSERT IGNORE INTO categories (id, name) VALUES
(1, 'Bendri pokalbiai'),
(2, 'Programavimas'),
(3, 'Duomenų bazės');

INSERT IGNORE INTO tags (id, name) VALUES
(1, '#chat'),
(2, '#javascript'),
(3, '#mysql');

INSERT IGNORE INTO posts (id, title, content, category_id, author, status) VALUES
(1, 'Pagrindinis pokalbių kambarys', 'Sveiki atvykę į bendrą diskusijų kambarį.', 1, 'admin', 'publish'),
(2, 'JavaScript ir automatizuotas testavimas', 'Aptariame Jest vienetų testus, ribines reikšmes (Edge Cases) ir GitHub Actions CI/CD automatizavimą.', 2, 'admin', 'publish'),
(3, 'MySQL reliacinės duomenų bazės ir migracija', 'Diskutuojame apie lentelių ryšius (1:N, N:M), pirminius bei išorinius raktus ir INSERT/SELECT užklausas.', 3, 'admin', 'publish');

INSERT IGNORE INTO widgets (widget_key, label, is_enabled) VALUES
('search', 'Search', 1),
('categories', 'Categories', 1),
('tags', 'Tags', 1),
('comments', 'Comments', 1),
('links', 'Links', 1);
