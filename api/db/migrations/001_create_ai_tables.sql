-- Migration: 001_create_ai_tables.sql
-- Adds ai_requests and ai_feedback tables for logging AI usage and feedback

CREATE TABLE IF NOT EXISTS `ai_requests` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED DEFAULT NULL,
  `endpoint` VARCHAR(100) NOT NULL,
  `prompt` MEDIUMTEXT DEFAULT NULL,
  `response` MEDIUMTEXT DEFAULT NULL,
  `provider` VARCHAR(100) DEFAULT NULL,
  `provider_model` VARCHAR(255) DEFAULT NULL,
  `success` TINYINT(1) DEFAULT 0,
  `error` TEXT DEFAULT NULL,
  `meta` JSON DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ai_requests_user` (`user_id`),
  CONSTRAINT `fk_ai_requests_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ai_feedback` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ai_request_id` BIGINT UNSIGNED NOT NULL,
  `user_id` INT UNSIGNED DEFAULT NULL,
  `rating` TINYINT DEFAULT NULL,
  `comment` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ai_feedback_request` (`ai_request_id`),
  CONSTRAINT `fk_ai_feedback_request` FOREIGN KEY (`ai_request_id`) REFERENCES `ai_requests`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ai_feedback_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
