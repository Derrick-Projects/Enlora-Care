<?php
// api/db/run_migrations.php
// Simple migration runner for SQL files in api/db/migrations
// Usage (from browser or CLI): visit http://localhost/.../api/db/run_migrations.php or run `php api/db/run_migrations.php`

declare(strict_types=1);

require_once __DIR__ . '/../db.php'; // provides $pdo

header('Content-Type: application/json');

try {
    // Ensure migrations table exists
    $pdo->exec(<<<'SQL'
CREATE TABLE IF NOT EXISTS `migrations` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `filename` VARCHAR(255) NOT NULL,
  `applied_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ux_migrations_filename` (`filename`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
SQL
    );

    $migrationsDir = __DIR__ . '/migrations';
    if (!is_dir($migrationsDir)) {
        echo json_encode(['status' => 'no-migrations-dir']);
        exit;
    }

    $files = array_values(array_filter(scandir($migrationsDir), function ($f) use ($migrationsDir) {
        return is_file($migrationsDir . DIRECTORY_SEPARATOR . $f) && preg_match('/^\d+.*\.sql$/', $f);
    }));

    sort($files, SORT_NATURAL);

    $applied = [];
    $stmt = $pdo->query('SELECT filename FROM migrations');
    foreach ($stmt->fetchAll(PDO::FETCH_COLUMN) as $row) {
        $applied[$row] = true;
    }

    $appliedNow = [];
    foreach ($files as $file) {
        if (isset($applied[$file])) {
            continue; // already applied
        }
        $sql = file_get_contents($migrationsDir . DIRECTORY_SEPARATOR . $file);
        if ($sql === false) {
            throw new RuntimeException('Failed to read migration: ' . $file);
        }
        // Execute SQL (may contain multiple statements)
        $pdo->beginTransaction();
        try {
            $pdo->exec($sql);
            $ins = $pdo->prepare('INSERT INTO migrations (filename) VALUES (:f)');
            $ins->execute([':f' => $file]);
            $pdo->commit();
            $appliedNow[] = $file;
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }
    }

    echo json_encode(['status' => 'ok', 'applied' => $appliedNow]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
