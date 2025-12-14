-- Creates storage for typed and voice private notes per user
CREATE TABLE IF NOT EXISTS `private_notes` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `note_type` ENUM('text','voice') NOT NULL DEFAULT 'text',
  `content` TEXT DEFAULT NULL,
  `audio_path` VARCHAR(512) DEFAULT NULL,
  `transcript` TEXT DEFAULT NULL,
  `is_archived` TINYINT(1) DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_private_notes_user` (`user_id`),
  KEY `idx_private_notes_created` (`created_at`),
  CONSTRAINT `fk_private_notes_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
