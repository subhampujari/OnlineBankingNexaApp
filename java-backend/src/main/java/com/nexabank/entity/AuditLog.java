package com.nexabank.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * MongoDB document for audit logging.
 * All user actions are stored here for compliance and security auditing.
 */
@Document(collection = "audit_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLog {

    @Id
    private String id;

    private Long userId;
    private String email;
    private String action;       // LOGIN, LOGOUT, TRANSFER, CREATE_ACCOUNT, etc.
    private String resourceType; // USER, ACCOUNT, TRANSACTION
    private String resourceId;
    private String ipAddress;
    private String userAgent;
    private String status;       // SUCCESS, FAILURE
    private Map<String, Object> details;

    @Builder.Default
    private LocalDateTime timestamp = LocalDateTime.now();
}
