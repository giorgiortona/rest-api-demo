-- MySQL dump 10.13  Distrib 9.5.0, for macos15 (arm64)
--
-- Host: localhost    Database: softeng2025
-- ------------------------------------------------------
-- Server version	9.5.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `softeng2025`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `softeng2025` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `softeng2025`;

--
-- Table structure for table `charging_points`
--

DROP TABLE IF EXISTS `charging_points`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `charging_points` (
  `point_id` int NOT NULL AUTO_INCREMENT,
  `station_id` int NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `status` enum('available','charging','reserved','malfunction','offline') NOT NULL DEFAULT 'offline',
  `cap` int NOT NULL DEFAULT '0',
  `lon` varchar(32) NOT NULL DEFAULT '0',
  `lat` varchar(32) NOT NULL DEFAULT '0',
  `kwhprice` decimal(10,4) NOT NULL DEFAULT '0.0000',
  `reservation_end_time` datetime DEFAULT NULL,
  PRIMARY KEY (`point_id`),
  KEY `station_id` (`station_id`),
  CONSTRAINT `charging_points_ibfk_1` FOREIGN KEY (`station_id`) REFERENCES `stations` (`station_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `charging_points`
--

LOCK TABLES `charging_points` WRITE;
/*!40000 ALTER TABLE `charging_points` DISABLE KEYS */;
INSERT INTO `charging_points` VALUES (1,1,'2026-01-03 17:11:42','2026-01-10 21:13:32','available',22,'23.848944','37.99311',0.5900,NULL);
/*!40000 ALTER TABLE `charging_points` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `charging_programs`
--

DROP TABLE IF EXISTS `charging_programs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `charging_programs` (
  `program_id` int NOT NULL AUTO_INCREMENT,
  `station_id` int NOT NULL,
  `program_name` varchar(128) NOT NULL,
  `price_per_kwh` decimal(10,4) NOT NULL,
  `bonus_points_per_kwh` decimal(10,4) NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`program_id`),
  KEY `station_id` (`station_id`),
  CONSTRAINT `charging_programs_ibfk_1` FOREIGN KEY (`station_id`) REFERENCES `stations` (`station_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `charging_programs`
--

LOCK TABLES `charging_programs` WRITE;
/*!40000 ALTER TABLE `charging_programs` DISABLE KEYS */;
INSERT INTO `charging_programs` VALUES (1,1,'Default Program',0.5000,0.0000,'2026-01-10 23:04:13','2026-01-10 23:04:13');
/*!40000 ALTER TABLE `charging_programs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `charging_sessions`
--

DROP TABLE IF EXISTS `charging_sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `charging_sessions` (
  `session_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `vehicle_id` int NOT NULL,
  `station_id` int NOT NULL,
  `point_id` int NOT NULL,
  `program_id` int NOT NULL,
  `protocol` varchar(64) NOT NULL,
  `payment_method` enum('CASH','CREDIT_CARD') NOT NULL,
  `points_to_use` int NOT NULL DEFAULT '0',
  `bonus_points_earned` decimal(10,3) NOT NULL DEFAULT '0.000',
  `energy_kwh` decimal(10,3) NOT NULL DEFAULT '0.000',
  `total_cost` decimal(12,4) NOT NULL DEFAULT '0.0000',
  `started_on` datetime NOT NULL,
  `finished_on` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `start_soc` int NOT NULL DEFAULT '0',
  `end_soc` int NOT NULL DEFAULT '0',
  `kwh_price` decimal(10,4) NOT NULL DEFAULT '0.0000',
  PRIMARY KEY (`session_id`),
  KEY `user_id` (`user_id`),
  KEY `vehicle_id` (`vehicle_id`),
  KEY `station_id` (`station_id`),
  KEY `point_id` (`point_id`),
  KEY `program_id` (`program_id`),
  CONSTRAINT `charging_sessions_ibfk_51` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `charging_sessions_ibfk_52` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles` (`vehicle_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `charging_sessions_ibfk_53` FOREIGN KEY (`station_id`) REFERENCES `stations` (`station_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `charging_sessions_ibfk_54` FOREIGN KEY (`point_id`) REFERENCES `charging_points` (`point_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `charging_sessions_ibfk_55` FOREIGN KEY (`program_id`) REFERENCES `charging_programs` (`program_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `charging_sessions`
--

LOCK TABLES `charging_sessions` WRITE;
/*!40000 ALTER TABLE `charging_sessions` DISABLE KEYS */;
INSERT INTO `charging_sessions` VALUES (2,1,1,1,1,1,'ASSIGNMENT','CASH',0,0.000,10.500,5.2500,'2025-11-10 17:00:00','2025-11-10 20:00:00','2026-01-10 21:05:15','2026-01-10 21:05:15',20,40,0.5000);
/*!40000 ALTER TABLE `charging_sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `point_status_changes`
--

DROP TABLE IF EXISTS `point_status_changes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `point_status_changes` (
  `change_id` int NOT NULL AUTO_INCREMENT,
  `point_id` int NOT NULL,
  `timeref` datetime NOT NULL,
  `old_state` enum('available','charging','reserved','malfunction','offline') NOT NULL,
  `new_state` enum('available','charging','reserved','malfunction','offline') NOT NULL,
  PRIMARY KEY (`change_id`),
  KEY `point_id` (`point_id`),
  CONSTRAINT `point_status_changes_ibfk_1` FOREIGN KEY (`point_id`) REFERENCES `charging_points` (`point_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `point_status_changes`
--

LOCK TABLES `point_status_changes` WRITE;
/*!40000 ALTER TABLE `point_status_changes` DISABLE KEYS */;
INSERT INTO `point_status_changes` VALUES (1,1,'2026-01-04 16:59:34','malfunction','charging'),(2,1,'2026-01-04 16:59:35','charging','available'),(3,1,'2026-01-04 16:59:35','available','reserved'),(4,1,'2026-01-10 21:13:32','reserved','available');
/*!40000 ALTER TABLE `point_status_changes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stations`
--

DROP TABLE IF EXISTS `stations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stations` (
  `station_id` int NOT NULL AUTO_INCREMENT,
  `location` varchar(255) NOT NULL,
  `company_name` varchar(255) NOT NULL,
  `phone_number` varchar(32) NOT NULL,
  `station_moderator_id` int NOT NULL,
  `provider_id` int NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`station_id`),
  KEY `station_moderator_id` (`station_moderator_id`),
  CONSTRAINT `stations_ibfk_1` FOREIGN KEY (`station_moderator_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stations`
--

LOCK TABLES `stations` WRITE;
/*!40000 ALTER TABLE `stations` DISABLE KEYS */;
INSERT INTO `stations` VALUES (1,'Athens','Demo Company','+3000000000',1,1,'2026-01-03 17:11:33','2026-01-03 17:11:33');
/*!40000 ALTER TABLE `stations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(64) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `full_name` varchar(128) DEFAULT NULL,
  `email` varchar(128) DEFAULT NULL,
  `role` enum('OWNER','STATION_ADMIN','ADMIN') NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `username_2` (`username`),
  UNIQUE KEY `username_3` (`username`),
  UNIQUE KEY `username_4` (`username`),
  UNIQUE KEY `username_5` (`username`),
  UNIQUE KEY `username_6` (`username`),
  UNIQUE KEY `username_7` (`username`),
  UNIQUE KEY `username_8` (`username`),
  UNIQUE KEY `username_9` (`username`),
  UNIQUE KEY `username_10` (`username`),
  UNIQUE KEY `username_11` (`username`),
  UNIQUE KEY `username_12` (`username`),
  UNIQUE KEY `username_13` (`username`),
  UNIQUE KEY `username_14` (`username`),
  UNIQUE KEY `username_15` (`username`),
  UNIQUE KEY `username_16` (`username`),
  UNIQUE KEY `username_17` (`username`),
  UNIQUE KEY `username_18` (`username`),
  UNIQUE KEY `username_19` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'demo_owner','not-a-real-hash','Demo Owner','demo@example.com','OWNER','2026-01-03 10:45:15','2026-01-03 10:45:15');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vehicles`
--

DROP TABLE IF EXISTS `vehicles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vehicles` (
  `vehicle_id` int NOT NULL AUTO_INCREMENT,
  `owner_id` int NOT NULL,
  `brand` varchar(64) NOT NULL,
  `type` varchar(64) NOT NULL,
  `model` varchar(64) NOT NULL,
  `release_year` int NOT NULL,
  `usable_battery_size` decimal(10,3) NOT NULL,
  `average_consumption` decimal(10,3) NOT NULL,
  `current_battery_charge` decimal(10,3) NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`vehicle_id`),
  KEY `owner_id` (`owner_id`),
  CONSTRAINT `vehicles_ibfk_1` FOREIGN KEY (`owner_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vehicles`
--

LOCK TABLES `vehicles` WRITE;
/*!40000 ALTER TABLE `vehicles` DISABLE KEYS */;
INSERT INTO `vehicles` VALUES (1,1,'Tesla','EV','Model 3',2022,60.000,14.500,20.000,'2026-01-03 11:35:10','2026-01-03 11:35:10');
/*!40000 ALTER TABLE `vehicles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'softeng2025'
--

--
-- Dumping routines for database 'softeng2025'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-01-12 15:57:40
