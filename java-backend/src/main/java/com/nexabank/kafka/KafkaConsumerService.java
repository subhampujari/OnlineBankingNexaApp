package com.nexabank.kafka;

import com.nexabank.entity.Notification;
import com.nexabank.entity.User;
import com.nexabank.repository.NotificationRepository;
import com.nexabank.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class KafkaConsumerService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    @KafkaListener(topics = KafkaTopics.TRANSACTION_EVENTS, groupId = "nexabank-group")
    public void consumeTransactionEvent(TransactionEvent event) {
        log.info("Received transaction event: {} type={} amount={}",
            event.getReference(), event.getType(), event.getAmount());
        // Process the transaction event - e.g., fraud detection, analytics
    }

    @KafkaListener(topics = KafkaTopics.NOTIFICATION_EVENTS, groupId = "nexabank-notification-group")
    public void consumeNotificationEvent(NotificationEvent event) {
        log.info("Processing notification event for user: {}", event.getUserId());
        // Could send push notifications, emails, etc. here
        userRepository.findById(event.getUserId()).ifPresent(user -> {
            Notification notification = Notification.builder()
                .user(user)
                .title(event.getTitle())
                .message(event.getMessage())
                .type(Notification.NotificationType.valueOf(event.getType()))
                .isRead(false)
                .createdAt(LocalDateTime.now())
                .build();
            notificationRepository.save(notification);
        });
    }
}
