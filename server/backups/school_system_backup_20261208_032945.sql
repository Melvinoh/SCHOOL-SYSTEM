/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19-11.4.14-MariaDB, for Linux (aarch64)
--
-- Host: localhost    Database: school_system
-- ------------------------------------------------------
-- Server version	11.4.14-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*M!100616 SET @OLD_NOTE_VERBOSITY=@@NOTE_VERBOSITY, NOTE_VERBOSITY=0 */;

--
-- Table structure for table `attendance`
--

DROP TABLE IF EXISTS `attendance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendance` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `student_id` bigint(20) unsigned NOT NULL,
  `class_id` bigint(20) unsigned DEFAULT NULL,
  `attendance_date` date NOT NULL,
  `status` enum('present','absent','late','excused') NOT NULL,
  `remarks` varchar(500) DEFAULT NULL,
  `marked_by` bigint(20) unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_student_attendance` (`student_id`,`attendance_date`),
  KEY `class_id` (`class_id`),
  KEY `marked_by` (`marked_by`),
  CONSTRAINT `attendance_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE,
  CONSTRAINT `attendance_ibfk_2` FOREIGN KEY (`class_id`) REFERENCES `school_classes` (`id`) ON DELETE SET NULL,
  CONSTRAINT `attendance_ibfk_3` FOREIGN KEY (`marked_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=151 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendance`
--

LOCK TABLES `attendance` WRITE;
/*!40000 ALTER TABLE `attendance` DISABLE KEYS */;
INSERT INTO `attendance` VALUES
(1,1,1,'2026-11-30','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(2,1,1,'2026-12-01','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(3,1,1,'2026-12-02','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(4,1,1,'2026-12-03','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(5,1,1,'2026-12-04','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(6,2,2,'2026-11-30','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(7,2,2,'2026-12-01','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(8,2,2,'2026-12-02','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(9,2,2,'2026-12-03','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(10,2,2,'2026-12-04','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(11,3,3,'2026-11-30','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(12,3,3,'2026-12-01','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(13,3,3,'2026-12-02','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(14,3,3,'2026-12-03','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(15,3,3,'2026-12-04','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(16,4,4,'2026-11-30','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(17,4,4,'2026-12-01','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(18,4,4,'2026-12-02','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(19,4,4,'2026-12-03','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(20,4,4,'2026-12-04','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(21,5,5,'2026-11-30','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(22,5,5,'2026-12-01','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(23,5,5,'2026-12-02','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(24,5,5,'2026-12-03','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(25,5,5,'2026-12-04','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(26,6,6,'2026-11-30','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(27,6,6,'2026-12-01','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(28,6,6,'2026-12-02','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(29,6,6,'2026-12-03','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(30,6,6,'2026-12-04','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(31,7,7,'2026-11-30','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(32,7,7,'2026-12-01','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(33,7,7,'2026-12-02','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(34,7,7,'2026-12-03','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(35,7,7,'2026-12-04','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(36,8,8,'2026-11-30','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(37,8,8,'2026-12-01','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(38,8,8,'2026-12-02','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(39,8,8,'2026-12-03','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(40,8,8,'2026-12-04','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(41,9,1,'2026-11-30','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(42,9,1,'2026-12-01','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(43,9,1,'2026-12-02','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(44,9,1,'2026-12-03','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(45,9,1,'2026-12-04','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(46,10,2,'2026-11-30','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(47,10,2,'2026-12-01','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(48,10,2,'2026-12-02','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(49,10,2,'2026-12-03','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(50,10,2,'2026-12-04','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(51,11,3,'2026-11-30','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(52,11,3,'2026-12-01','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(53,11,3,'2026-12-02','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(54,11,3,'2026-12-03','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(55,11,3,'2026-12-04','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(56,12,4,'2026-11-30','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(57,12,4,'2026-12-01','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(58,12,4,'2026-12-02','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(59,12,4,'2026-12-03','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(60,12,4,'2026-12-04','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(61,13,5,'2026-11-30','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(62,13,5,'2026-12-01','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(63,13,5,'2026-12-02','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(64,13,5,'2026-12-03','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(65,13,5,'2026-12-04','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(66,14,6,'2026-11-30','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(67,14,6,'2026-12-01','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(68,14,6,'2026-12-02','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(69,14,6,'2026-12-03','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(70,14,6,'2026-12-04','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(71,15,7,'2026-11-30','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(72,15,7,'2026-12-01','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(73,15,7,'2026-12-02','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(74,15,7,'2026-12-03','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(75,15,7,'2026-12-04','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(76,16,8,'2026-11-30','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(77,16,8,'2026-12-01','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(78,16,8,'2026-12-02','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(79,16,8,'2026-12-03','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(80,16,8,'2026-12-04','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(81,17,1,'2026-11-30','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(82,17,1,'2026-12-01','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(83,17,1,'2026-12-02','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(84,17,1,'2026-12-03','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(85,17,1,'2026-12-04','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(86,18,2,'2026-11-30','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(87,18,2,'2026-12-01','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(88,18,2,'2026-12-02','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(89,18,2,'2026-12-03','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(90,18,2,'2026-12-04','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(91,19,3,'2026-11-30','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(92,19,3,'2026-12-01','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(93,19,3,'2026-12-02','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(94,19,3,'2026-12-03','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(95,19,3,'2026-12-04','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(96,20,4,'2026-11-30','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(97,20,4,'2026-12-01','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(98,20,4,'2026-12-02','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(99,20,4,'2026-12-03','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(100,20,4,'2026-12-04','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(101,21,5,'2026-11-30','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(102,21,5,'2026-12-01','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(103,21,5,'2026-12-02','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(104,21,5,'2026-12-03','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(105,21,5,'2026-12-04','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(106,22,6,'2026-11-30','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(107,22,6,'2026-12-01','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(108,22,6,'2026-12-02','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(109,22,6,'2026-12-03','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(110,22,6,'2026-12-04','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(111,23,7,'2026-11-30','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(112,23,7,'2026-12-01','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(113,23,7,'2026-12-02','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(114,23,7,'2026-12-03','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(115,23,7,'2026-12-04','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(116,24,8,'2026-11-30','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(117,24,8,'2026-12-01','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(118,24,8,'2026-12-02','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(119,24,8,'2026-12-03','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(120,24,8,'2026-12-04','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(121,25,1,'2026-11-30','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(122,25,1,'2026-12-01','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(123,25,1,'2026-12-02','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(124,25,1,'2026-12-03','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(125,25,1,'2026-12-04','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(126,26,2,'2026-11-30','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(127,26,2,'2026-12-01','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(128,26,2,'2026-12-02','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(129,26,2,'2026-12-03','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(130,26,2,'2026-12-04','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(131,27,3,'2026-11-30','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(132,27,3,'2026-12-01','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(133,27,3,'2026-12-02','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(134,27,3,'2026-12-03','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(135,27,3,'2026-12-04','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(136,28,4,'2026-11-30','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(137,28,4,'2026-12-01','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(138,28,4,'2026-12-02','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(139,28,4,'2026-12-03','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(140,28,4,'2026-12-04','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(141,29,5,'2026-11-30','late','Demo attendance record',4,'2026-12-07 17:08:09'),
(142,29,5,'2026-12-01','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(143,29,5,'2026-12-02','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(144,29,5,'2026-12-03','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(145,29,5,'2026-12-04','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(146,30,6,'2026-11-30','absent','Demo attendance record',4,'2026-12-07 17:08:09'),
(147,30,6,'2026-12-01','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(148,30,6,'2026-12-02','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(149,30,6,'2026-12-03','present','Demo attendance record',4,'2026-12-07 17:08:09'),
(150,30,6,'2026-12-04','late','Demo attendance record',4,'2026-12-07 17:08:09');
/*!40000 ALTER TABLE `attendance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `actor_user_id` bigint(20) unsigned DEFAULT NULL,
  `action_key` varchar(100) NOT NULL,
  `target_user_id` bigint(20) unsigned DEFAULT NULL,
  `details` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`details`)),
  `ip_address` varchar(45) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_audit_target` (`target_user_id`),
  KEY `idx_audit_actor` (`actor_user_id`),
  KEY `idx_audit_action` (`action_key`),
  KEY `idx_audit_created` (`created_at`),
  CONSTRAINT `fk_audit_actor` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_audit_target` FOREIGN KEY (`target_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES
(1,NULL,'initial_admin_created',NULL,'{\"email\":\"moses@gmail.com\",\"permissionsGranted\":15}','127.0.0.1','2026-12-07 14:52:39'),
(2,NULL,'admin_password_reset_local',NULL,'{\"method\":\"local_console\"}',NULL,'2026-12-07 15:35:08'),
(3,4,'initial_admin_created',4,'{\"email\":\"baraka@gmail.com\",\"permissionsGranted\":15}','127.0.0.1','2026-12-07 15:40:13'),
(4,4,'user_login',4,'{\"role\":\"admin\"}','127.0.0.1','2026-12-07 15:51:06'),
(5,4,'user_login',4,'{\"role\":\"admin\"}','127.0.0.1','2026-12-07 15:55:46'),
(6,4,'user_login',4,'{\"role\":\"admin\"}','127.0.0.1','2026-12-07 16:00:15'),
(7,4,'user_login',4,'{\"role\":\"admin\"}','127.0.0.1','2026-12-07 16:09:02'),
(8,4,'user_login',4,'{\"role\":\"admin\"}','127.0.0.1','2026-12-07 16:11:56'),
(9,4,'user_login',4,'{\"role\":\"admin\"}','127.0.0.1','2026-12-07 16:23:09'),
(10,4,'user_login',4,'{\"role\":\"admin\"}','127.0.0.1','2026-12-07 16:37:17'),
(11,4,'user_login',4,'{\"role\":\"admin\"}','127.0.0.1','2026-12-07 16:43:24'),
(12,4,'user_login',4,'{\"role\":\"admin\"}','127.0.0.1','2026-12-07 18:09:32'),
(13,4,'user_login',4,'{\"role\":\"admin\"}','127.0.0.1','2026-12-07 18:11:41'),
(14,4,'students_deleted',NULL,'{\"table\":\"students\",\"recordId\":\"1\"}','127.0.0.1','2026-12-07 18:20:50'),
(15,4,'students_deleted',NULL,'{\"table\":\"students\",\"recordId\":\"1\"}','127.0.0.1','2026-12-07 18:20:55'),
(16,4,'students_deleted',NULL,'{\"table\":\"students\",\"recordId\":\"30\"}','127.0.0.1','2026-12-07 18:21:04'),
(17,4,'students_created',NULL,'{\"table\":\"students\",\"recordId\":31}','127.0.0.1','2026-12-07 18:22:48'),
(18,4,'students_deleted',NULL,'{\"table\":\"students\",\"recordId\":\"31\"}','127.0.0.1','2026-12-07 18:22:56'),
(19,4,'students_deleted',NULL,'{\"table\":\"students\",\"recordId\":\"30\"}','127.0.0.1','2026-12-07 18:43:26'),
(20,4,'students_deleted',NULL,'{\"table\":\"students\",\"recordId\":\"29\"}','127.0.0.1','2026-12-07 18:43:28'),
(21,4,'students_deleted',NULL,'{\"table\":\"students\",\"recordId\":\"25\"}','127.0.0.1','2026-12-07 18:43:34'),
(22,4,'students_updated',NULL,'{\"table\":\"students\",\"recordId\":\"24\"}','127.0.0.1','2026-12-07 18:43:57');
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `communications`
--

DROP TABLE IF EXISTS `communications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `communications` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(200) NOT NULL,
  `message` text NOT NULL,
  `audience` enum('all','students','parents','teachers','staff') NOT NULL DEFAULT 'all',
  `status` enum('draft','published','archived') NOT NULL DEFAULT 'draft',
  `created_by` bigint(20) unsigned DEFAULT NULL,
  `published_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `created_by` (`created_by`),
  CONSTRAINT `communications_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `communications`
--

LOCK TABLES `communications` WRITE;
/*!40000 ALTER TABLE `communications` DISABLE KEYS */;
/*!40000 ALTER TABLE `communications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `exam_results`
--

DROP TABLE IF EXISTS `exam_results`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `exam_results` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `examination_id` bigint(20) unsigned NOT NULL,
  `student_id` bigint(20) unsigned NOT NULL,
  `subject_id` bigint(20) unsigned NOT NULL,
  `score` decimal(8,2) NOT NULL,
  `maximum_score` decimal(8,2) NOT NULL,
  `grade` varchar(10) DEFAULT NULL,
  `remarks` varchar(500) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_exam_result` (`examination_id`,`student_id`,`subject_id`),
  KEY `student_id` (`student_id`),
  KEY `subject_id` (`subject_id`),
  CONSTRAINT `exam_results_ibfk_1` FOREIGN KEY (`examination_id`) REFERENCES `examinations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `exam_results_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE,
  CONSTRAINT `exam_results_ibfk_3` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=361 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `exam_results`
--

LOCK TABLES `exam_results` WRITE;
/*!40000 ALTER TABLE `exam_results` DISABLE KEYS */;
INSERT INTO `exam_results` VALUES
(1,1,1,1,45.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(2,1,1,2,50.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(3,1,1,3,55.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(4,1,1,4,60.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(5,1,1,5,65.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(6,1,1,6,70.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(7,1,2,1,52.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(8,1,2,2,57.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(9,1,2,3,62.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(10,1,2,4,67.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(11,1,2,5,72.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(12,1,2,6,77.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(13,1,3,1,59.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(14,1,3,2,64.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(15,1,3,3,69.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(16,1,3,4,74.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(17,1,3,5,79.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(18,1,3,6,84.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(19,1,4,1,66.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(20,1,4,2,71.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(21,1,4,3,76.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(22,1,4,4,81.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(23,1,4,5,86.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(24,1,4,6,91.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(25,1,5,1,73.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(26,1,5,2,78.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(27,1,5,3,83.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(28,1,5,4,88.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(29,1,5,5,93.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(30,1,5,6,47.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(31,1,6,1,80.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(32,1,6,2,85.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(33,1,6,3,90.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(34,1,6,4,95.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(35,1,6,5,49.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(36,1,6,6,54.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(37,1,7,1,87.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(38,1,7,2,92.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(39,1,7,3,46.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(40,1,7,4,51.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(41,1,7,5,56.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(42,1,7,6,61.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(43,1,8,1,94.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(44,1,8,2,48.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(45,1,8,3,53.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(46,1,8,4,58.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(47,1,8,5,63.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(48,1,8,6,68.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(49,1,9,1,50.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(50,1,9,2,55.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(51,1,9,3,60.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(52,1,9,4,65.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(53,1,9,5,70.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(54,1,9,6,75.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(55,1,10,1,57.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(56,1,10,2,62.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(57,1,10,3,67.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(58,1,10,4,72.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(59,1,10,5,77.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(60,1,10,6,82.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(61,1,11,1,64.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(62,1,11,2,69.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(63,1,11,3,74.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(64,1,11,4,79.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(65,1,11,5,84.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(66,1,11,6,89.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(67,1,12,1,71.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(68,1,12,2,76.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(69,1,12,3,81.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(70,1,12,4,86.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(71,1,12,5,91.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(72,1,12,6,45.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(73,1,13,1,78.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(74,1,13,2,83.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(75,1,13,3,88.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(76,1,13,4,93.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(77,1,13,5,47.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(78,1,13,6,52.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(79,1,14,1,85.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(80,1,14,2,90.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(81,1,14,3,95.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(82,1,14,4,49.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(83,1,14,5,54.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(84,1,14,6,59.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(85,1,15,1,92.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(86,1,15,2,46.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(87,1,15,3,51.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(88,1,15,4,56.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(89,1,15,5,61.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(90,1,15,6,66.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(91,1,16,1,48.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(92,1,16,2,53.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(93,1,16,3,58.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(94,1,16,4,63.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(95,1,16,5,68.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(96,1,16,6,73.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(97,1,17,1,55.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(98,1,17,2,60.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(99,1,17,3,65.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(100,1,17,4,70.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(101,1,17,5,75.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(102,1,17,6,80.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(103,1,18,1,62.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(104,1,18,2,67.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(105,1,18,3,72.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(106,1,18,4,77.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(107,1,18,5,82.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(108,1,18,6,87.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(109,1,19,1,69.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(110,1,19,2,74.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(111,1,19,3,79.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(112,1,19,4,84.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(113,1,19,5,89.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(114,1,19,6,94.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(115,1,20,1,76.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(116,1,20,2,81.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(117,1,20,3,86.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(118,1,20,4,91.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(119,1,20,5,45.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(120,1,20,6,50.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(121,1,21,1,83.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(122,1,21,2,88.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(123,1,21,3,93.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(124,1,21,4,47.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(125,1,21,5,52.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(126,1,21,6,57.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(127,1,22,1,90.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(128,1,22,2,95.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(129,1,22,3,49.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(130,1,22,4,54.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(131,1,22,5,59.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(132,1,22,6,64.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(133,1,23,1,46.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(134,1,23,2,51.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(135,1,23,3,56.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(136,1,23,4,61.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(137,1,23,5,66.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(138,1,23,6,71.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(139,1,24,1,53.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(140,1,24,2,58.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(141,1,24,3,63.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(142,1,24,4,68.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(143,1,24,5,73.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(144,1,24,6,78.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(145,1,25,1,60.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(146,1,25,2,65.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(147,1,25,3,70.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(148,1,25,4,75.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(149,1,25,5,80.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(150,1,25,6,85.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(151,1,26,1,67.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(152,1,26,2,72.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(153,1,26,3,77.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(154,1,26,4,82.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(155,1,26,5,87.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(156,1,26,6,92.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(157,1,27,1,74.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(158,1,27,2,79.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(159,1,27,3,84.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(160,1,27,4,89.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(161,1,27,5,94.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(162,1,27,6,48.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(163,1,28,1,81.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(164,1,28,2,86.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(165,1,28,3,91.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(166,1,28,4,45.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(167,1,28,5,50.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(168,1,28,6,55.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(169,1,29,1,88.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(170,1,29,2,93.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(171,1,29,3,47.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(172,1,29,4,52.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(173,1,29,5,57.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(174,1,29,6,62.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(175,1,30,1,95.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(176,1,30,2,49.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(177,1,30,3,54.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(178,1,30,4,59.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(179,1,30,5,64.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(180,1,30,6,69.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(181,2,1,1,54.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(182,2,1,2,59.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(183,2,1,3,64.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(184,2,1,4,69.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(185,2,1,5,74.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(186,2,1,6,79.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(187,2,2,1,61.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(188,2,2,2,66.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(189,2,2,3,71.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(190,2,2,4,76.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(191,2,2,5,81.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(192,2,2,6,86.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(193,2,3,1,68.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(194,2,3,2,73.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(195,2,3,3,78.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(196,2,3,4,83.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(197,2,3,5,88.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(198,2,3,6,93.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(199,2,4,1,75.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(200,2,4,2,80.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(201,2,4,3,85.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(202,2,4,4,90.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(203,2,4,5,95.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(204,2,4,6,49.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(205,2,5,1,82.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(206,2,5,2,87.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(207,2,5,3,92.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(208,2,5,4,46.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(209,2,5,5,51.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(210,2,5,6,56.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(211,2,6,1,89.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(212,2,6,2,94.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(213,2,6,3,48.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(214,2,6,4,53.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(215,2,6,5,58.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(216,2,6,6,63.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(217,2,7,1,45.00,100.00,'E','Demo examination result','2026-12-07 17:08:09'),
(218,2,7,2,50.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(219,2,7,3,55.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(220,2,7,4,60.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(221,2,7,5,65.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(222,2,7,6,70.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(223,2,8,1,52.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(224,2,8,2,57.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(225,2,8,3,62.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(226,2,8,4,67.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(227,2,8,5,72.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(228,2,8,6,77.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(229,2,9,1,59.00,100.00,'D','Demo examination result','2026-12-07 17:08:09'),
(230,2,9,2,64.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(231,2,9,3,69.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(232,2,9,4,74.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(233,2,9,5,79.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(234,2,9,6,84.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(235,2,10,1,66.00,100.00,'C','Demo examination result','2026-12-07 17:08:09'),
(236,2,10,2,71.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(237,2,10,3,76.00,100.00,'B','Demo examination result','2026-12-07 17:08:09'),
(238,2,10,4,81.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(239,2,10,5,86.00,100.00,'A','Demo examination result','2026-12-07 17:08:09'),
(240,2,10,6,91.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(241,2,11,1,73.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(242,2,11,2,78.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(243,2,11,3,83.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(244,2,11,4,88.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(245,2,11,5,93.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(246,2,11,6,47.00,100.00,'E','Demo examination result','2026-12-07 17:08:10'),
(247,2,12,1,80.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(248,2,12,2,85.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(249,2,12,3,90.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(250,2,12,4,95.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(251,2,12,5,49.00,100.00,'E','Demo examination result','2026-12-07 17:08:10'),
(252,2,12,6,54.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(253,2,13,1,87.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(254,2,13,2,92.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(255,2,13,3,46.00,100.00,'E','Demo examination result','2026-12-07 17:08:10'),
(256,2,13,4,51.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(257,2,13,5,56.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(258,2,13,6,61.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(259,2,14,1,94.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(260,2,14,2,48.00,100.00,'E','Demo examination result','2026-12-07 17:08:10'),
(261,2,14,3,53.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(262,2,14,4,58.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(263,2,14,5,63.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(264,2,14,6,68.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(265,2,15,1,50.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(266,2,15,2,55.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(267,2,15,3,60.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(268,2,15,4,65.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(269,2,15,5,70.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(270,2,15,6,75.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(271,2,16,1,57.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(272,2,16,2,62.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(273,2,16,3,67.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(274,2,16,4,72.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(275,2,16,5,77.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(276,2,16,6,82.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(277,2,17,1,64.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(278,2,17,2,69.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(279,2,17,3,74.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(280,2,17,4,79.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(281,2,17,5,84.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(282,2,17,6,89.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(283,2,18,1,71.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(284,2,18,2,76.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(285,2,18,3,81.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(286,2,18,4,86.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(287,2,18,5,91.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(288,2,18,6,45.00,100.00,'E','Demo examination result','2026-12-07 17:08:10'),
(289,2,19,1,78.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(290,2,19,2,83.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(291,2,19,3,88.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(292,2,19,4,93.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(293,2,19,5,47.00,100.00,'E','Demo examination result','2026-12-07 17:08:10'),
(294,2,19,6,52.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(295,2,20,1,85.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(296,2,20,2,90.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(297,2,20,3,95.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(298,2,20,4,49.00,100.00,'E','Demo examination result','2026-12-07 17:08:10'),
(299,2,20,5,54.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(300,2,20,6,59.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(301,2,21,1,92.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(302,2,21,2,46.00,100.00,'E','Demo examination result','2026-12-07 17:08:10'),
(303,2,21,3,51.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(304,2,21,4,56.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(305,2,21,5,61.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(306,2,21,6,66.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(307,2,22,1,48.00,100.00,'E','Demo examination result','2026-12-07 17:08:10'),
(308,2,22,2,53.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(309,2,22,3,58.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(310,2,22,4,63.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(311,2,22,5,68.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(312,2,22,6,73.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(313,2,23,1,55.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(314,2,23,2,60.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(315,2,23,3,65.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(316,2,23,4,70.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(317,2,23,5,75.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(318,2,23,6,80.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(319,2,24,1,62.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(320,2,24,2,67.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(321,2,24,3,72.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(322,2,24,4,77.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(323,2,24,5,82.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(324,2,24,6,87.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(325,2,25,1,69.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(326,2,25,2,74.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(327,2,25,3,79.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(328,2,25,4,84.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(329,2,25,5,89.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(330,2,25,6,94.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(331,2,26,1,76.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(332,2,26,2,81.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(333,2,26,3,86.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(334,2,26,4,91.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(335,2,26,5,45.00,100.00,'E','Demo examination result','2026-12-07 17:08:10'),
(336,2,26,6,50.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(337,2,27,1,83.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(338,2,27,2,88.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(339,2,27,3,93.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(340,2,27,4,47.00,100.00,'E','Demo examination result','2026-12-07 17:08:10'),
(341,2,27,5,52.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(342,2,27,6,57.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(343,2,28,1,90.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(344,2,28,2,95.00,100.00,'A','Demo examination result','2026-12-07 17:08:10'),
(345,2,28,3,49.00,100.00,'E','Demo examination result','2026-12-07 17:08:10'),
(346,2,28,4,54.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(347,2,28,5,59.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(348,2,28,6,64.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(349,2,29,1,46.00,100.00,'E','Demo examination result','2026-12-07 17:08:10'),
(350,2,29,2,51.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(351,2,29,3,56.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(352,2,29,4,61.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(353,2,29,5,66.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(354,2,29,6,71.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(355,2,30,1,53.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(356,2,30,2,58.00,100.00,'D','Demo examination result','2026-12-07 17:08:10'),
(357,2,30,3,63.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(358,2,30,4,68.00,100.00,'C','Demo examination result','2026-12-07 17:08:10'),
(359,2,30,5,73.00,100.00,'B','Demo examination result','2026-12-07 17:08:10'),
(360,2,30,6,78.00,100.00,'B','Demo examination result','2026-12-07 17:08:10');
/*!40000 ALTER TABLE `exam_results` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `examinations`
--

DROP TABLE IF EXISTS `examinations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `examinations` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `examination_type` varchar(100) DEFAULT NULL,
  `term` varchar(50) DEFAULT NULL,
  `academic_year` varchar(20) NOT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `status` enum('planned','ongoing','completed') NOT NULL DEFAULT 'planned',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `examinations`
--

LOCK TABLES `examinations` WRITE;
/*!40000 ALTER TABLE `examinations` DISABLE KEYS */;
INSERT INTO `examinations` VALUES
(1,'Term 2 Midterm Assessment','Midterm','Term 2','2026','2026-06-08','2026-06-12','completed','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(2,'Term 3 End Term Assessment','End Term','Term 3','2026','2026-06-08','2026-06-12','completed','2026-12-07 17:08:09','2026-12-07 17:08:09');
/*!40000 ALTER TABLE `examinations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `fee_invoices`
--

DROP TABLE IF EXISTS `fee_invoices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `fee_invoices` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `student_id` bigint(20) unsigned NOT NULL,
  `invoice_number` varchar(80) NOT NULL,
  `term` varchar(50) DEFAULT NULL,
  `academic_year` varchar(20) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL,
  `due_date` date DEFAULT NULL,
  `status` enum('unpaid','partial','paid','cancelled') NOT NULL DEFAULT 'unpaid',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_invoice_number` (`invoice_number`),
  KEY `student_id` (`student_id`),
  CONSTRAINT `fee_invoices_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `fee_invoices`
--

LOCK TABLES `fee_invoices` WRITE;
/*!40000 ALTER TABLE `fee_invoices` DISABLE KEYS */;
INSERT INTO `fee_invoices` VALUES
(1,1,'DEMO-INV-2026-0001','Term 3','2026','Demo school fees',30000.00,'2026-12-15','paid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(2,2,'DEMO-INV-2026-0002','Term 3','2026','Demo school fees',30000.00,'2026-12-15','paid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(3,3,'DEMO-INV-2026-0003','Term 3','2026','Demo school fees',30000.00,'2026-12-15','paid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(4,4,'DEMO-INV-2026-0004','Term 3','2026','Demo school fees',30000.00,'2026-12-15','paid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(5,5,'DEMO-INV-2026-0005','Term 3','2026','Demo school fees',30000.00,'2026-12-15','paid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(6,6,'DEMO-INV-2026-0006','Term 3','2026','Demo school fees',30000.00,'2026-12-15','paid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(7,7,'DEMO-INV-2026-0007','Term 3','2026','Demo school fees',30000.00,'2026-12-15','paid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(8,8,'DEMO-INV-2026-0008','Term 3','2026','Demo school fees',30000.00,'2026-12-15','paid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(9,9,'DEMO-INV-2026-0009','Term 3','2026','Demo school fees',30000.00,'2026-12-15','paid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(10,10,'DEMO-INV-2026-0010','Term 3','2026','Demo school fees',30000.00,'2026-12-15','paid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(11,11,'DEMO-INV-2026-0011','Term 3','2026','Demo school fees',30000.00,'2026-12-15','partial','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(12,12,'DEMO-INV-2026-0012','Term 3','2026','Demo school fees',30000.00,'2026-12-15','partial','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(13,13,'DEMO-INV-2026-0013','Term 3','2026','Demo school fees',30000.00,'2026-12-15','partial','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(14,14,'DEMO-INV-2026-0014','Term 3','2026','Demo school fees',30000.00,'2026-12-15','partial','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(15,15,'DEMO-INV-2026-0015','Term 3','2026','Demo school fees',30000.00,'2026-12-15','partial','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(16,16,'DEMO-INV-2026-0016','Term 3','2026','Demo school fees',30000.00,'2026-12-15','unpaid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(17,17,'DEMO-INV-2026-0017','Term 3','2026','Demo school fees',30000.00,'2026-12-15','unpaid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(18,18,'DEMO-INV-2026-0018','Term 3','2026','Demo school fees',30000.00,'2026-12-15','unpaid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(19,19,'DEMO-INV-2026-0019','Term 3','2026','Demo school fees',30000.00,'2026-12-15','unpaid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(20,20,'DEMO-INV-2026-0020','Term 3','2026','Demo school fees',30000.00,'2026-12-15','unpaid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(21,21,'DEMO-INV-2026-0021','Term 3','2026','Demo school fees',30000.00,'2026-12-15','unpaid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(22,22,'DEMO-INV-2026-0022','Term 3','2026','Demo school fees',30000.00,'2026-12-15','unpaid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(23,23,'DEMO-INV-2026-0023','Term 3','2026','Demo school fees',30000.00,'2026-12-15','unpaid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(24,24,'DEMO-INV-2026-0024','Term 3','2026','Demo school fees',30000.00,'2026-12-15','unpaid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(25,25,'DEMO-INV-2026-0025','Term 3','2026','Demo school fees',30000.00,'2026-12-15','unpaid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(26,26,'DEMO-INV-2026-0026','Term 3','2026','Demo school fees',30000.00,'2026-12-15','unpaid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(27,27,'DEMO-INV-2026-0027','Term 3','2026','Demo school fees',30000.00,'2026-12-15','unpaid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(28,28,'DEMO-INV-2026-0028','Term 3','2026','Demo school fees',30000.00,'2026-12-15','unpaid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(29,29,'DEMO-INV-2026-0029','Term 3','2026','Demo school fees',30000.00,'2026-12-15','unpaid','2026-12-07 17:08:10','2026-12-07 17:08:10'),
(30,30,'DEMO-INV-2026-0030','Term 3','2026','Demo school fees',30000.00,'2026-12-15','unpaid','2026-12-07 17:08:10','2026-12-07 17:08:10');
/*!40000 ALTER TABLE `fee_invoices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `fee_payments`
--

DROP TABLE IF EXISTS `fee_payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `fee_payments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `invoice_id` bigint(20) unsigned NOT NULL,
  `student_id` bigint(20) unsigned NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `payment_method` varchar(80) DEFAULT NULL,
  `transaction_reference` varchar(150) DEFAULT NULL,
  `paid_at` datetime DEFAULT current_timestamp(),
  `received_by` bigint(20) unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `invoice_id` (`invoice_id`),
  KEY `student_id` (`student_id`),
  KEY `received_by` (`received_by`),
  CONSTRAINT `fee_payments_ibfk_1` FOREIGN KEY (`invoice_id`) REFERENCES `fee_invoices` (`id`),
  CONSTRAINT `fee_payments_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`),
  CONSTRAINT `fee_payments_ibfk_3` FOREIGN KEY (`received_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `fee_payments`
--

LOCK TABLES `fee_payments` WRITE;
/*!40000 ALTER TABLE `fee_payments` DISABLE KEYS */;
INSERT INTO `fee_payments` VALUES
(1,1,1,30000.00,'M-Pesa (DEMO)','DEMO-MPESA-00001','2026-12-07 20:08:10',4,'2026-12-07 17:08:10'),
(2,2,2,30000.00,'M-Pesa (DEMO)','DEMO-MPESA-00002','2026-12-07 20:08:10',4,'2026-12-07 17:08:10'),
(3,3,3,30000.00,'M-Pesa (DEMO)','DEMO-MPESA-00003','2026-12-07 20:08:10',4,'2026-12-07 17:08:10'),
(4,4,4,30000.00,'M-Pesa (DEMO)','DEMO-MPESA-00004','2026-12-07 20:08:10',4,'2026-12-07 17:08:10'),
(5,5,5,30000.00,'M-Pesa (DEMO)','DEMO-MPESA-00005','2026-12-07 20:08:10',4,'2026-12-07 17:08:10'),
(6,6,6,30000.00,'M-Pesa (DEMO)','DEMO-MPESA-00006','2026-12-07 20:08:10',4,'2026-12-07 17:08:10'),
(7,7,7,30000.00,'M-Pesa (DEMO)','DEMO-MPESA-00007','2026-12-07 20:08:10',4,'2026-12-07 17:08:10'),
(8,8,8,30000.00,'M-Pesa (DEMO)','DEMO-MPESA-00008','2026-12-07 20:08:10',4,'2026-12-07 17:08:10'),
(9,9,9,30000.00,'M-Pesa (DEMO)','DEMO-MPESA-00009','2026-12-07 20:08:10',4,'2026-12-07 17:08:10'),
(10,10,10,30000.00,'M-Pesa (DEMO)','DEMO-MPESA-00010','2026-12-07 20:08:10',4,'2026-12-07 17:08:10'),
(11,11,11,12000.00,'M-Pesa (DEMO)','DEMO-MPESA-00011','2026-12-07 20:08:10',4,'2026-12-07 17:08:10'),
(12,12,12,12000.00,'M-Pesa (DEMO)','DEMO-MPESA-00012','2026-12-07 20:08:10',4,'2026-12-07 17:08:10'),
(13,13,13,12000.00,'M-Pesa (DEMO)','DEMO-MPESA-00013','2026-12-07 20:08:10',4,'2026-12-07 17:08:10'),
(14,14,14,12000.00,'M-Pesa (DEMO)','DEMO-MPESA-00014','2026-12-07 20:08:10',4,'2026-12-07 17:08:10'),
(15,15,15,12000.00,'M-Pesa (DEMO)','DEMO-MPESA-00015','2026-12-07 20:08:10',4,'2026-12-07 17:08:10');
/*!40000 ALTER TABLE `fee_payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `invitations`
--

DROP TABLE IF EXISTS `invitations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `invitations` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `code_hash` char(64) NOT NULL,
  `email` varchar(255) NOT NULL,
  `role` enum('admin','teacher') NOT NULL,
  `created_by` bigint(20) unsigned DEFAULT NULL,
  `redeemed_by` bigint(20) unsigned DEFAULT NULL,
  `expires_at` datetime NOT NULL,
  `used_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `code_hash` (`code_hash`),
  KEY `fk_invitations_creator` (`created_by`),
  KEY `fk_invitations_redeemed` (`redeemed_by`),
  KEY `idx_invitation_email` (`email`),
  KEY `idx_invitation_expiry` (`expires_at`),
  CONSTRAINT `fk_invitations_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_invitations_redeemed` FOREIGN KEY (`redeemed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invitations`
--

LOCK TABLES `invitations` WRITE;
/*!40000 ALTER TABLE `invitations` DISABLE KEYS */;
/*!40000 ALTER TABLE `invitations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `parents`
--

DROP TABLE IF EXISTS `parents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `parents` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `first_name` varchar(100) NOT NULL,
  `second_name` varchar(100) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `occupation` varchar(150) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `status` enum('active','inactive') NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_parent_user` (`user_id`),
  CONSTRAINT `parents_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `parents`
--

LOCK TABLES `parents` WRITE;
/*!40000 ALTER TABLE `parents` DISABLE KEYS */;
INSERT INTO `parents` VALUES
(1,NULL,'John','Kamau','demo.parent1@example.com','0723000001','Farmer','Nairobi, Kenya','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(2,NULL,'Mary','Wanjiku','demo.parent2@example.com','0723000002','Teacher','Nairobi, Kenya','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(3,NULL,'Peter','Otieno','demo.parent3@example.com','0723000003','Accountant','Nairobi, Kenya','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(4,NULL,'Grace','Njeri','demo.parent4@example.com','0723000004','Nurse','Nairobi, Kenya','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(5,NULL,'James','Mwangi','demo.parent5@example.com','0723000005','Business Owner','Nairobi, Kenya','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(6,NULL,'Faith','Achieng','demo.parent6@example.com','0723000006','Administrator','Nairobi, Kenya','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(7,NULL,'David','Kiptoo','demo.parent7@example.com','0723000007','Driver','Nairobi, Kenya','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(8,NULL,'Esther','Muthoni','demo.parent8@example.com','0723000008','Shop Owner','Nairobi, Kenya','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(9,NULL,'Samuel','Maina','demo.parent9@example.com','0723000009','Engineer','Nairobi, Kenya','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(10,NULL,'Lucy','Atieno','demo.parent10@example.com','0723000010','Tailor','Nairobi, Kenya','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(11,NULL,'Joseph','Kimani','demo.parent11@example.com','0723000011','Farmer','Nairobi, Kenya','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(12,NULL,'Ruth','Chebet','demo.parent12@example.com','0723000012','Entrepreneur','Nairobi, Kenya','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(13,NULL,'Michael','Omondi','demo.parent13@example.com','0723000013','Mechanic','Nairobi, Kenya','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(14,NULL,'Janet','Wairimu','demo.parent14@example.com','0723000014','Accountant','Nairobi, Kenya','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(15,NULL,'Patrick','Mutua','demo.parent15@example.com','0723000015','Security Officer','Nairobi, Kenya','active','2026-12-07 17:08:09','2026-12-07 17:08:09');
/*!40000 ALTER TABLE `parents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `permissions`
--

DROP TABLE IF EXISTS `permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `permissions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `permission_key` varchar(100) NOT NULL,
  `description` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `permission_key` (`permission_key`)
) ENGINE=InnoDB AUTO_INCREMENT=226 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `permissions`
--

LOCK TABLES `permissions` WRITE;
/*!40000 ALTER TABLE `permissions` DISABLE KEYS */;
INSERT INTO `permissions` VALUES
(1,'create_admins','Create administrator accounts','2026-12-07 14:32:40'),
(2,'delete_admins','Delete administrator accounts','2026-12-07 14:32:40'),
(3,'create_teachers','Invite and create teacher accounts','2026-12-07 14:32:40'),
(4,'delete_teachers','Delete teacher accounts','2026-12-07 14:32:40'),
(5,'create_parents','Create parent accounts','2026-12-07 14:32:40'),
(6,'delete_parents','Delete parent accounts','2026-12-07 14:32:40'),
(7,'create_students','Create student accounts','2026-12-07 14:32:40'),
(8,'delete_students','Delete student accounts','2026-12-07 14:32:40'),
(9,'create_staff','Create staff accounts','2026-12-07 14:32:40'),
(10,'delete_staff','Delete staff accounts','2026-12-07 14:32:40'),
(11,'reset_parent_pins','Reset parent login PINs','2026-12-07 14:32:40'),
(12,'reset_student_pins','Reset student login PINs','2026-12-07 14:32:40'),
(13,'manage_permissions','Assign and revoke administrator permissions','2026-12-07 14:32:40'),
(14,'manage_school_settings','Manage school system settings','2026-12-07 14:32:40'),
(15,'view_audit_logs','View administrator activity records','2026-12-07 14:32:40'),
(16,'view_students','View student records','2026-12-07 16:28:08'),
(17,'edit_students','Edit student records','2026-12-07 16:28:08'),
(18,'view_teachers','View teacher records','2026-12-07 16:28:08'),
(19,'edit_teachers','Edit teacher records','2026-12-07 16:28:08'),
(20,'view_parents','View parent records','2026-12-07 16:28:08'),
(21,'edit_parents','Edit parent records','2026-12-07 16:28:08'),
(22,'view_staff','View staff records','2026-12-07 16:28:08'),
(23,'edit_staff','Edit staff records','2026-12-07 16:28:08'),
(24,'view_administrators','View administrator records','2026-12-07 16:28:08'),
(25,'edit_administrators','Edit administrator records','2026-12-07 16:28:08'),
(26,'view_classes','View classes','2026-12-07 16:28:08'),
(27,'create_classes','Create classes','2026-12-07 16:28:08'),
(28,'edit_classes','Edit classes','2026-12-07 16:28:08'),
(29,'delete_classes','Delete classes','2026-12-07 16:28:08'),
(30,'view_subjects','View subjects','2026-12-07 16:28:08'),
(31,'create_subjects','Create subjects','2026-12-07 16:28:08'),
(32,'edit_subjects','Edit subjects','2026-12-07 16:28:08'),
(33,'delete_subjects','Delete subjects','2026-12-07 16:28:08'),
(34,'view_attendance','View attendance','2026-12-07 16:28:08'),
(35,'create_attendance','Record attendance','2026-12-07 16:28:08'),
(36,'edit_attendance','Edit attendance','2026-12-07 16:28:08'),
(37,'delete_attendance','Delete attendance','2026-12-07 16:28:08'),
(38,'view_examinations','View examinations','2026-12-07 16:28:08'),
(39,'create_examinations','Create examinations','2026-12-07 16:28:08'),
(40,'edit_examinations','Edit examinations','2026-12-07 16:28:08'),
(41,'delete_examinations','Delete examinations','2026-12-07 16:28:08'),
(42,'view_fees','View fees and payments','2026-12-07 16:28:08'),
(43,'create_fees','Create fee invoices','2026-12-07 16:28:08'),
(44,'edit_fees','Edit fee records','2026-12-07 16:28:08'),
(45,'delete_fees','Delete fee records','2026-12-07 16:28:08'),
(46,'view_reports','View school reports','2026-12-07 16:28:08'),
(47,'view_communication','View communications','2026-12-07 16:28:08'),
(48,'create_communication','Create communications','2026-12-07 16:28:08'),
(49,'edit_communication','Edit communications','2026-12-07 16:28:08'),
(50,'delete_communication','Delete communications','2026-12-07 16:28:08');
/*!40000 ALTER TABLE `permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `school_classes`
--

DROP TABLE IF EXISTS `school_classes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `school_classes` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `level` varchar(100) NOT NULL,
  `stream` varchar(50) DEFAULT NULL,
  `capacity` int(10) unsigned DEFAULT NULL,
  `status` enum('active','inactive') NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `school_classes`
--

LOCK TABLES `school_classes` WRITE;
/*!40000 ALTER TABLE `school_classes` DISABLE KEYS */;
INSERT INTO `school_classes` VALUES
(1,'Grade 1 A','Grade 1','A',40,'active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(2,'Grade 1 B','Grade 1','B',40,'active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(3,'Grade 2 A','Grade 2','A',40,'active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(4,'Grade 2 B','Grade 2','B',40,'active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(5,'Grade 3 A','Grade 3','A',40,'active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(6,'Grade 3 B','Grade 3','B',40,'active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(7,'Grade 4 A','Grade 4','A',40,'active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(8,'Grade 4 B','Grade 4','B',40,'active','2026-12-07 17:08:09','2026-12-07 17:08:09');
/*!40000 ALTER TABLE `school_classes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `school_settings`
--

DROP TABLE IF EXISTS `school_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `school_settings` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `setting_key` varchar(120) NOT NULL,
  `setting_value` text DEFAULT NULL,
  `updated_by` bigint(20) unsigned DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_setting_key` (`setting_key`),
  KEY `updated_by` (`updated_by`),
  CONSTRAINT `school_settings_ibfk_1` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `school_settings`
--

LOCK TABLES `school_settings` WRITE;
/*!40000 ALTER TABLE `school_settings` DISABLE KEYS */;
/*!40000 ALTER TABLE `school_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `staff`
--

DROP TABLE IF EXISTS `staff`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `staff` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `first_name` varchar(100) NOT NULL,
  `second_name` varchar(100) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `job_title` varchar(150) NOT NULL,
  `department` varchar(150) DEFAULT NULL,
  `employment_date` date DEFAULT NULL,
  `status` enum('active','inactive') NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_staff_user` (`user_id`),
  CONSTRAINT `staff_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `staff`
--

LOCK TABLES `staff` WRITE;
/*!40000 ALTER TABLE `staff` DISABLE KEYS */;
INSERT INTO `staff` VALUES
(1,NULL,'Robert','Kimani','demo.staff1@example.com','0734000001','School Secretary','Administration','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(2,NULL,'Susan','Chebet','demo.staff2@example.com','0734000002','Accountant','Finance','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(3,NULL,'Charles','Mutua','demo.staff3@example.com','0734000003','School Nurse','Health','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(4,NULL,'Agnes','Wairimu','demo.staff4@example.com','0734000004','Librarian','Library','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(5,NULL,'Paul','Omondi','demo.staff5@example.com','0734000005','Security Officer','Security','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09');
/*!40000 ALTER TABLE `staff` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `students`
--

DROP TABLE IF EXISTS `students`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `students` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `first_name` varchar(100) NOT NULL,
  `second_name` varchar(100) NOT NULL,
  `admission_number` varchar(80) NOT NULL,
  `gender` enum('Male','Female','Other') NOT NULL,
  `date_of_birth` date DEFAULT NULL,
  `class_id` bigint(20) unsigned DEFAULT NULL,
  `parent_name` varchar(200) DEFAULT NULL,
  `parent_phone` varchar(20) DEFAULT NULL,
  `admission_date` date DEFAULT NULL,
  `status` enum('active','inactive','graduated','transferred') NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_admission_number` (`admission_number`),
  UNIQUE KEY `unique_student_user` (`user_id`),
  KEY `class_id` (`class_id`),
  CONSTRAINT `students_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `students_ibfk_2` FOREIGN KEY (`class_id`) REFERENCES `school_classes` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `students`
--

LOCK TABLES `students` WRITE;
/*!40000 ALTER TABLE `students` DISABLE KEYS */;
INSERT INTO `students` VALUES
(1,NULL,'Brian','Kamau','DEMO-2026-001','Male','2013-01-15',1,'John Kamau','0723000001','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(2,NULL,'Faith','Wanjiku','DEMO-2026-002','Female','2014-02-15',2,'Mary Wanjiku','0723000002','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(3,NULL,'Kevin','Otieno','DEMO-2026-003','Male','2015-03-15',3,'Peter Otieno','0723000003','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(4,NULL,'Sharon','Njeri','DEMO-2026-004','Female','2016-04-15',4,'Grace Njeri','0723000004','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(5,NULL,'David','Mwangi','DEMO-2026-005','Male','2013-05-15',5,'James Mwangi','0723000005','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(6,NULL,'Mercy','Achieng','DEMO-2026-006','Female','2014-06-15',6,'Faith Achieng','0723000006','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(7,NULL,'Ian','Kiptoo','DEMO-2026-007','Male','2015-07-15',7,'David Kiptoo','0723000007','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(8,NULL,'Ann','Muthoni','DEMO-2026-008','Female','2016-08-15',8,'Esther Muthoni','0723000008','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(9,NULL,'Mark','Maina','DEMO-2026-009','Male','2013-09-15',1,'Samuel Maina','0723000009','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(10,NULL,'Joy','Atieno','DEMO-2026-010','Female','2014-10-15',2,'Lucy Atieno','0723000010','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(11,NULL,'Eric','Kimani','DEMO-2026-011','Male','2015-11-15',3,'Joseph Kimani','0723000011','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(12,NULL,'Diana','Chebet','DEMO-2026-012','Female','2016-12-15',4,'Ruth Chebet','0723000012','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(13,NULL,'Collins','Omondi','DEMO-2026-013','Male','2013-01-15',5,'Michael Omondi','0723000013','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(14,NULL,'Sheila','Wairimu','DEMO-2026-014','Female','2014-02-15',6,'Janet Wairimu','0723000014','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(15,NULL,'Victor','Mutua','DEMO-2026-015','Male','2015-03-15',7,'Patrick Mutua','0723000015','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(16,NULL,'Alice','Kamau','DEMO-2026-016','Female','2016-04-15',8,'John Kamau','0723000001','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(17,NULL,'Dennis','Wanjiku','DEMO-2026-017','Male','2013-05-15',1,'Mary Wanjiku','0723000002','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(18,NULL,'Naomi','Otieno','DEMO-2026-018','Female','2014-06-15',2,'Peter Otieno','0723000003','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(19,NULL,'George','Njeri','DEMO-2026-019','Male','2015-07-15',3,'Grace Njeri','0723000004','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(20,NULL,'Angela','Mwangi','DEMO-2026-020','Female','2016-08-15',4,'James Mwangi','0723000005','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(21,NULL,'Felix','Achieng','DEMO-2026-021','Male','2013-09-15',5,'Faith Achieng','0723000006','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(22,NULL,'Cynthia','Kiptoo','DEMO-2026-022','Female','2014-10-15',6,'David Kiptoo','0723000007','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(23,NULL,'Edwin','Muthoni','DEMO-2026-023','Male','2015-11-15',7,'Esther Muthoni','0723000008','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(24,NULL,'Beatrice','Maina','DEMO-2026-024','Female','2016-12-14',8,'Samuel Maina','0723000009','2026-01-04','active','2026-12-07 17:08:09','2026-12-07 18:43:57'),
(25,NULL,'Allan','Atieno','DEMO-2026-025','Male','2013-01-15',1,'Lucy Atieno','0723000010','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(26,NULL,'Stella','Kimani','DEMO-2026-026','Female','2014-02-15',2,'Joseph Kimani','0723000011','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(27,NULL,'Martin','Chebet','DEMO-2026-027','Male','2015-03-15',3,'Ruth Chebet','0723000012','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(28,NULL,'Violet','Omondi','DEMO-2026-028','Female','2016-04-15',4,'Michael Omondi','0723000013','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(29,NULL,'Oscar','Wairimu','DEMO-2026-029','Male','2013-05-15',5,'Janet Wairimu','0723000014','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(30,NULL,'Linda','Mutua','DEMO-2026-030','Female','2014-06-15',6,'Patrick Mutua','0723000015','2026-01-05','active','2026-12-07 17:08:09','2026-12-07 17:08:09');
/*!40000 ALTER TABLE `students` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `subjects`
--

DROP TABLE IF EXISTS `subjects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `subjects` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `subject_code` varchar(50) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `status` enum('active','inactive') NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `subjects`
--

LOCK TABLES `subjects` WRITE;
/*!40000 ALTER TABLE `subjects` DISABLE KEYS */;
INSERT INTO `subjects` VALUES
(1,'English','ENG','Demo subject: English','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(2,'Kiswahili','KIS','Demo subject: Kiswahili','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(3,'Mathematics','MAT','Demo subject: Mathematics','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(4,'Science and Technology','SCI','Demo subject: Science and Technology','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(5,'Social Studies','SST','Demo subject: Social Studies','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(6,'Religious Education','CRE','Demo subject: Religious Education','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(7,'Agriculture','AGR','Demo subject: Agriculture','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(8,'Creative Arts','ART','Demo subject: Creative Arts','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(9,'Physical Education','PE','Demo subject: Physical Education','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(10,'ICT','ICT','Demo subject: ICT','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(11,'Life Skills','LFS','Demo subject: Life Skills','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(12,'Environmental Activities','ENV','Demo subject: Environmental Activities','active','2026-12-07 17:08:09','2026-12-07 17:08:09');
/*!40000 ALTER TABLE `subjects` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `teachers`
--

DROP TABLE IF EXISTS `teachers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `teachers` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `first_name` varchar(100) NOT NULL,
  `second_name` varchar(100) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `gender` enum('Male','Female','Other') DEFAULT NULL,
  `employee_number` varchar(80) DEFAULT NULL,
  `specialization` varchar(150) DEFAULT NULL,
  `status` enum('active','inactive') NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_teacher_user` (`user_id`),
  UNIQUE KEY `unique_employee_number` (`employee_number`),
  CONSTRAINT `teachers_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `teachers`
--

LOCK TABLES `teachers` WRITE;
/*!40000 ALTER TABLE `teachers` DISABLE KEYS */;
INSERT INTO `teachers` VALUES
(1,NULL,'Daniel','Kamau','demo.teacher1@example.com','0712000001','Male','DEMO-T-001','Mathematics','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(2,NULL,'Grace','Wanjiku','demo.teacher2@example.com','0712000002','Female','DEMO-T-002','English','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(3,NULL,'Peter','Otieno','demo.teacher3@example.com','0712000003','Male','DEMO-T-003','Kiswahili','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(4,NULL,'Mary','Njeri','demo.teacher4@example.com','0712000004','Female','DEMO-T-004','Science','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(5,NULL,'James','Mwangi','demo.teacher5@example.com','0712000005','Male','DEMO-T-005','Social Studies','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(6,NULL,'Faith','Achieng','demo.teacher6@example.com','0712000006','Female','DEMO-T-006','Creative Arts','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(7,NULL,'Brian','Kiptoo','demo.teacher7@example.com','0712000007','Male','DEMO-T-007','Physical Education','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(8,NULL,'Esther','Muthoni','demo.teacher8@example.com','0712000008','Female','DEMO-T-008','Agriculture','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(9,NULL,'Samuel','Maina','demo.teacher9@example.com','0712000009','Male','DEMO-T-009','ICT','active','2026-12-07 17:08:09','2026-12-07 17:08:09'),
(10,NULL,'Lucy','Atieno','demo.teacher10@example.com','0712000010','Female','DEMO-T-010','Religious Education','active','2026-12-07 17:08:09','2026-12-07 17:08:09');
/*!40000 ALTER TABLE `teachers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_permissions`
--

DROP TABLE IF EXISTS `user_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_permissions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `permission_id` bigint(20) unsigned NOT NULL,
  `granted_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_permission` (`user_id`,`permission_id`),
  KEY `fk_user_permissions_permission` (`permission_id`),
  CONSTRAINT `fk_user_permissions_permission` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_user_permissions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=99 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_permissions`
--

LOCK TABLES `user_permissions` WRITE;
/*!40000 ALTER TABLE `user_permissions` DISABLE KEYS */;
INSERT INTO `user_permissions` VALUES
(16,4,1,'2026-12-07 15:40:13'),
(17,4,5,'2026-12-07 15:40:13'),
(18,4,9,'2026-12-07 15:40:13'),
(19,4,7,'2026-12-07 15:40:13'),
(20,4,3,'2026-12-07 15:40:13'),
(21,4,2,'2026-12-07 15:40:13'),
(22,4,6,'2026-12-07 15:40:13'),
(23,4,10,'2026-12-07 15:40:13'),
(24,4,8,'2026-12-07 15:40:13'),
(25,4,4,'2026-12-07 15:40:13'),
(26,4,13,'2026-12-07 15:40:13'),
(27,4,14,'2026-12-07 15:40:13'),
(28,4,11,'2026-12-07 15:40:13'),
(29,4,12,'2026-12-07 15:40:13'),
(30,4,15,'2026-12-07 15:40:13'),
(31,4,35,'2026-12-07 16:28:08'),
(32,4,27,'2026-12-07 16:28:08'),
(33,4,48,'2026-12-07 16:28:08'),
(34,4,39,'2026-12-07 16:28:08'),
(35,4,43,'2026-12-07 16:28:08'),
(36,4,31,'2026-12-07 16:28:08'),
(37,4,37,'2026-12-07 16:28:08'),
(38,4,29,'2026-12-07 16:28:08'),
(39,4,50,'2026-12-07 16:28:08'),
(40,4,41,'2026-12-07 16:28:08'),
(41,4,45,'2026-12-07 16:28:08'),
(42,4,33,'2026-12-07 16:28:08'),
(43,4,25,'2026-12-07 16:28:08'),
(44,4,36,'2026-12-07 16:28:08'),
(45,4,28,'2026-12-07 16:28:08'),
(46,4,49,'2026-12-07 16:28:08'),
(47,4,40,'2026-12-07 16:28:08'),
(48,4,44,'2026-12-07 16:28:08'),
(49,4,21,'2026-12-07 16:28:08'),
(50,4,23,'2026-12-07 16:28:08'),
(51,4,17,'2026-12-07 16:28:08'),
(52,4,32,'2026-12-07 16:28:08'),
(53,4,19,'2026-12-07 16:28:08'),
(54,4,24,'2026-12-07 16:28:08'),
(55,4,34,'2026-12-07 16:28:08'),
(56,4,26,'2026-12-07 16:28:08'),
(57,4,47,'2026-12-07 16:28:08'),
(58,4,38,'2026-12-07 16:28:08'),
(59,4,42,'2026-12-07 16:28:08'),
(60,4,20,'2026-12-07 16:28:08'),
(61,4,46,'2026-12-07 16:28:08'),
(62,4,22,'2026-12-07 16:28:08'),
(63,4,16,'2026-12-07 16:28:08'),
(64,4,30,'2026-12-07 16:28:08'),
(65,4,18,'2026-12-07 16:28:08');
/*!40000 ALTER TABLE `user_permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `first_name` varchar(100) NOT NULL,
  `second_name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `gender` enum('Male','Female','Other') NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('admin','student','teacher','parent','staff') NOT NULL DEFAULT 'parent',
  `email_verified_at` datetime DEFAULT NULL,
  `account_status` enum('pending_verification','active','suspended') NOT NULL DEFAULT 'pending_verification',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `pin_hash` varchar(255) DEFAULT NULL,
  `pin_must_change` tinyint(1) NOT NULL DEFAULT 0,
  `pin_failed_attempts` smallint(5) unsigned NOT NULL DEFAULT 0,
  `pin_locked_until` datetime DEFAULT NULL,
  `created_by` bigint(20) unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `unique_phone` (`phone`),
  KEY `idx_user_role` (`role`),
  KEY `idx_account_status` (`account_status`),
  KEY `fk_users_created_by` (`created_by`),
  CONSTRAINT `fk_users_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES
(1,'Melvin','Murichu','murichumelvin@gmail.com','0112225634','Male','$2b$12$v1o3VoTfFmTtBEk4rI/Y7OjN/XZGft.0cf5ss7FyICpkwohGpOj1K','parent',NULL,'pending_verification','2026-12-07 13:20:12','2026-12-07 13:20:12',NULL,0,0,NULL,NULL),
(2,'Melvin','John','markroyson005@gmail.com','0700384786','Female','$2b$12$kXTQ.GohqPi9vRGdNNubSuxa2G8FHrYvuN..pwWfyyTfhuziPV1hu','parent',NULL,'pending_verification','2026-12-07 13:21:49','2026-12-07 13:21:49',NULL,0,0,NULL,NULL),
(4,'Mwandy','Baraka','baraka@gmail.com','0722103075','Male','$2b$12$rmls2juDaEvNMf0lvjRwJeBs58S8fpEan/C5UCx4/PG0ROwEW6NDu','admin',NULL,'active','2026-12-07 15:40:13','2026-12-07 15:40:13',NULL,0,0,NULL,NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*M!100616 SET NOTE_VERBOSITY=@OLD_NOTE_VERBOSITY */;

-- Dump completed on 2026-12-08  3:29:59
