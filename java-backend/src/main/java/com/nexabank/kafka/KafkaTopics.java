package com.nexabank.kafka;

public final class KafkaTopics {
    public static final String TRANSACTION_EVENTS = "nexabank.transaction.events";
    public static final String NOTIFICATION_EVENTS = "nexabank.notification.events";
    public static final String AUDIT_EVENTS = "nexabank.audit.events";
    public static final String USER_EVENTS = "nexabank.user.events";

    private KafkaTopics() {}
}
