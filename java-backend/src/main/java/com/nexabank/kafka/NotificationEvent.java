package com.nexabank.kafka;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationEvent {
    private String eventType;    // NOTIFICATION_SEND
    private Long userId;
    private String title;
    private String message;
    private String type;         // INFO, SUCCESS, WARNING, ERROR, TRANSACTION
    private Object metadata;
    private LocalDateTime timestamp;
}
