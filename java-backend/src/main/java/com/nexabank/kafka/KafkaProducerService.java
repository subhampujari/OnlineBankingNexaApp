package com.nexabank.kafka;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.concurrent.CompletableFuture;

@Service
@RequiredArgsConstructor
@Slf4j
public class KafkaProducerService {

    private final KafkaTemplate<String, Object> kafkaTemplate;

    @Async
    public void sendTransactionEvent(TransactionEvent event) {
        CompletableFuture<SendResult<String, Object>> future =
            kafkaTemplate.send(KafkaTopics.TRANSACTION_EVENTS, event.getReference(), event);

        future.whenComplete((result, ex) -> {
            if (ex != null) {
                log.error("Failed to send transaction event: {}", ex.getMessage());
            } else {
                log.info("Transaction event sent: {} offset={}", event.getReference(),
                    result.getRecordMetadata().offset());
            }
        });
    }

    @Async
    public void sendNotificationEvent(NotificationEvent event) {
        CompletableFuture<SendResult<String, Object>> future =
            kafkaTemplate.send(KafkaTopics.NOTIFICATION_EVENTS, event.getUserId().toString(), event);

        future.whenComplete((result, ex) -> {
            if (ex != null) {
                log.error("Failed to send notification event: {}", ex.getMessage());
            } else {
                log.info("Notification event sent for user: {}", event.getUserId());
            }
        });
    }

    @Async
    public void sendAuditEvent(String key, Object payload) {
        kafkaTemplate.send(KafkaTopics.AUDIT_EVENTS, key, payload);
    }
}
