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
) ENGINE=InnoDB AUTO_INCREMENT=5089578 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `charging_points`
--

LOCK TABLES `charging_points` WRITE;
/*!40000 ALTER TABLE `charging_points` DISABLE KEYS */;
INSERT INTO `charging_points` VALUES (703604,191528,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.741876','37.925489',0.5900,NULL),(2171019,310974,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.948389','37.732956',0.5900,NULL),(2171118,310974,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.948389','37.732956',0.5900,NULL),(2299474,339114,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'24.027582','37.869706',0.5900,NULL),(2366874,354500,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.943522','37.887802',0.5900,NULL),(2602743,413544,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.876094','37.883348',0.5900,NULL),(2602744,413544,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.876094','37.883348',0.5900,NULL),(2602745,413544,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.876094','37.883348',0.5900,NULL),(3089841,511831,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.82857308790036','37.84855310841263',0.5900,NULL),(3440146,586713,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.973483500000015','37.81037206232262',0.5900,NULL),(3440147,586713,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.973483500000015','37.81037206232262',0.5900,NULL),(3469261,593205,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.821030037118334','37.844460164517436',0.5900,NULL),(3469262,593205,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.821030037118334','37.844460164517436',0.5900,NULL),(3469263,593205,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.821030037118334','37.844460164517436',0.5900,NULL),(3508687,601404,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'24.056047755142657','37.71138688202372',0.5900,NULL),(3508688,601404,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'24.056047755142657','37.71138688202372',0.5900,NULL),(3596378,601404,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'24.056047755142657','37.71138688202372',0.5900,NULL),(3596379,601404,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'24.056047755142657','37.71138688202372',0.5900,NULL),(3745073,636074,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.98731871033643','37.82734242472009',0.5900,NULL),(3745074,636074,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.98731871033643','37.82734242472009',0.5900,NULL),(3767724,354500,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.943522','37.887802',0.5900,NULL),(3767725,354500,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.943522','37.887802',0.5900,NULL),(3855185,652979,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.7823177','37.8088911',0.5900,NULL),(3863447,364397,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'24.057828127647383','37.78648116807196',0.5900,NULL),(3964631,404842,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',22,'23.914357','37.787844',0.5900,NULL),(3964632,404842,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',22,'23.914357','37.787844',0.5900,NULL),(4429403,360407,'2026-01-12 14:42:13','2026-01-12 14:42:13','available',22,'23.870601','37.799465',0.5900,NULL),(4429436,360407,'2026-01-12 14:42:13','2026-01-12 14:42:13','available',22,'23.870601','37.799465',0.5900,NULL),(4561160,849445,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.983887545764446','37.9044428872634',0.5900,NULL),(4561161,849445,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.983887545764446','37.9044428872634',0.5900,NULL),(4600802,742772,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.925939589903162','37.88236718930817',0.5900,NULL),(4600803,742772,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.925939589903162','37.88236718930817',0.5900,NULL),(4618679,909918,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.94373197926534','37.937527904171695',0.5900,NULL),(4618680,909918,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.94373197926534','37.937527904171695',0.5900,NULL),(4618681,909918,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.94373197926534','37.937527904171695',0.5900,NULL),(4618682,909918,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.94373197926534','37.937527904171695',0.5900,NULL),(4618683,909918,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.94373197926534','37.937527904171695',0.5900,NULL),(4618684,909918,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.94373197926534','37.937527904171695',0.5900,NULL),(4618685,909918,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.94373197926534','37.937527904171695',0.5900,NULL),(4618686,909918,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.94373197926534','37.937527904171695',0.5900,NULL),(4618687,909918,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.94373197926534','37.937527904171695',0.5900,NULL),(4618688,909918,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.94373197926534','37.937527904171695',0.5900,NULL),(4674433,909918,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.94373197926534','37.937527904171695',0.5900,NULL),(4674434,909918,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.94373197926534','37.937527904171695',0.5900,NULL),(4674435,909918,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.94373197926534','37.937527904171695',0.5900,NULL),(4674436,909918,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.94373197926534','37.937527904171695',0.5900,NULL),(4674437,909918,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.94373197926534','37.937527904171695',0.5900,NULL),(4704813,984769,'2026-01-12 14:42:13','2026-01-12 14:42:13','available',0,'23.86992919657907','37.87398984775248',0.5900,NULL),(4865048,1149587,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.994946964085102','37.89157243726016',0.5900,NULL),(4865049,1149587,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.994946964085102','37.89157243726016',0.5900,NULL),(4865050,1149587,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.994946964085102','37.89157243726016',0.5900,NULL),(5081745,413544,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.876094','37.883348',0.5900,NULL),(5081746,413544,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.876094','37.883348',0.5900,NULL),(5089577,1343218,'2026-01-12 14:42:13','2026-01-12 14:42:13','offline',0,'23.955950997769833','37.82574446366732',0.5900,NULL);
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
  CONSTRAINT `charging_sessions_ibfk_81` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `charging_sessions_ibfk_82` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles` (`vehicle_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `charging_sessions_ibfk_83` FOREIGN KEY (`station_id`) REFERENCES `stations` (`station_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `charging_sessions_ibfk_84` FOREIGN KEY (`point_id`) REFERENCES `charging_points` (`point_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `charging_sessions_ibfk_85` FOREIGN KEY (`program_id`) REFERENCES `charging_programs` (`program_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `charging_sessions`
--

LOCK TABLES `charging_sessions` WRITE;
/*!40000 ALTER TABLE `charging_sessions` DISABLE KEYS */;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `point_status_changes`
--

LOCK TABLES `point_status_changes` WRITE;
/*!40000 ALTER TABLE `point_status_changes` DISABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=1343219 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stations`
--

LOCK TABLES `stations` WRITE;
/*!40000 ALTER TABLE `stations` DISABLE KEYS */;
INSERT INTO `stations` VALUES (191528,'Leof. Ionias 25, Alimos 174 56, Greece','bestPowerGR','0000000000',1,1,'2026-01-12 14:42:13','2026-01-12 14:42:13'),(310974,'Leoforos Karamanli, Anavissos, 19013, GRC','bestPowerGR','0000000000',1,1,'2026-01-12 14:42:13','2026-01-12 14:42:13'),(339114,'Leof. Avlakiou 100, Porto Rafti 190 03','bestPowerGR','0000000000',1,1,'2026-01-12 14:42:13','2026-01-12 14:42:13'),(354500,'Leof. Porto Rafti 60, Markopoulo Mesogeas 190 11, Greece','bestPowerGR','0000000000',1,1,'2026-01-12 14:42:13','2026-01-12 14:42:13'),(360407,'38ο χλμ Αθηνών - Σουνίου, Λαγονήσι, NA 00000','bestPowerGR','0000000000',1,1,'2026-01-12 14:42:13','2026-01-12 14:42:13'),(364397,'Leof Lavriou, Dipseliza 190 01, Greece','bestPowerGR','0000000000',1,1,'2026-01-12 14:42:13','2026-01-12 14:42:13'),(404842,'Kalívia Thorikoú, Attiki, 190 10, GRC','bestPowerGR','0000000000',1,1,'2026-01-12 14:42:13','2026-01-12 14:42:13'),(413544,'Παρ. Λεωφόρου Βάρης Κορωπίου 37, Koropi 194 00, Greece','bestPowerGR','0000000000',1,1,'2026-01-12 14:42:13','2026-01-12 14:42:13'),(511831,'Leof. Evelpidon 33, Kitsi 194 00, Greece','bestPowerGR','0000000000',1,1,'2026-01-12 14:42:13','2026-01-12 14:42:13'),(586713,'Athinwn-Souniou','bestPowerGR','0000000000',1,1,'2026-01-12 14:42:13','2026-01-12 14:42:13'),(593205,'Leoforo Eyelpidon Varis, Koropi 194 00','bestPowerGR','0000000000',1,1,'2026-01-12 14:42:13','2026-01-12 14:42:13'),(601404,'Lavrion port, Lavrio 195 00, Greece','bestPowerGR','0000000000',1,1,'2026-01-12 14:42:13','2026-01-12 14:42:13'),(636074,'Kouvaras, Saronikos 190 03','bestPowerGR','0000000000',1,1,'2026-01-12 14:42:13','2026-01-12 14:42:13'),(652979,'Λεωφόρος Ποσειδώνος 18','bestPowerGR','0000000000',1,1,'2026-01-12 14:42:13','2026-01-12 14:42:13'),(742772,'VWJG+W9 Markopoulo Mesogeas, Greece','bestPowerGR','0000000000',1,1,'2026-01-12 14:42:13','2026-01-12 14:42:13'),(849445,'Pithagora, Porto Rafti 190 03, Griechenland','bestPowerGR','0000000000',1,1,'2026-01-12 14:42:13','2026-01-12 14:42:13'),(909918,'WWQV+2F Spata Loutsa, Greece','bestPowerGR','0000000000',1,1,'2026-01-12 14:42:13','2026-01-12 14:42:13'),(984769,'Isiodou 7, Koropi 194 00, Greece','bestPowerGR','0000000000',1,1,'2026-01-12 14:42:13','2026-01-12 14:42:13'),(1149587,'Leof. Porto Rafti 17, Porto Rafti 190 03, Griechenland','bestPowerGR','0000000000',1,1,'2026-01-12 14:42:13','2026-01-12 14:42:13'),(1343218,'Leof. Souniou 7, Keratea 190 01, Greece','bestPowerGR','0000000000',1,1,'2026-01-12 14:42:13','2026-01-12 14:42:13');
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
  UNIQUE KEY `username_19` (`username`),
  UNIQUE KEY `username_20` (`username`),
  UNIQUE KEY `username_21` (`username`),
  UNIQUE KEY `username_22` (`username`),
  UNIQUE KEY `username_23` (`username`),
  UNIQUE KEY `username_24` (`username`),
  UNIQUE KEY `username_25` (`username`)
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

-- Dump completed on 2026-01-12 18:35:20
