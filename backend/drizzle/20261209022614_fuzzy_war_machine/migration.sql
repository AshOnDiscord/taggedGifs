CREATE TABLE `sessions` (
	`user_id` text NOT NULL,
	`token_hash` text NOT NULL UNIQUE,
	CONSTRAINT `fk_sessions_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_gif_tags` (
	`user_id` text NOT NULL,
	`gif_id` integer NOT NULL,
	`tag_id` integer NOT NULL,
	CONSTRAINT `gif_tags_pk` PRIMARY KEY(`user_id`, `gif_id`, `tag_id`),
	CONSTRAINT `fk_gif_tags_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_gif_tags_user_id_gif_id_gifs_user_id_id_fk` FOREIGN KEY (`user_id`,`gif_id`) REFERENCES `gifs`(`user_id`,`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_gif_tags_user_id_tag_id_tags_user_id_id_fk` FOREIGN KEY (`user_id`,`tag_id`) REFERENCES `tags`(`user_id`,`id`) ON DELETE CASCADE
);
--> statement-breakpoint
INSERT INTO `__new_gif_tags`(`user_id`, `gif_id`, `tag_id`) SELECT `user_id`, `gif_id`, `tag_id` FROM `gif_tags`;--> statement-breakpoint
DROP TABLE `gif_tags`;--> statement-breakpoint
ALTER TABLE `__new_gif_tags` RENAME TO `gif_tags`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_gifs` (
	`id` integer PRIMARY KEY,
	`user_id` text NOT NULL,
	`url` text NOT NULL,
	`thumbnail` text NOT NULL,
	CONSTRAINT `fk_gifs_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
INSERT INTO `__new_gifs`(`id`, `user_id`, `url`, `thumbnail`) SELECT `id`, `user_id`, `url`, `thumbnail` FROM `gifs`;--> statement-breakpoint
DROP TABLE `gifs`;--> statement-breakpoint
ALTER TABLE `__new_gifs` RENAME TO `gifs`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_tags` (
	`id` integer PRIMARY KEY,
	`user_id` text NOT NULL,
	`name` text NOT NULL,
	CONSTRAINT `fk_tags_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
INSERT INTO `__new_tags`(`id`, `user_id`, `name`) SELECT `id`, `user_id`, `name` FROM `tags`;--> statement-breakpoint
DROP TABLE `tags`;--> statement-breakpoint
ALTER TABLE `__new_tags` RENAME TO `tags`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_users` (
	`id` text PRIMARY KEY,
	`username` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_users`(`id`, `username`) SELECT `id`, `username` FROM `users`;--> statement-breakpoint
DROP TABLE `users`;--> statement-breakpoint
ALTER TABLE `__new_users` RENAME TO `users`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `gif_tags_user_id_tag_id_idx` ON `gif_tags` (`user_id`,`tag_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `gifs_user_id_id_idx` ON `gifs` (`user_id`,`id`);--> statement-breakpoint
CREATE INDEX `gifs_user_id_idx` ON `gifs` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `tags_user_id_name_idx` ON `tags` (`user_id`,`name`);--> statement-breakpoint
CREATE UNIQUE INDEX `tags_user_id_id_idx` ON `tags` (`user_id`,`id`);--> statement-breakpoint
CREATE INDEX `sessions_user_id_idx` ON `sessions` (`user_id`);