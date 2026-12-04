USE looma;

CREATE TABLE users(
user_id INT AUTO_INCREMENT PRIMARY KEY,
username VARCHAR(50) NOT NULL,
email VARCHAR(100) NOT NULL UNIQUE,
password_hash VARCHAR(255) NOT NULL,
role VARCHAR(20) NOT NULL
);

CREATE TABLE wardrobe_items(
item_id INT AUTO_INCREMENT PRIMARY KEY,
user_id INT,
item_name VARCHAR(255),
category VARCHAR(255),
brand VARCHAR(255),
product_number VARCHAR(255),
image_url VARCHAR(255)
);

CREATE TABLE remember_tokens (
token_id INT NOT NULL AUTO_INCREMENT,
created_at DATETIME(6),
device_name VARCHAR(100),
last_used_at DATETIME(6),
token_hash VARCHAR(64) NOT NULL,
user_id INT NOT NULL,
PRIMARY KEY (token_id),
UNIQUE (token_hash),
FOREIGN KEY (user_id)
REFERENCES users(user_id)
) ENGINE=InnoDB;

CREATE TABLE outfits (
outfit_id INT AUTO_INCREMENT PRIMARY KEY,
user_id INT NOT NULL,
outfit_name VARCHAR(100) NOT NULL,
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (user_id)
REFERENCES users(user_id)
ON DELETE CASCADE
);

USE looma;

DROP TABLE IF EXISTS outfit_items;

CREATE TABLE outfit_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    outfit_id INT NOT NULL,
    item_id INT NOT NULL,
    position_x DOUBLE DEFAULT 0,
    position_y DOUBLE DEFAULT 0,
    width DOUBLE DEFAULT 150,
    height DOUBLE DEFAULT 150,
    z_index INT DEFAULT 1,
    UNIQUE KEY unique_outfit_item (outfit_id, item_id),
    FOREIGN KEY (outfit_id)
        REFERENCES outfits(outfit_id)
        ON DELETE CASCADE,
    FOREIGN KEY (item_id)
        REFERENCES wardrobe_items(item_id)
        ON DELETE CASCADE
) ENGINE=InnoDB;