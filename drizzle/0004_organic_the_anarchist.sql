PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_notifications` (
	`id` text PRIMARY KEY NOT NULL,
	`appointment_id` text NOT NULL,
	`kind` text NOT NULL,
	`barber_id` text DEFAULT '' NOT NULL,
	`to_phone` text DEFAULT '' NOT NULL,
	`status` text NOT NULL,
	`error` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_notifications`("id", "appointment_id", "kind", "barber_id", "to_phone", "status", "error", "created_at") SELECT "id", "appointment_id", "kind", "barber_id", "to_phone", "status", "error", "created_at" FROM `notifications`;--> statement-breakpoint
DROP TABLE `notifications`;--> statement-breakpoint
ALTER TABLE `__new_notifications` RENAME TO `notifications`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `notifications_appointment_idx` ON `notifications` (`appointment_id`);--> statement-breakpoint
-- Preenche o barbeiro dos registros antigos (era só telefone antes). O
-- vínculo continua existindo através do agendamento.
UPDATE `notifications`
SET `barber_id` = COALESCE((SELECT `barber_id` FROM `appointments` WHERE `appointments`.`id` = `notifications`.`appointment_id`), '')
WHERE `barber_id` = '';--> statement-breakpoint
ALTER TABLE `barbers` ADD `push_subscription` text DEFAULT '' NOT NULL;