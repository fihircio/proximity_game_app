CREATE TABLE `gameScores` (
	`id` int AUTO_INCREMENT NOT NULL,
	`playerName` varchar(255) NOT NULL,
	`playerEmail` varchar(320) NOT NULL,
	`playerPhone` varchar(20) NOT NULL,
	`holdTime` int NOT NULL,
	`prizeStatus` enum('main','consolation','none') NOT NULL,
	`prizeDispensed` int NOT NULL DEFAULT 0,
	`syncStatus` enum('pending','synced','failed') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `gameScores_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `systemSettings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`mainPrizeThreshold` int NOT NULL DEFAULT 30000,
	`consolationPrizeThreshold` int NOT NULL DEFAULT 15000,
	`maxHoldTime` int NOT NULL DEFAULT 300000,
	`gameEnabled` int NOT NULL DEFAULT 1,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `systemSettings_id` PRIMARY KEY(`id`)
);
