CREATE TABLE `gif_tags` (
	`user_id` integer NOT NULL,
	`gif_id` integer NOT NULL,
	`tag_id` integer NOT NULL,
	CONSTRAINT `gif_tags_pk` PRIMARY KEY(`user_id`, `gif_id`, `tag_id`),
	CONSTRAINT `fk_gif_tags_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_gif_tags_user_id_gif_id_gifs_user_id_id_fk` FOREIGN KEY (`user_id`,`gif_id`) REFERENCES `gifs`(`user_id`,`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_gif_tags_user_id_tag_id_tags_user_id_id_fk` FOREIGN KEY (`user_id`,`tag_id`) REFERENCES `tags`(`user_id`,`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `gifs` (
	`id` integer PRIMARY KEY,
	`user_id` integer NOT NULL,
	`url` text NOT NULL,
	`thumbnail` text NOT NULL,
	CONSTRAINT `fk_gifs_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `tags` (
	`id` integer PRIMARY KEY,
	`user_id` integer NOT NULL,
	`name` text NOT NULL,
	CONSTRAINT `fk_tags_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY,
	`username` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `gif_tags_user_id_tag_id_idx` ON `gif_tags` (`user_id`,`tag_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `gifs_user_id_id_idx` ON `gifs` (`user_id`,`id`);--> statement-breakpoint
CREATE UNIQUE INDEX `tags_user_id_name_idx` ON `tags` (`user_id`,`name`);--> statement-breakpoint
CREATE UNIQUE INDEX `tags_user_id_id_idx` ON `tags` (`user_id`,`id`);